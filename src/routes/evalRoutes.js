import crypto from 'node:crypto';
import { isStaffRole } from '../auth/auth.js';
import { withTransaction } from '../db/database.js';
import {
  assertRoomAccess,
  computeFinalsAuditScores,
  computeOverallQualityScore,
  csvEscape,
  HttpError,
  normalizeRoomCode,
  parseMediaPreview,
  validateClusterBallot,
  validateJudgeScore
} from '../services/validation.js';

function uid(prefix) {
  return prefix + Date.now() + '_' + crypto.randomBytes(3).toString('hex');
}

function deterministicShuffle(arr, seedStr) {
  const copy = [...arr];
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let i = copy.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    const j = Math.abs(h) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getClusterContext(db, teamId) {
  const myTeam = db.prepare('SELECT id, name, room_code, zone_name, slot_label FROM teams WHERE id = ?').get(teamId);
  if (!myTeam) return null;
  let peers = db.prepare(
    'SELECT id, name, slot_label, track, product_tagline FROM teams WHERE room_code = ? AND zone_name = ? ORDER BY CASE WHEN id = ? THEN 1 ELSE 0 END, slot_label ASC, name ASC'
  ).all(myTeam.room_code, myTeam.zone_name, myTeam.id);
  if (peers.length < 2) {
    peers = db.prepare('SELECT id, name, slot_label, track, product_tagline FROM teams WHERE room_code = ? ORDER BY CASE WHEN id = ? THEN 1 ELSE 0 END, id ASC LIMIT 6').all(myTeam.room_code, myTeam.id);
  }
  const m4Stmt = db.prepare("SELECT data_json FROM team_milestones WHERE team_id = ? AND code = 'M4'");
  const teams = peers.map((p, idx) => {
    const m4 = m4Stmt.get(p.id);
    const m4Data = m4 ? JSON.parse(m4.data_json) : {};
    return {
      key: p.id,
      name: p.id === myTeam.id ? `${p.name} (Đội của bạn)` : p.name,
      slot: `Vị trí ${idx + 1}`,
      track: p.track || '',
      productTagline: p.product_tagline || 'Sản phẩm dự thi cùng cụm',
      slideUrl: m4Data.slideUrl || '',
      videoUrl: m4Data.backupVideoUrl || '',
      isSelf: p.id === myTeam.id
    };
  });
  return { myTeam, teams };
}

export async function handleEvalRoutes(ctx) {
  const { db, res, pathname, query, method, auth, sendJson, readBody, requireAuth, requireRole } = ctx;

  /* ---------- VOTING HUB (PEOPLE'S CHOICE + QUICK POLLS + LIVE BALLOT MONITOR) ---------- */
  if (pathname === '/api/voting/summary' && method === 'GET') {
    requireAuth();
    const myTeam = auth.effectiveUser.teamId
      ? db.prepare('SELECT id, name, room_code, zone_name FROM teams WHERE id = ?').get(auth.effectiveUser.teamId)
      : null;

    // 1. People's Choice
    const cands = db.prepare('SELECT * FROM peoples_choice_candidates ORDER BY id ASC').all();
    const liveVoteCounts = new Map(
      db.prepare('SELECT candidate_id, COUNT(*) AS c FROM peoples_choice_votes GROUP BY candidate_id').all().map(r => [r.candidate_id, r.c])
    );
    const myVoteRow = db.prepare('SELECT candidate_id FROM peoples_choice_votes WHERE user_id = ?').get(auth.effectiveUser.id);
    const blindRow = db.prepare("SELECT value FROM event_config WHERE key = 'peoples_choice_blind'").get();
    const deadlineRow = db.prepare("SELECT value FROM event_config WHERE key = 'peoples_choice_deadline'").get();
    const isBlindActive = !blindRow || blindRow.value !== '0';
    const isAdmin = auth.effectiveUser.roleKey === 'admin';
    const hideLiveCounts = isBlindActive && !isAdmin;
    const m4MediaStmt = db.prepare("SELECT data_json FROM team_milestones WHERE team_id = ? AND code = 'M4'");

    let peoplesChoice = cands.map(c => {
      const totalVotes = c.base_votes + (liveVoteCounts.get(c.id) || 0);
      const isOwnTeam = Boolean(myTeam && (c.team_id === myTeam.id || c.team_name.toLowerCase() === myTeam.name.toLowerCase()));
      const m4 = c.team_id ? m4MediaStmt.get(c.team_id) : null;
      const m4Data = m4 ? JSON.parse(m4.data_json) : {};
      return {
        id: c.id,
        teamId: c.team_id,
        teamName: c.team_name,
        room: 'Phòng ' + c.room_code,
        track: c.track,
        pitch: c.pitch,
        slideUrl: m4Data.slideUrl || '',
        videoUrl: m4Data.backupVideoUrl || '',
        votes: hideLiveCounts ? null : totalVotes,
        isOwnTeam
      };
    });
    if (hideLiveCounts) {
      peoplesChoice = deterministicShuffle(peoplesChoice, auth.effectiveUser.id);
    } else {
      peoplesChoice.sort((a, b) => (b.votes || 0) - (a.votes || 0));
    }

    // 2. Quick Polls
    const polls = db.prepare('SELECT * FROM quick_polls ORDER BY created_at DESC, id ASC').all();
    const optStmt = db.prepare('SELECT * FROM quick_poll_options WHERE poll_id = ? ORDER BY sort_order ASC');
    const optVotesStmt = db.prepare('SELECT option_id, COUNT(*) AS c FROM quick_poll_votes WHERE poll_id = ? GROUP BY option_id');
    const myPollVotes = new Map(
      db.prepare('SELECT poll_id, option_id FROM quick_poll_votes WHERE user_id = ?').all(auth.effectiveUser.id).map(r => [r.poll_id, r.option_id])
    );
    const quickPolls = polls.map(p => {
      const liveMap = new Map(optVotesStmt.all(p.id).map(r => [r.option_id, r.c]));
      const opts = optStmt.all(p.id).map(o => ({
        id: o.id,
        label: o.label,
        votes: o.base_votes + (liveMap.get(o.id) || 0)
      }));
      return {
        id: p.id,
        title: p.title,
        owner: p.owner_name,
        status: p.status,
        deadline: p.deadline,
        myOptionId: myPollVotes.get(p.id) || null,
        totalVotes: opts.reduce((s, o) => s + o.votes, 0),
        options: opts
      };
    });

    // 3. LIVE Dynamic Official Cluster Ballot Monitor scoped to room!
    const userRoom = normalizeRoomCode(auth.effectiveUser.roomCode);
    const monitorRoom = normalizeRoomCode(query.get('room') || (userRoom && userRoom !== 'Toàn sự kiện' ? userRoom : 'H209'));
    const roomTeams = db.prepare('SELECT id, name, zone_name, leader_student_id FROM teams WHERE room_code = ? ORDER BY zone_name ASC, name ASC').all(monitorRoom);
    const submittedSet = new Set(db.prepare('SELECT team_id FROM cluster_ballots').all().map(r => r.team_id));
    const byZone = new Map();
    for (const t of roomTeams) {
      if (!byZone.has(t.zone_name)) byZone.set(t.zone_name, { zone: t.zone_name, submitted: 0, total: 0, missing: [] });
      const z = byZone.get(t.zone_name);
      z.total += 1;
      if (submittedSet.has(t.id)) z.submitted += 1;
      else z.missing.push(`${t.name} (${t.leader_student_id})`);
    }
    const ballotMonitor = [...byZone.values()].sort((a, b) => a.zone.localeCompare(b.zone, 'vi', { numeric: true }));

    const availableRooms = db.prepare('SELECT code FROM rooms ORDER BY cohort ASC, code ASC').all().map(r => r.code);
    return sendJson(200, {
      ownTeamName: myTeam ? myTeam.name : null,
      myPeoplesChoiceId: myVoteRow ? myVoteRow.candidate_id : null,
      monitorRoomCode: monitorRoom,
      availableRooms,
      blindMode: isBlindActive,
      hideLiveCounts,
      peoplesChoiceDeadline: deadlineRow ? deadlineRow.value : 'Thứ Bảy 29/11 · 17:15',
      peoplesChoice,
      quickPolls,
      ballotMonitor
    });
  }

  if (pathname === '/api/voting/config' && method === 'POST') {
    requireRole(['admin']);
    const body = await readBody();
    if (body.blindMode !== undefined) {
      db.prepare("INSERT INTO event_config (key, value) VALUES ('peoples_choice_blind', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
        .run(body.blindMode ? '1' : '0');
    }
    return sendJson(200, { ok: true, blindMode: Boolean(body.blindMode) });
  }

  if (pathname === '/api/voting/peoples-choice' && method === 'POST') {
    requireAuth();
    const body = await readBody();
    const candidateId = String(body.candidateId || '').trim();
    const cand = db.prepare('SELECT * FROM peoples_choice_candidates WHERE id = ?').get(candidateId);
    if (!cand) throw new HttpError(404, 'CANDIDATE_NOT_FOUND', 'Không tìm thấy đội ứng viên.');

    if (auth.effectiveUser.teamId) {
      const myTeam = db.prepare('SELECT id, name FROM teams WHERE id = ?').get(auth.effectiveUser.teamId);
      if (myTeam && (cand.team_id === myTeam.id || cand.team_name.toLowerCase() === myTeam.name.toLowerCase())) {
        throw new HttpError(400, 'SELF_VOTE_FORBIDDEN', `Bạn không thể tự bình chọn cho chính đội của mình (${myTeam.name}).`);
      }
    }

    db.prepare(
      `INSERT INTO peoples_choice_votes (user_id, candidate_id, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET candidate_id = excluded.candidate_id, updated_at = datetime('now')`
    ).run(auth.effectiveUser.id, candidateId);

    return sendJson(200, { ok: true, candidateId, teamName: cand.team_name });
  }

  if (pathname === '/api/voting/quick-polls' && method === 'POST') {
    requireRole(['admin', 'room-lead']);
    const body = await readBody();
    const title = String(body.title || '').trim();
    const deadline = String(body.deadline || '17:30 Thứ Bảy').trim();
    const rawOpts = Array.isArray(body.options) ? body.options : String(body.optionsText || '').split(',');
    const options = rawOpts.map(x => String(x).trim()).filter(Boolean);
    if (!title || options.length < 2) {
      throw new HttpError(400, 'INVALID_POLL', 'Vui lòng nhập câu hỏi bình chọn và tối thiểu 2 lựa chọn.');
    }
    const pollId = uid('QP');
    withTransaction(db, () => {
      db.prepare(
        `INSERT INTO quick_polls (id, title, owner_name, status, deadline) VALUES (?, ?, ?, 'Đang mở bình chọn', ?)`
      ).run(pollId, title, `${auth.effectiveUser.name} (${auth.effectiveUser.roleLabel})`, deadline);
      const oStmt = db.prepare('INSERT INTO quick_poll_options (id, poll_id, sort_order, label, base_votes) VALUES (?, ?, ?, ?, 0)');
      options.forEach((lbl, idx) => oStmt.run(`${pollId}_o${idx + 1}`, pollId, idx + 1, lbl));
    });
    return sendJson(201, { id: pollId, title });
  }

  const qpVoteMatch = pathname.match(/^\/api\/voting\/quick-polls\/([^/]+)\/vote$/);
  if (qpVoteMatch && method === 'POST') {
    requireAuth();
    const pollId = decodeURIComponent(qpVoteMatch[1]);
    const body = await readBody();
    const optionId = String(body.optionId || '').trim();
    const opt = db.prepare('SELECT * FROM quick_poll_options WHERE id = ? AND poll_id = ?').get(optionId, pollId);
    if (!opt) throw new HttpError(404, 'OPTION_NOT_FOUND', 'Lựa chọn bình chọn không hợp lệ.');
    db.prepare(
      `INSERT INTO quick_poll_votes (poll_id, user_id, option_id, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(poll_id, user_id) DO UPDATE SET option_id = excluded.option_id, updated_at = datetime('now')`
    ).run(pollId, auth.effectiveUser.id, optionId);
    return sendJson(200, { ok: true, pollId, optionId });
  }

  if (pathname === '/api/voting/ballot-remind' && method === 'POST') {
    requireRole(['admin', 'room-lead']);
    const body = await readBody();
    const zone = String(body.zone || '').trim();
    const roomCode = normalizeRoomCode(body.roomCode || auth.effectiveUser.roomCode || 'H209');
    if (auth.effectiveUser.roleKey !== 'admin') assertRoomAccess(auth, roomCode);
    const id = uid('M');
    db.prepare(
      `INSERT INTO messages (id, channel, sender_user_id, sender_name, sender_role_text, tag, status, body, promoted_to_faq, created_label)
       VALUES (?, 'student-coach', ?, ?, ?, 'Nhắc nộp phiếu Vòng 1', 'Đã ghim', ?, 0, 'Vừa nhắc')`
    ).run(id, auth.effectiveUser.id, auth.effectiveUser.name, `${auth.effectiveUser.roleLabel} · Phòng ${roomCode}`,
      `Nhắc các Nhóm trưởng chưa nộp phiếu Quỹ Đầu Tư 100 điểm tại Phòng ${roomCode} · ${zone} khẩn trương hoàn thành trước giờ khóa sổ!`);
    return sendJson(201, { ok: true, messageId: id });
  }

  /* ---------- OFFICIAL CLUSTER BALLOT (DYNAMIC PER TEAM & CLUSTER!) ---------- */
  if (pathname === '/api/voting/cluster-ballot' && method === 'GET') {
    requireAuth();
    const teamId = auth.effectiveUser.teamId || (auth.effectiveUser.roleKey === 'admin' ? 'T1' : null);
    if (!teamId) throw new HttpError(404, 'NO_TEAM_ASSIGNED', 'Tài khoản này chưa thuộc đội thi nào.');
    const ctxCluster = getClusterContext(db, teamId);
    if (!ctxCluster) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy thông tin đội thi.');

    const row = db.prepare('SELECT * FROM cluster_ballots WHERE team_id = ?').get(teamId);
    let allocations = {};
    if (row) {
      allocations = JSON.parse(row.allocations_json);
    } else {
      // PV-01 P0: Initialize all teams to 0 (no lazy equal-split default!)
      for (const t of ctxCluster.teams) {
        allocations[t.key] = 0;
      }
    }
    const deadlineRow = db.prepare("SELECT value FROM event_config WHERE key = 'ballot_deadline'").get();
    return sendJson(200, {
      teamId,
      roomCode: ctxCluster.myTeam.room_code,
      zoneName: ctxCluster.myTeam.zone_name,
      deadline: deadlineRow ? deadlineRow.value : 'Thứ Bảy 29/11 · 16:30',
      teams: ctxCluster.teams,
      allocations,
      submitted: Boolean(row),
      updatedAt: row ? row.updated_at : null
    });
  }

  if (pathname === '/api/voting/cluster-ballot' && method === 'POST') {
    requireRole(['leader', 'admin']);
    const body = await readBody();
    const teamId = auth.effectiveUser.teamId || (auth.effectiveUser.roleKey === 'admin' ? (body.teamId || 'T1') : null);
    if (!teamId) throw new HttpError(404, 'NO_TEAM_ASSIGNED', 'Không xác định được đội thi nộp phiếu.');
    const ctxCluster = getClusterContext(db, teamId);
    if (!ctxCluster) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy thông tin đội thi.');

    const validKeys = ctxCluster.teams.map(t => t.key);
    validateClusterBallot(body.allocations, teamId, validKeys);

    db.prepare(
      `INSERT INTO cluster_ballots (team_id, submitted_by_user_id, allocations_json, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(team_id) DO UPDATE SET submitted_by_user_id = excluded.submitted_by_user_id, allocations_json = excluded.allocations_json, updated_at = datetime('now')`
    ).run(teamId, auth.effectiveUser.id, JSON.stringify(body.allocations));
    return sendJson(200, { ok: true, teamId, sum: 100 });
  }

  /* ---------- JUDGE SCORING DESK (DYNAMIC PER ROOM + REAL SAVED FLAG) ---------- */
  if (pathname === '/api/judge/scores' && method === 'GET') {
    requireRole(['judge', 'admin', 'room-lead']);
    const userRoom = normalizeRoomCode(auth.effectiveUser.roomCode);
    const roomCode = auth.effectiveUser.roleKey === 'admin'
      ? normalizeRoomCode(query.get('room') || 'H209')
      : (userRoom && userRoom !== 'Toàn sự kiện' ? userRoom : 'H209');

    let teamRows = db.prepare(
      `SELECT id, name, track, product_tagline, diagnostic_note, leader_name, member2_name, member3_name, member4_name FROM teams WHERE room_code = ? AND is_finalist = 1
       ORDER BY CASE WHEN diagnostic_note LIKE 'Giải Nhất%' THEN 1 WHEN diagnostic_note LIKE 'Giải Nhì%' THEN 2 WHEN diagnostic_note LIKE 'Giải Ba%' THEN 3 ELSE 4 END, LENGTH(id) ASC, id ASC`
    ).all(roomCode);
    if (!teamRows.length) {
      teamRows = db.prepare(
        `SELECT id, name, track, product_tagline, diagnostic_note, leader_name, member2_name, member3_name, member4_name FROM teams WHERE room_code = ?
         ORDER BY LENGTH(id) ASC, id ASC LIMIT 3`
      ).all(roomCode);
    }
    const msStmt = db.prepare('SELECT code, data_json FROM team_milestones WHERE team_id = ?');
    const scoreRows = db.prepare('SELECT * FROM judge_scores WHERE judge_user_id = ? AND room_code = ?').all(auth.effectiveUser.id, roomCode);
    const scoreMap = new Map(scoreRows.map(s => [s.team_name, s]));
    const lockRow = db.prepare('SELECT * FROM finals_room_locks WHERE room_code = ?').get(roomCode);
    const warroomRow = db.prepare('SELECT timer_stage, timer_seconds, timer_running, timer_started_at FROM room_warroom_state WHERE room_code = ?').get(roomCode);
    const liveWrSec = (warroomRow && warroomRow.timer_running && warroomRow.timer_started_at)
      ? Math.max(-300, warroomRow.timer_seconds - Math.floor((Date.now() - Number(warroomRow.timer_started_at)) / 1000))
      : (warroomRow ? warroomRow.timer_seconds : 300);

    const finalists = teamRows.map(t => {
      const msList = msStmt.all(t.id);
      const msByCode = Object.fromEntries(msList.map(m => [m.code, JSON.parse(m.data_json || '{}')]));
      const m1Data = msByCode.M1 || {};
      const m4Data = msByCode.M4 || {};
      const slideUrl = m4Data.slideUrl || '';
      const videoUrl = m4Data.backupVideoUrl || '';
      const savedRow = scoreMap.get(t.name);
      // BG-01 P0: Unscored finalists start BLANK (null) — ZERO anchor bias!
      const score = savedRow
        ? {
            pain: savedRow.pain, ai: savedRow.ai, eval: savedRow.eval, pitch: savedRow.pitch,
            strengths: savedRow.strengths || '', improvements: savedRow.improvements || '', privateNote: savedRow.private_note || '',
            saved: true, updatedAt: savedRow.updated_at
          }
        : { pain: null, ai: null, eval: null, pitch: null, strengths: '', improvements: '', privateNote: '', saved: false, updatedAt: null };
      return {
        teamId: t.id,
        name: t.name,
        track: t.track,
        product: t.product_tagline || 'Sản phẩm Chung kết Phòng ' + roomCode,
        problem: m1Data.problem || '',
        repoUrl: m1Data.repoUrl || '',
        members: [t.leader_name, t.member2_name, t.member3_name, t.member4_name].filter(n => n && !n.startsWith('Thành viên ')),
        evalSummary: [m4Data.evalImprove, m4Data.costSummary].filter(Boolean).join(' · ') || 'Xem chi tiết trong Slide & Video Mốc 4',
        slideUrl,
        videoUrl,
        slidePreview: parseMediaPreview(slideUrl),
        videoPreview: parseMediaPreview(videoUrl),
        score
      };
    });
    return sendJson(200, {
      roomCode,
      finalsLocked: Boolean(lockRow && lockRow.locked),
      warroomTimer: warroomRow ? { stage: warroomRow.timer_stage, seconds: liveWrSec, running: Boolean(warroomRow.timer_running) } : null,
      finalists
    });
  }

  if (pathname === '/api/judge/scores' && method === 'POST') {
    requireRole(['judge', 'admin']);
    const body = await readBody();
    const userRoom = normalizeRoomCode(auth.effectiveUser.roomCode);
    const roomCode = auth.effectiveUser.roleKey === 'admin'
      ? normalizeRoomCode(body.roomCode || 'H209')
      : (userRoom && userRoom !== 'Toàn sự kiện' ? userRoom : 'H209');
    if (auth.effectiveUser.roleKey === 'judge') assertRoomAccess(auth, roomCode);

    const lockRow = db.prepare('SELECT locked FROM finals_room_locks WHERE room_code = ?').get(roomCode);
    if (lockRow && lockRow.locked) {
      throw new HttpError(409, 'FINALS_LOCKED', `Kết quả Chung kết Phòng ${roomCode} đã được Ban Tổ Chức chốt khóa, không thể sửa phiếu chấm.`);
    }

    const teamName = String(body.teamName || '').trim();
    const matchTeam = db.prepare('SELECT id FROM teams WHERE room_code = ? AND name = ?').get(roomCode, teamName);
    if (!matchTeam) {
      throw new HttpError(400, 'INVALID_FINALIST', `Đội "${teamName}" không nằm trong danh sách Chung kết Phòng ${roomCode}.`);
    }
    const valid = validateJudgeScore({ pain: body.pain, ai: body.ai, evalScore: body.eval, pitch: body.pitch });
    const strengths = String(body.strengths || '').trim();
    const improvements = String(body.improvements || '').trim();
    const privateNote = String(body.privateNote || '').trim();
    db.prepare(
      `INSERT INTO judge_scores (judge_user_id, room_code, team_name, pain, ai, eval, pitch, strengths, improvements, private_note, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(judge_user_id, room_code, team_name) DO UPDATE SET
         pain = excluded.pain, ai = excluded.ai, eval = excluded.eval, pitch = excluded.pitch,
         strengths = excluded.strengths, improvements = excluded.improvements, private_note = excluded.private_note,
         updated_at = datetime('now')`
    ).run(auth.effectiveUser.id, roomCode, teamName, valid.pain, valid.ai, valid.eval, valid.pitch, strengths, improvements, privateNote);
    return sendJson(200, { ok: true, roomCode, teamName, ...valid, strengths, improvements, privateNote });
  }

  /* ---------- FINALS AUDIT (ALL 7 ROOMS + FORMULA BREAKDOWN + LOCK GUARD + AUDIT LOGS) ---------- */
  const FINALS_TEAM_PAIR = {
    D305: ['Vinyl', 'LE'],
    H209: ['4Changlinhngựlâm', 'Spiritup'],
    C401: ['Sunshine', 'NhungAnhChang3Chan'],
    H210: ['Đội dẫn đầu H210', 'Đội hạng Nhì H210'],
    H201: ['Phoenix_1', 'Đội hạng Nhì H201'],
    D303: ['Hihihuhu', 'Đội hạng Nhì D303'],
    D304: ['Đội dẫn đầu D304', 'Đội hạng Nhì D304']
  };
  function computeRoomFinalsBreakdown(ballots, pair) {
    const res = computeFinalsAuditScores(ballots);
    const active = ballots.filter(b => !b.excluded);
    const judges = active.filter(b => b.is_judge === 1);
    const peers = active.filter(b => b.is_judge === 0);
    const avg = (arr, col) => {
      const vals = arr.map(r => r[col]).filter(v => v !== null && v !== undefined);
      return vals.length ? Number((vals.reduce((s, x) => s + Number(x), 0) / vals.length).toFixed(2)) : 0;
    };
    const [t1, t2] = pair || ['Vinyl', 'LE'];
    return {
      ...res,
      team1Name: t1,
      team2Name: t2,
      leader: res.team2 >= res.team1 ? t2 : t1,
      judgeAvg1: avg(judges, 'score_team1'),
      judgeAvg2: avg(judges, 'score_team2'),
      peerAvg1: avg(peers, 'score_team1'),
      peerAvg2: avg(peers, 'score_team2')
    };
  }

  if (pathname === '/api/finals/audit' && method === 'GET') {
    requireRole(['admin', 'room-lead']);
    const defaultRoom = auth.effectiveUser.roleKey === 'room-lead' ? normalizeRoomCode(auth.effectiveUser.roomCode) : 'D305';
    const roomCode = normalizeRoomCode(query.get('room') || defaultRoom || 'D305');
    const ballots = db.prepare('SELECT * FROM finals_audit_ballots WHERE room_code = ? ORDER BY id ASC').all(roomCode);
    const lockRow = db.prepare('SELECT * FROM finals_room_locks WHERE room_code = ?').get(roomCode);
    const summary = computeRoomFinalsBreakdown(ballots, FINALS_TEAM_PAIR[roomCode]);

    const availRooms = Object.keys(FINALS_TEAM_PAIR).map(rc => {
      const bList = db.prepare('SELECT flag_note, excluded FROM finals_audit_ballots WHERE room_code = ?').all(rc);
      const lk = db.prepare('SELECT locked FROM finals_room_locks WHERE room_code = ?').get(rc);
      const warnings = bList.filter(b => !b.excluded && (b.flag_note.includes('Cảnh báo') || b.flag_note.includes('lệch') || b.flag_note.includes('Lệch'))).length;
      return { roomCode: rc, locked: Boolean(lk && lk.locked), warnings, totalBallots: bList.length };
    });

    const auditLogs = db.prepare('SELECT id, action, detail, actor_name, created_at FROM finals_audit_logs WHERE room_code = ? ORDER BY id DESC LIMIT 20').all(roomCode);

    return sendJson(200, {
      roomCode,
      locked: Boolean(lockRow && lockRow.locked),
      lockedBy: lockRow ? lockRow.locked_by : '',
      lockedAt: lockRow ? lockRow.locked_at : '',
      roomsSummary: availRooms,
      summary,
      auditLogs,
      ballots: ballots.map(b => ({
        id: b.id,
        voter: b.voter_name,
        role: b.voter_role,
        isJudge: Boolean(b.is_judge),
        ck1: b.score_team1,
        ck2: b.score_team2,
        flag: b.flag_note,
        excluded: Boolean(b.excluded),
        reason: b.reason || '',
        updatedBy: b.updated_by || '',
        updatedAt: b.updated_at || ''
      }))
    });
  }

  if (pathname === '/api/finals/audit/lock' && method === 'POST') {
    requireRole(['admin']);
    const body = await readBody();
    const roomCode = normalizeRoomCode(body.roomCode || 'D305');
    const locked = body.locked ? 1 : 0;
    if (locked) {
      const activeJudges = db.prepare('SELECT COUNT(*) AS c FROM finals_audit_ballots WHERE room_code = ? AND is_judge = 1 AND excluded = 0').get(roomCode).c;
      if (activeJudges === 0) {
        throw new HttpError(400, 'NO_ACTIVE_JUDGE_BALLOT', 'Không thể chốt khóa khi phòng không còn phiếu Giảng viên (60%) hợp lệ nào.');
      }
    }
    const nowLbl = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' · Hôm nay';
    withTransaction(db, () => {
      db.prepare(
        `INSERT INTO finals_room_locks (room_code, locked, locked_by, locked_at) VALUES (?, ?, ?, ?)
         ON CONFLICT(room_code) DO UPDATE SET locked = excluded.locked, locked_by = excluded.locked_by, locked_at = excluded.locked_at`
      ).run(roomCode, locked, locked ? auth.effectiveUser.name : '', locked ? nowLbl : '');
      db.prepare('INSERT INTO finals_audit_logs (room_code, action, detail, actor_name) VALUES (?, ?, ?, ?)')
        .run(roomCode, locked ? 'Chốt khóa phòng' : 'Mở khóa phòng', locked ? 'Đã khóa sổ kết quả Vòng 2' : 'Mở lại rà soát phiếu', auth.effectiveUser.name);
    });
    return sendJson(200, { ok: true, roomCode, locked: Boolean(locked), lockedBy: locked ? auth.effectiveUser.name : '', lockedAt: locked ? nowLbl : '' });
  }

  const auditPatchMatch = pathname.match(/^\/api\/finals\/audit\/(\d+)$/);
  if (auditPatchMatch && method === 'PATCH') {
    requireRole(['admin', 'room-lead']);
    const bid = Number(auditPatchMatch[1]);
    const row = db.prepare('SELECT id, room_code FROM finals_audit_ballots WHERE id = ?').get(bid);
    if (!row) throw new HttpError(404, 'BALLOT_NOT_FOUND', 'Không tìm thấy phiếu kiểm toán.');
    assertRoomAccess(auth, row.room_code);
    const lockRow = db.prepare('SELECT locked FROM finals_room_locks WHERE room_code = ?').get(row.room_code);
    if (lockRow && lockRow.locked) {
      throw new HttpError(409, 'FINALS_LOCKED', `Bảng kiểm toán Phòng ${row.room_code} đã chốt khóa, không thể thay đổi phiếu.`);
    }
    const body = await readBody();
    const excluded = body.excluded ? 1 : 0;
    const reason = String(body.reason || '').trim();
    const nowLbl = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' · Hôm nay';
    db.prepare('UPDATE finals_audit_ballots SET excluded = ?, reason = ?, updated_by = ?, updated_at = ? WHERE id = ?')
      .run(excluded, reason, auth.effectiveUser.name, nowLbl, bid);
    const ballots = db.prepare('SELECT * FROM finals_audit_ballots WHERE room_code = ? ORDER BY id ASC').all(row.room_code);
    return sendJson(200, { ok: true, id: bid, excluded: Boolean(excluded), summary: computeRoomFinalsBreakdown(ballots, FINALS_TEAM_PAIR[row.room_code]) });
  }

  /* ---------- QUALITY INSIGHTS (SINGLE SOURCE OF TRUTH WITH OVERVIEW) ---------- */
  if (pathname === '/api/quality/insights' && method === 'GET') {
    requireAuth();
    const q = String(query.get('q') || '').trim().toLowerCase();
    const cat = String(query.get('category') || 'Tất cả khâu');
    const st = String(query.get('status') || 'Tất cả trạng thái');
    const sort = String(query.get('sort') || 'mentions_desc');

    const pillars = db.prepare('SELECT * FROM quality_pillars ORDER BY sort_order ASC').all().map(p => ({
      id: p.id, name: p.name, score: p.score, responses: p.responses, delta: p.delta_label
    }));
    const overallScore = computeOverallQualityScore(pillars);
    const targetScore = 4.2;

    // Live team count per room merged into room quality scores
    const teamCountsByRoom = new Map(
      db.prepare('SELECT room_code, COUNT(*) AS c FROM teams GROUP BY room_code').all().map(r => [r.room_code, r.c])
    );
    const totalTeams = db.prepare('SELECT COUNT(*) AS c FROM teams').get().c;
    const totalStudents = Math.max(672, totalTeams * 4);

    const rooms = db.prepare('SELECT * FROM room_quality_scores ORDER BY score DESC').all().map(r => ({
      room: 'Phòng ' + r.room_code,
      teams: teamCountsByRoom.get(r.room_code) || r.teams_count,
      score: r.score,
      note: r.note
    }));

    // Merge live S1 star ratings into star distribution!
    const liveS1 = db.prepare("SELECT answers_json FROM survey_responses WHERE survey_id = 'S1'").all();
    const starCounts = { 5: 335, 4: 150, 3: 58, 2: 23, 1: 12 };
    for (const r of liveS1) {
      const rating = Number(JSON.parse(r.answers_json).S1_q1);
      if (starCounts[rating] !== undefined) starCounts[rating] += 1;
    }
    const respondents = Object.values(starCounts).reduce((a, b) => a + b, 0);
    const starDistribution = [5, 4, 3, 2, 1].map(star => ({
      label: `${star} sao`,
      pct: Math.round((starCounts[star] / respondents) * 100),
      count: starCounts[star],
      warn: star <= 2
    }));

    const allImps = db.prepare('SELECT * FROM improvement_actions').all();
    const finalizedCount = allImps.filter(i => i.status !== 'Chờ duyệt').length;

    let imps = [...allImps];
    if (cat !== 'Tất cả khâu') imps = imps.filter(i => i.category === cat);
    if (st !== 'Tất cả trạng thái') imps = imps.filter(i => i.status === st);
    if (q) imps = imps.filter(i => `${i.theme} ${i.quote} ${i.action_plan} ${i.category}`.toLowerCase().includes(q));
    imps.sort((a, b) => {
      if (sort === 'priority') return (a.priority === 'Cao' ? 0 : 1) - (b.priority === 'Cao' ? 0 : 1) || b.mentions - a.mentions;
      return b.mentions - a.mentions;
    });

    return sendJson(200, {
      kpis: {
        overallScore,
        targetScore,
        scoreDelta: Number((overallScore - targetScore).toFixed(1)),
        nps: 64,
        responseRate: Math.min(100, Math.round((respondents / totalStudents) * 100)),
        respondents,
        totalStudents,
        finalizedCount,
        totalImprovements: allImps.length
      },
      pillars,
      rooms,
      starDistribution,
      improvements: imps.map(i => ({
        id: i.id,
        category: i.category,
        mentions: i.mentions,
        priority: i.priority,
        theme: i.theme,
        quote: i.quote,
        action: i.action_plan,
        assignee: i.assignee || 'Chưa gán',
        dueDate: i.due_date || '',
        status: i.status
      }))
    });
  }

  if (pathname === '/api/quality/improvements' && method === 'POST') {
    requireRole(['admin']);
    const body = await readBody();
    const category = String(body.category || 'Liên lạc & Chống sót tin').trim();
    const priority = body.priority === 'Trung bình' ? 'Trung bình' : 'Cao';
    const theme = String(body.theme || '').trim();
    const quote = String(body.quote || '').trim();
    const actionPlan = String(body.action || '').trim();
    const assignee = String(body.assignee || auth.effectiveUser.name).trim();
    const dueDate = String(body.dueDate || '15/01/2027').trim();
    if (!theme || !actionPlan) {
      throw new HttpError(400, 'INVALID_IMPROVEMENT', 'Vui lòng nhập Vấn đề phản ánh và Hành động cải thiện dự kiến.');
    }
    const id = uid('IMP');
    const cleanQuote = quote ? `"${quote.replace(/^"|"$/g, '')}"` : '"Ghi nhận trực tiếp từ buổi tổng kết Ban Tổ Chức."';
    db.prepare(
      `INSERT INTO improvement_actions (id, category, mentions, priority, theme, quote, action_plan, assignee, due_date, status)
       VALUES (?, ?, 18, ?, ?, ?, ?, ?, ?, 'Đưa vào kế hoạch Khóa 6')`
    ).run(id, category, priority, theme, cleanQuote, actionPlan, assignee, dueDate);
    return sendJson(201, { id, category, theme });
  }

  const impPatchMatch = pathname.match(/^\/api\/quality\/improvements\/([^/]+)$/);
  if (impPatchMatch && method === 'PATCH') {
    requireRole(['admin']);
    const iid = decodeURIComponent(impPatchMatch[1]);
    const body = await readBody();
    const row = db.prepare('SELECT * FROM improvement_actions WHERE id = ?').get(iid);
    if (!row) throw new HttpError(404, 'IMPROVEMENT_NOT_FOUND', 'Không tìm thấy đề xuất cải thiện.');
    const valid = ['Chờ duyệt', 'Đưa vào kế hoạch Khóa 6', 'Đã xử lý trong HackOS 4.0'];
    const status = body.status !== undefined ? body.status : row.status;
    if (!valid.includes(status)) {
      throw new HttpError(400, 'INVALID_STATUS', 'Trạng thái cải thiện không hợp lệ.');
    }
    const assignee = body.assignee !== undefined ? String(body.assignee).trim() : row.assignee;
    const dueDate = body.dueDate !== undefined ? String(body.dueDate).trim() : row.due_date;
    db.prepare('UPDATE improvement_actions SET status = ?, assignee = ?, due_date = ? WHERE id = ?').run(status, assignee, dueDate, iid);
    return sendJson(200, { ok: true, id: iid, status, assignee, dueDate });
  }

  /* ---------- GLOBAL QUICK SEARCH (⌘K) WITH RANKED EXACT MATCH + GROUPING (TN-01..09) ---------- */
  if (pathname === '/api/search' && method === 'GET') {
    requireAuth();
    const q = String(query.get('q') || '').trim().toLowerCase();
    const rk = auth.effectiveUser.roleKey;
    const staff = isStaffRole(rk);
    const results = [];

    // 1. Rooms (exact room code like "h209" ranks #1!)
    const rooms = db.prepare('SELECT code, name, cohort, lead_coach_name FROM rooms').all();
    for (const r of rooms) {
      const codeLow = r.code.toLowerCase();
      if (!q || codeLow.includes(q) || r.name.toLowerCase().includes(q)) {
        const rank = !q ? 50 : (codeLow === q || ('phòng ' + codeLow) === q ? 100 : codeLow.startsWith(q) ? 90 : 75);
        results.push({
          rank,
          kind: 'Phòng thi',
          title: `${r.name} (${r.code})`,
          sub: `${r.cohort} · Trưởng phòng: ${r.lead_coach_name}`,
          page: rk === 'admin' ? 'admin-rooms' : staff ? 'rl-floor' : 'member-progress',
          extra: { roomCode: r.code }
        });
      }
    }

    // 2. Quick Actions for Admin
    if (rk === 'admin') {
      const actions = [
        { title: 'Phát thông báo bắt buộc mới', sub: 'Gửi tới toàn sự kiện hoặc theo vai trò', page: 'comm-hub', extra: { openAnnounceModal: true } },
        { title: 'Tạo khảo sát tương tác mới', sub: 'Mở trình soạn khảo sát', page: 'survey-hub', extra: { surveyTab: 'create' } },
        { title: 'Kiểm toán Vòng 2 & Chốt kết quả', sub: 'Rà soát phiếu chấm 60/40', page: 'admin-finals', extra: {} }
      ];
      for (const a of actions) {
        if (!q || a.title.toLowerCase().includes(q)) {
          results.push({ rank: q ? 82 : 95, kind: 'Lệnh nhanh', ...a });
        }
      }
    }

    // 3. Teams & Accounts (with Student ID search!)
    if (staff) {
      const userRoom = normalizeRoomCode(auth.effectiveUser.roomCode);
      let teams = db.prepare('SELECT id, name, room_code, zone_name, leader_name, leader_student_id, track FROM teams').all();
      if (rk !== 'admin' && userRoom && userRoom !== 'Toàn sự kiện') {
        teams = teams.filter(t => t.room_code === userRoom);
      }
      const targetTeamPage = rk === 'admin' ? 'admin-teams' : rk === 'judge' ? 'judge-desk' : 'rl-floor';
      for (const t of teams) {
        const hay = `${t.name} ${t.room_code} ${t.leader_name} ${t.leader_student_id} ${t.track}`.toLowerCase();
        if (!q || hay.includes(q)) {
          const exactName = q && t.name.toLowerCase().startsWith(q);
          const exactId = q && t.leader_student_id.toLowerCase().includes(q);
          results.push({
            rank: exactName ? 92 : exactId ? 88 : 65,
            kind: 'Đội thi',
            title: `${t.name} (${t.room_code} · ${t.zone_name})`,
            sub: t.leader_name ? `${t.leader_name} · ${t.leader_student_id}` : t.leader_student_id,
            page: targetTeamPage,
            extra: { teamQuery: t.name }
          });
        }
      }
      if (q && (rk === 'admin' || auth.realUser.roleKey === 'admin')) {
        const accs = db.prepare('SELECT id, name, login_id, role_key, role_label, scope_text FROM users WHERE active = 1').all();
        for (const a of accs) {
          if (`${a.name} ${a.login_id} ${a.role_label}`.toLowerCase().includes(q)) {
            const exact = a.login_id.toLowerCase().includes(q) || a.name.toLowerCase().startsWith(q);
            results.push({
              rank: exact ? 90 : 70,
              kind: 'Tài khoản',
              title: `${a.name} (${a.login_id})`,
              sub: `${a.role_label} · ${a.scope_text}`,
              page: 'admin-accounts',
              extra: { impersonateId: a.role_key !== 'admin' ? a.id : null }
            });
          }
        }
      }
    }

    // 4. FAQs, Surveys, Polls
    const faqs = db.prepare('SELECT id, category, question FROM faqs').all();
    for (const f of faqs) {
      if (!q || `${f.question} ${f.category}`.toLowerCase().includes(q)) {
        results.push({ rank: 55, kind: 'FAQ', title: f.question, sub: f.category, page: 'faq-hub', extra: { faqQuery: q || f.question.slice(0, 18) } });
      }
    }
    const surveys = db.prepare('SELECT id, title, owner_name, points FROM surveys').all();
    for (const s of surveys) {
      if (!q || `${s.title} ${s.owner_name}`.toLowerCase().includes(q)) {
        results.push({ rank: 45, kind: 'Khảo sát', title: s.title, sub: `${s.owner_name} · +${s.points} điểm`, page: 'survey-hub', extra: { surveyId: s.id } });
      }
    }
    const polls = db.prepare('SELECT id, title, status, deadline FROM quick_polls').all();
    for (const p of polls) {
      if (!q || p.title.toLowerCase().includes(q)) {
        results.push({ rank: 40, kind: 'Bình chọn', title: p.title, sub: `${p.status} · Hạn ${p.deadline}`, page: 'voting-hub', extra: { votingTab: 'quick_polls' } });
      }
    }

    results.sort((a, b) => b.rank - a.rank);
    const perKind = new Map();
    const capped = [];
    for (const r of results) {
      const cnt = perKind.get(r.kind) || 0;
      if (cnt >= 5) continue;
      perKind.set(r.kind, cnt + 1);
      capped.push(r);
      if (capped.length >= 16) break;
    }

    return sendJson(200, { results: capped });
  }

  /* ---------- REAL FILE EXPORTS (UTF-8 BOM CSV TEAMS + CONTRIBUTIONS + WINNERS JSON) ---------- */
  if (pathname === '/api/exports/teams.csv' && method === 'GET') {
    requireRole(['admin', 'room-lead']);
    const room = normalizeRoomCode(query.get('room') || '');
    let rows = db.prepare('SELECT name, cohort, room_code, zone_name, track, leader_name, leader_student_id, status, checked_in FROM teams ORDER BY room_code, zone_name, name').all();
    if (room && room !== 'Tất cả') rows = rows.filter(r => r.room_code === room);
    const header = ['Tên đội', 'Khối', 'Phòng', 'Cụm', 'Chủ đề', 'Nhóm trưởng', 'Mã học viên', 'Trạng thái', 'Điểm danh'];
    const lines = [header.map(csvEscape).join(',')];
    for (const r of rows) {
      lines.push([r.name, r.cohort, r.room_code, r.zone_name, r.track, r.leader_name, r.leader_student_id, r.status, r.checked_in ? 'Đã có mặt' : 'Chưa điểm danh'].map(csvEscape).join(','));
    }
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="hackos-k5-danh-sach-doi.csv"'
    });
    res.end('\uFEFF' + lines.join('\r\n') + '\r\n');
    return true;
  }
  if (pathname === '/api/exports/contributions.csv' && method === 'GET') {
    requireRole(['admin', 'room-lead', 'judge']);
    const rows = db.prepare(
      `SELECT u.login_id, u.name, COALESCE(t.name, u.role_label) AS team_name, u.room_code, c.btc_surveys, c.peer_surveys, c.points, c.tier
       FROM contributions c
       JOIN users u ON u.id = c.user_id
       LEFT JOIN teams t ON t.id = u.team_id
       ORDER BY c.points DESC`
    ).all();
    const header = ['Mã học viên', 'Họ và tên', 'Đội thi', 'Phòng', 'Khảo sát Ban Tổ Chức', 'Hỗ trợ Đội bạn', 'Tổng điểm đóng góp', 'Mức ghi nhận'];
    const lines = [header.map(csvEscape).join(',')];
    for (const r of rows) {
      lines.push([r.login_id, r.name, r.team_name, r.room_code, r.btc_surveys, r.peer_surveys, r.points, r.tier].map(csvEscape).join(','));
    }
    const csv = '\uFEFF' + lines.join('\r\n') + '\r\n';
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="hackos-k5-dong-gop-khao-sat.csv"'
    });
    res.end(csv);
    return true;
  }

  if (pathname === '/api/exports/winners-report.json' && method === 'GET') {
    requireRole(['admin', 'room-lead']);
    const teams = db.prepare('SELECT name, cohort, room_code, zone_name, track, leader_name, leader_student_id, status FROM teams ORDER BY room_code, name').all();
    const pillars = db.prepare('SELECT name, score, delta_label FROM quality_pillars ORDER BY sort_order ASC').all();
    const improvements = db.prepare('SELECT category, priority, mentions, theme, action_plan, status FROM improvement_actions ORDER BY mentions DESC').all();
    const judgeScores = db.prepare('SELECT room_code, team_name, pain, ai, eval, pitch, (pain + ai + eval + pitch) AS total FROM judge_scores ORDER BY room_code, total DESC').all();
    const finalsBallots = db.prepare("SELECT * FROM finals_audit_ballots WHERE room_code = 'D305'").all();
    const pcLive = new Map(db.prepare('SELECT candidate_id, COUNT(*) AS c FROM peoples_choice_votes GROUP BY candidate_id').all().map(r => [r.candidate_id, r.c]));
    const peoplesChoice = db.prepare('SELECT * FROM peoples_choice_candidates').all().map(c => ({
      teamName: c.team_name, roomCode: c.room_code, votes: c.base_votes + (pcLive.get(c.id) || 0)
    })).sort((a, b) => b.votes - a.votes);

    const payload = JSON.stringify({
      generatedAt: new Date().toISOString(),
      event: 'Mini Hackathon AI Khóa 5',
      totalTeams: teams.length,
      overallQualityScore: computeOverallQualityScore(pillars),
      qualityPillars: pillars,
      peoplesChoiceStandings: peoplesChoice,
      judgeScores,
      finalsAuditD305: computeFinalsAuditScores(finalsBallots),
      improvementActions: improvements,
      teams
    }, null, 2);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="hackos-k5-bao-cao-tong-ket.json"'
    });
    res.end(payload);
    return true;
  }

  return false;
}
