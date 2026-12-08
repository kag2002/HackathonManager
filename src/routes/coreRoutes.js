import crypto from 'node:crypto';
import {
  createSession,
  destroySession,
  hashPassword,
  isStaffRole,
  sanitizeUser,
  serializeSessionCookie,
  verifyPassword
} from '../auth/auth.js';
import { withTransaction } from '../db/database.js';
import { ensureTeamMilestones } from '../db/seed.js';
import {
  assertRoomAccess,
  buildPresetLayout,
  computeOverallQualityScore,
  computeRoomCapacity,
  HttpError,
  normalizeRoomCode,
  parseMediaPreview,
  validateHttpUrl,
  validateRoomLayout,
  validateTeamMembers
} from '../services/validation.js';

const ROLE_LABELS = {
  admin: 'Điều phối tổng',
  'room-lead': 'Key Coach (Lead phòng)',
  judge: 'Giảng viên chấm thi',
  leader: 'Nhóm trưởng',
  member: 'Thành viên đội'
};

const MILESTONE_ALLOWED_KEYS = {
  M1: ['track', 'repoUrl', 'problem', 'slice'],
  M2: ['specUrl', 'benchmarkUrl', 'passCriteria', 'evidencePlan'],
  M3: ['evidenceUrl', 'video30sUrl', 'round1Result', 'remainingWork'],
  M4: ['slideUrl', 'backupVideoUrl', 'evalImprove', 'costSummary']
};

const MILESTONE_URL_KEYS = new Set(['repoUrl', 'specUrl', 'benchmarkUrl', 'evidenceUrl', 'video30sUrl', 'slideUrl', 'backupVideoUrl']);

const DEMO_LOGIN_PASSWORDS = {
  A1: 'HK5-ADMIN',
  A2: 'HLV-2091',
  A6: 'BGK-7721',
  A8: 'HK5-4870',
  A9: 'HK5-8492'
};

function getEventConfig(db) {
  const rows = db.prepare('SELECT key, value FROM event_config').all();
  const map = Object.fromEntries(rows.map(r => [r.key, r.value]));
  return {
    eventName: map.event_name || 'Mini Hackathon AI Khóa 5',
    eventDates: map.event_dates || '28–29/11/2026',
    currentStage: Number(map.current_stage || 4),
    stageLabel: map.stage_label || 'Chặng 4 · Theo dõi 4 Mốc & Chuẩn bị Vòng 2',
    nextMilestone: map.next_milestone || 'Mốc 4 · Khóa sổ Slide & Video',
    nextDeadlineLabel: map.next_deadline_label || 'Thứ Bảy 29/11 · 14:30',
    peoplesChoiceBlind: map.peoples_choice_blind !== '0',
    peoplesChoiceDeadline: map.peoples_choice_deadline || 'Thứ Bảy 29/11 · 17:15',
    ballotDeadline: map.ballot_deadline || 'Thứ Bảy 29/11 · 16:30',
    demoMode: process.env.DEMO_MODE !== '0'
  };
}

const ROOM_SORT_ORDER = ['H209', 'H210', 'H201', 'C401', 'D303', 'D304', 'D305'];
function sortRoomsByCohort(a, b) {
  const ia = ROOM_SORT_ORDER.indexOf(a.code || a);
  const ib = ROOM_SORT_ORDER.indexOf(b.code || b);
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
}

export function getUnreadMandatoryForUser(db, user) {
  if (!user) return [];
  const rows = db.prepare('SELECT * FROM mandatory_announcements ORDER BY created_at DESC, id DESC').all();
  const ackMap = new Map(
    db.prepare('SELECT announcement_id, acknowledged_label FROM announcement_acks WHERE user_id = ? AND acknowledged_at IS NOT NULL')
      .all(user.id)
      .map(r => [r.announcement_id, r.acknowledged_label])
  );
  return rows
    .filter(a => JSON.parse(a.target_roles_json).includes(user.roleKey) && !ackMap.has(a.id))
    .map(a => ({
      id: a.id,
      title: a.title,
      body: a.body,
      sender: a.sender_name,
      scopeLabel: a.scope_label,
      deadlineLabel: a.deadline_label || '',
      urgency: a.urgency || 'important',
      time: a.created_label
    }));
}

export function getNextChecklistForUser(db, user) {
  if (!user) return null;
  const items = db.prepare('SELECT * FROM role_checklist_items WHERE role_key = ? ORDER BY sort_order ASC').all(user.roleKey);
  const progMap = new Map(
    db.prepare('SELECT item_id, done FROM user_checklist_progress WHERE user_id = ?').all(user.id).map(r => [r.item_id, Boolean(r.done)])
  );
  for (const item of items) {
    const done = progMap.has(item.id) ? progMap.get(item.id) : Boolean(item.default_done);
    if (!done) {
      return {
        id: item.id,
        day: item.day_label,
        time: item.time_label,
        title: item.title,
        desc: item.description,
        targetPage: item.target_page,
        targetLabel: item.target_label
      };
    }
  }
  return null;
}

export async function handleCoreRoutes(ctx) {
  const { db, res, pathname, query, method, auth, sendJson, readBody, requireAuth, requireRole } = ctx;

  /* ---------- HEALTH ---------- */
  if (pathname === '/api/health' && method === 'GET') {
    const counts = {
      users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
      teams: db.prepare('SELECT COUNT(*) AS c FROM teams').get().c,
      rooms: db.prepare('SELECT COUNT(*) AS c FROM rooms').get().c
    };
    return sendJson(200, { ok: true, version: '4.0.0', counts });
  }

  /* ---------- AUTH ---------- */
  if (pathname === '/api/auth/demo-accounts' && method === 'GET') {
    const cfg = getEventConfig(db);
    if (!cfg.demoMode) return sendJson(200, { demoMode: false, eventConfig: cfg, accounts: [] });
    const demoIds = ['A1', 'A2', 'A6', 'A8', 'A9'];
    const rows = db.prepare(
      `SELECT id, name, login_id, role_key, role_label, scope_text
       FROM users WHERE id IN (${demoIds.map(() => '?').join(',')})`
    ).all(...demoIds);
    const order = new Map(demoIds.map((id, i) => [id, i]));
    rows.sort((a, b) => order.get(a.id) - order.get(b.id));
    return sendJson(200, {
      demoMode: true,
      eventConfig: cfg,
      accounts: rows.map(r => ({
        id: r.id,
        name: r.name,
        loginId: r.login_id,
        roleKey: r.role_key,
        roleLabel: r.role_label,
        scope: r.scope_text,
        demoPassword: DEMO_LOGIN_PASSWORDS[r.id] || ''
      }))
    });
  }

  if (pathname === '/api/auth/me' && method === 'GET') {
    const eventConfig = getEventConfig(db);
    if (!auth.authenticated) {
      return sendJson(200, { authenticated: false, realUser: null, effectiveUser: null, impersonating: false, allowImpersonateWrite: false, eventConfig });
    }
    const unreadMandatory = getUnreadMandatoryForUser(db, auth.effectiveUser);
    const nextChecklistItem = getNextChecklistForUser(db, auth.effectiveUser);
    return sendJson(200, {
      authenticated: true,
      realUser: auth.realUser,
      effectiveUser: auth.effectiveUser,
      impersonating: auth.impersonating,
      allowImpersonateWrite: auth.allowImpersonateWrite,
      eventConfig,
      unreadMandatory,
      unreadMandatoryCount: unreadMandatory.length,
      nextChecklistItem
    });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await readBody();
    const loginId = String(body.loginId || '').trim();
    const password = String(body.password || '');
    if (!loginId || !password) {
      throw new HttpError(400, 'MISSING_CREDENTIALS', 'Vui lòng nhập đầy đủ Tên đăng nhập và Mật khẩu.');
    }
    const row = db.prepare('SELECT * FROM users WHERE login_id = ? COLLATE NOCASE').get(loginId);
    if (!row || !verifyPassword(password, row.password_hash)) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Tên đăng nhập hoặc mật khẩu không chính xác.');
    }
    if (!row.active) {
      throw new HttpError(403, 'ACCOUNT_LOCKED', 'Tài khoản này đang tạm khóa. Vui lòng liên hệ Ban Tổ Chức.');
    }
    const nowLabel = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' · Hôm nay';
    db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(nowLabel, row.id);
    const updatedRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.id);
    const sess = createSession(db, row.id);
    const user = sanitizeUser(updatedRow);
    res.setHeader('Set-Cookie', serializeSessionCookie(sess.rawToken));
    return sendJson(200, {
      authenticated: true,
      realUser: user,
      effectiveUser: user,
      impersonating: false,
      allowImpersonateWrite: false,
      eventConfig: getEventConfig(db),
      unreadMandatory: getUnreadMandatoryForUser(db, user),
      nextChecklistItem: getNextChecklistForUser(db, user)
    });
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    if (auth.rawToken) destroySession(db, auth.rawToken);
    res.setHeader('Set-Cookie', serializeSessionCookie('', true));
    return sendJson(200, { ok: true });
  }

  /* ---------- R2-KH-01/02/03: REAL ACTIVATION TOKEN + SET/CHANGE PASSWORD ---------- */
  if (pathname === '/api/auth/activation' && method === 'GET') {
    const token = String(query.get('token') || '').trim();
    if (!token) throw new HttpError(400, 'INVALID_TOKEN', 'Thiếu mã kích hoạt tài khoản.');
    const row = db.prepare(
      `SELECT t.token, t.expires_at, t.used_at, u.id, u.name, u.login_id, u.role_label, u.scope_text
       FROM activation_tokens t JOIN users u ON u.id = t.user_id WHERE t.token = ?`
    ).get(token);
    if (!row) throw new HttpError(404, 'TOKEN_NOT_FOUND', 'Liên kết kích hoạt không tồn tại hoặc đã bị thay thế.');
    if (row.used_at) throw new HttpError(410, 'TOKEN_USED', 'Liên kết này đã được sử dụng. Vui lòng đăng nhập bằng mật khẩu bạn đã đặt.');
    if (new Date(row.expires_at).getTime() <= Date.now()) {
      throw new HttpError(410, 'TOKEN_EXPIRED', 'Liên kết kích hoạt đã hết hạn. Hãy nhờ Nhóm trưởng hoặc Key Coach (Lead phòng) cấp liên kết mới.');
    }
    return sendJson(200, {
      valid: true,
      name: row.name,
      loginId: row.login_id,
      roleLabel: row.role_label,
      scope: row.scope_text,
      expiresAt: row.expires_at
    });
  }

  if (pathname === '/api/auth/activate' && method === 'POST') {
    const body = await readBody();
    const token = String(body.token || '').trim();
    const password = String(body.password || '');
    if (!token || password.length < 6) {
      throw new HttpError(400, 'WEAK_PASSWORD', 'Mật khẩu cá nhân cần tối thiểu 6 ký tự.');
    }
    const row = db.prepare('SELECT * FROM activation_tokens WHERE token = ?').get(token);
    if (!row || row.used_at || new Date(row.expires_at).getTime() <= Date.now()) {
      throw new HttpError(410, 'TOKEN_INVALID', 'Liên kết kích hoạt không hợp lệ hoặc đã hết hạn.');
    }
    const nowLabel = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' · Hôm nay';
    withTransaction(db, () => {
      db.prepare('UPDATE users SET password_hash = ?, temp_password_hint = ?, must_change_password = 0, last_login_at = ?, active = 1 WHERE id = ?')
        .run(hashPassword(password), '', nowLabel, row.user_id);
      db.prepare("UPDATE activation_tokens SET used_at = datetime('now') WHERE token = ?").run(token);
    });
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.user_id);
    const sess = createSession(db, userRow.id);
    const user = sanitizeUser(userRow);
    res.setHeader('Set-Cookie', serializeSessionCookie(sess.rawToken));
    return sendJson(200, {
      authenticated: true,
      realUser: user,
      effectiveUser: user,
      impersonating: false,
      allowImpersonateWrite: false,
      eventConfig: getEventConfig(db),
      unreadMandatory: getUnreadMandatoryForUser(db, user),
      nextChecklistItem: getNextChecklistForUser(db, user)
    });
  }

  if (pathname === '/api/auth/change-password' && method === 'POST') {
    requireAuth();
    const body = await readBody();
    const newPassword = String(body.newPassword || '');
    if (newPassword.length < 6) {
      throw new HttpError(400, 'WEAK_PASSWORD', 'Mật khẩu mới cần tối thiểu 6 ký tự.');
    }
    db.prepare('UPDATE users SET password_hash = ?, temp_password_hint = ?, must_change_password = 0 WHERE id = ?')
      .run(hashPassword(newPassword), '', auth.realUser.id);
    return sendJson(200, { ok: true });
  }

  /* ---------- R2-DN-04: PUBLIC ROOM LOOKUP BY STUDENT ID (NO PII) ---------- */
  if (pathname === '/api/public/lookup-room' && method === 'GET') {
    const sid = String(query.get('studentId') || '').trim().toUpperCase();
    if (!sid || sid.length < 4) {
      throw new HttpError(400, 'INVALID_ID', 'Vui lòng nhập Mã học viên (ví dụ 2A202603487).');
    }
    const team = db.prepare(
      `SELECT name, room_code, zone_name, cohort FROM teams
       WHERE UPPER(leader_student_id) = ? OR UPPER(member2_student_id) = ? OR UPPER(member3_student_id) = ? OR UPPER(member4_student_id) = ?`
    ).get(sid, sid, sid, sid);
    if (!team) {
      throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy Mã học viên này trong danh sách phòng thi.');
    }
    const rm = db.prepare('SELECT name, lead_coach_name FROM rooms WHERE code = ?').get(team.room_code);
    return sendJson(200, {
      teamName: team.name,
      roomCode: team.room_code,
      roomName: rm ? rm.name : ('Phòng ' + team.room_code),
      zone: team.zone_name,
      cohort: team.cohort,
      leadCoach: rm ? rm.lead_coach_name : ''
    });
  }

  /* ---------- R2-TQ-04: SWITCH ACTIVE EVENT STAGE ---------- */
  if (pathname === '/api/event-config' && method === 'PATCH') {
    requireRole(['admin']);
    const body = await readBody();
    const stageLabels = {
      1: ['Chặng 1 · Cấp tài khoản & Mở cổng', 'Chốt đăng ký đủ 4 thành viên'],
      2: ['Chặng 2 · Đăng ký đội & Ghép nhóm', 'Khóa danh sách đội & Chia 7 phòng'],
      3: ['Chặng 3 · Cân bằng 7 phòng & Sơ đồ', 'Mốc 1 & Mốc 2 · Chốt đề bài'],
      4: ['Chặng 4 · Theo dõi 4 Mốc & Chuẩn bị Vòng 2', 'Mốc 4 · Khóa sổ Slide & Video'],
      5: ['Chặng 5 · Thi đấu Vòng 1 & Chung kết Phòng', 'Khóa phiếu chấm 60/40 toàn sự kiện'],
      6: ['Chặng 6 · Kiểm toán, Vinh danh & Đóng sự kiện', 'Hoàn tất khảo sát & Báo cáo tổng kết']
    };
    const stg = Number(body.currentStage);
    if (Number.isInteger(stg) && stageLabels[stg]) {
      const up = db.prepare('INSERT INTO event_config (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
      up.run('current_stage', String(stg));
      up.run('stage_label', stageLabels[stg][0]);
      up.run('next_milestone', stageLabels[stg][1]);
    }
    return sendJson(200, { eventConfig: getEventConfig(db) });
  }

  if (pathname === '/api/auth/impersonate' && method === 'POST') {
    requireAuth();
    if (auth.realUser.roleKey !== 'admin') {
      throw new HttpError(403, 'IMPERSONATION_ADMIN_ONLY', 'Chỉ Điều phối tổng mới có quyền sử dụng chế độ Xem thử góc nhìn người dùng khác.');
    }
    const body = await readBody();
    // Toggle write permission while already impersonating
    if (body.toggleWrite !== undefined && auth.impersonating) {
      const nextWrite = (body.allowWrite !== undefined ? body.allowWrite : body.toggleWrite) ? 1 : 0;
      withTransaction(db, () => {
        db.prepare('UPDATE sessions SET allow_impersonate_write = ? WHERE token_hash = ?').run(nextWrite, auth.tokenHash);
        db.prepare('INSERT INTO impersonation_audit_logs (admin_user_id, target_user_id, action) VALUES (?, ?, ?)').run(
          auth.realUser.id, auth.effectiveUser.id, nextWrite ? 'enable_write' : 'disable_write'
        );
      });
      return sendJson(200, {
        impersonating: true,
        allowImpersonateWrite: Boolean(nextWrite),
        realUser: auth.realUser,
        effectiveUser: auth.effectiveUser,
        unreadMandatory: getUnreadMandatoryForUser(db, auth.effectiveUser),
        nextChecklistItem: getNextChecklistForUser(db, auth.effectiveUser)
      });
    }

    const targetId = body.targetUserId ? String(body.targetUserId).trim() : null;
    if (!targetId) {
      withTransaction(db, () => {
        db.prepare('UPDATE sessions SET impersonated_user_id = NULL, allow_impersonate_write = 0 WHERE token_hash = ?').run(auth.tokenHash);
        db.prepare("INSERT INTO impersonation_audit_logs (admin_user_id, target_user_id, action) VALUES (?, NULL, 'stop')").run(auth.realUser.id);
      });
      return sendJson(200, {
        impersonating: false,
        allowImpersonateWrite: false,
        realUser: auth.realUser,
        effectiveUser: auth.realUser,
        unreadMandatory: getUnreadMandatoryForUser(db, auth.realUser),
        nextChecklistItem: getNextChecklistForUser(db, auth.realUser)
      });
    }
    const targetRow = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
    if (!targetRow) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'Không tìm thấy tài khoản cần xem thử.');
    }
    if (!targetRow.active) {
      throw new HttpError(400, 'TARGET_INACTIVE', 'Không thể xem thử tài khoản đang bị khóa.');
    }
    if (targetRow.role_key === 'admin') {
      throw new HttpError(400, 'CANNOT_IMPERSONATE_ADMIN', 'Không thể xem thử tài khoản Điều phối tổng.');
    }
    const allowWrite = body.allowWrite ? 1 : 0;
    withTransaction(db, () => {
      db.prepare('UPDATE sessions SET impersonated_user_id = ?, allow_impersonate_write = ? WHERE token_hash = ?').run(targetRow.id, allowWrite, auth.tokenHash);
      db.prepare("INSERT INTO impersonation_audit_logs (admin_user_id, target_user_id, action) VALUES (?, ?, 'start')").run(auth.realUser.id, targetRow.id);
    });
    const eff = sanitizeUser(targetRow);
    return sendJson(200, {
      impersonating: true,
      allowImpersonateWrite: Boolean(allowWrite),
      realUser: auth.realUser,
      effectiveUser: eff,
      unreadMandatory: getUnreadMandatoryForUser(db, eff),
      nextChecklistItem: getNextChecklistForUser(db, eff)
    });
  }

  /* ---------- OVERVIEW (OPERATIONAL ACTION INBOX + 7x4 ROOM MATRIX) ---------- */
  if (pathname === '/api/overview' && method === 'GET') {
    requireAuth();
    const eventConfig = getEventConfig(db);
    const teamsTotal = db.prepare('SELECT COUNT(*) AS c FROM teams').get().c;
    const conflictTeams = db.prepare("SELECT COUNT(*) AS c FROM teams WHERE status = 'Cần xử lý'").get().c;
    const roomsTotal = db.prepare('SELECT COUNT(*) AS c FROM rooms').get().c;
    const usersTotal = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
    const activatedUsers = db.prepare('SELECT COUNT(*) AS c FROM users WHERE last_login_at IS NOT NULL').get().c;
    const staffTotal = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role_key IN ('admin','room-lead','judge')").get().c;
    const faqsTotal = db.prepare('SELECT COUNT(*) AS c FROM faqs').get().c;
    const messagesTotal = db.prepare('SELECT COUNT(*) AS c FROM messages').get().c;
    const openQuestions = db.prepare("SELECT COUNT(*) AS c FROM messages WHERE channel = 'student-coach' AND status != 'Đã giải đáp'").get().c;
    const surveysTotal = db.prepare('SELECT COUNT(*) AS c FROM surveys').get().c;
    const baseSurveyResp = db.prepare('SELECT COALESCE(SUM(base_responses),0) AS s FROM surveys').get().s;
    const liveSurveyResp = db.prepare('SELECT COUNT(*) AS c FROM survey_responses').get().c;
    const basePcVotes = db.prepare('SELECT COALESCE(SUM(base_votes),0) AS s FROM peoples_choice_candidates').get().s;
    const livePcVotes = db.prepare('SELECT COUNT(*) AS c FROM peoples_choice_votes').get().c;
    const quickPollsCount = db.prepare('SELECT COUNT(*) AS c FROM quick_polls').get().c;

    const latestMa = db.prepare('SELECT * FROM mandatory_announcements ORDER BY created_at DESC, id DESC LIMIT 1').get();
    let maRead = 0;
    let maTotal = 0;
    if (latestMa) {
      const roles = JSON.parse(latestMa.target_roles_json);
      const targetUsers = db.prepare(
        `SELECT id FROM users WHERE active = 1 AND role_key IN (${roles.map(() => '?').join(',')})`
      ).all(...roles);
      maTotal = targetUsers.length;
      const ackSet = new Set(
        db.prepare('SELECT user_id FROM announcement_acks WHERE announcement_id = ? AND acknowledged_at IS NOT NULL')
          .all(latestMa.id)
          .map(r => r.user_id)
      );
      maRead = targetUsers.filter(u => ackSet.has(u.id)).length;
    }

    // Build 7 Rooms x 4 Milestones matrix + detect overloaded rooms
    const allRooms = db.prepare('SELECT * FROM rooms').all().sort(sortRoomsByCohort);
    const allTeams = db.prepare('SELECT id, room_code, status, checked_in FROM teams').all();
    const allMs = db.prepare('SELECT team_id, code, status FROM team_milestones').all();
    const msByTeam = new Map();
    for (const m of allMs) {
      if (!msByTeam.has(m.team_id)) msByTeam.set(m.team_id, {});
      msByTeam.get(m.team_id)[m.code] = m.status;
    }
    const lockMap = new Map(db.prepare('SELECT room_code, locked FROM finals_room_locks').all().map(r => [r.room_code, Boolean(r.locked)]));

    const overloadedRooms = [];
    const roomMatrix = allRooms.map(r => {
      const rTeams = allTeams.filter(t => t.room_code === r.code);
      const cap = computeRoomCapacity(r, rTeams.length);
      if (cap.isOverloaded) overloadedRooms.push({ code: r.code, excess: rTeams.length - cap.maxTeamsSafe, assigned: rTeams.length, max: cap.maxTeamsSafe });
      const checkedIn = rTeams.filter(t => t.checked_in).length;
      const conflicts = rTeams.filter(t => t.status === 'Cần xử lý').length;
      const mCounts = { M1: 0, M2: 0, M3: 0, M4: 0, M1to3: 0 };
      for (const t of rTeams) {
        const tm = msByTeam.get(t.id);
        if (tm) {
          const ok1 = Boolean(tm.M1 && !tm.M1.includes('Chưa') && !tm.M1.includes('Chờ'));
          const ok2 = Boolean(tm.M2 && !tm.M2.includes('Chưa') && !tm.M2.includes('Chờ'));
          const ok3 = Boolean(tm.M3 && !tm.M3.includes('Chưa') && !tm.M3.includes('Chờ'));
          const ok4 = Boolean(tm.M4 && !tm.M4.includes('Chưa') && !tm.M4.includes('Chờ'));
          if (ok1) mCounts.M1++;
          if (ok2) mCounts.M2++;
          if (ok3) mCounts.M3++;
          if (ok4) mCounts.M4++;
          if (ok1 && ok2 && ok3) mCounts.M1to3++;
        } else {
          // Baseline K5 teams completed M1-M3
          mCounts.M1++; mCounts.M2++; mCounts.M3++; mCounts.M1to3++;
        }
      }
      return {
        code: r.code,
        cohort: r.cohort,
        leadCoach: r.lead_coach_name,
        teams: rTeams.length,
        maxSafe: cap.maxTeamsSafe,
        isOverloaded: cap.isOverloaded,
        checkedIn,
        conflicts,
        mCounts,
        finalsLocked: lockMap.get(r.code) || false
      };
    });

    // Prioritized Action Inbox ("Cần xử lý ngay")
    const actionItems = [];
    if (conflictTeams > 0) {
      actionItems.push({
        id: 'act-conflicts',
        severity: 'danger',
        title: `${conflictTeams} đội có xung đột đăng ký cần gỡ`,
        detail: 'Trùng Mã học viên, thiếu chữ số 0 hoặc yêu cầu đổi Nhóm trưởng.',
        targetPage: 'admin-teams',
        ctaLabel: 'Gỡ xung đột'
      });
    }
    for (const ov of overloadedRooms) {
      actionItems.push({
        id: 'act-room-' + ov.code,
        severity: 'danger',
        title: `Phòng ${ov.code} vượt ${ov.excess} đội so với sức chứa an toàn`,
        detail: `Đang xếp ${ov.assigned}/${ov.max} đội an toàn — cần cân bằng sang phòng trống.`,
        targetPage: 'admin-rooms',
        ctaLabel: 'Cân bằng phòng',
        extra: { roomCode: ov.code }
      });
    }
    if (latestMa && maTotal - maRead > 0) {
      actionItems.push({
        id: 'act-unread',
        severity: 'warn',
        title: `${maTotal - maRead} người chưa xác nhận đọc "${latestMa.title.slice(0, 42)}..."`,
        detail: `Tỷ lệ đọc hiện tại ${maRead}/${maTotal}. Nhắc đích danh để tránh sót lịch.`,
        targetPage: 'comm-hub',
        ctaLabel: 'Nhắc ngay'
      });
    }
    if (openQuestions > 0) {
      actionItems.push({
        id: 'act-qa',
        severity: 'warn',
        title: `${openQuestions} câu hỏi từ Học viên đang chờ tiếp nhận`,
        detail: 'Phản hồi sớm giúp giảm lặp câu hỏi trong phòng thi.',
        targetPage: 'comm-hub',
        ctaLabel: 'Trả lời'
      });
    }
    const unlockedAudits = allRooms.map(r => r.code).filter(rc => !lockMap.get(rc));
    if (unlockedAudits.length) {
      actionItems.push({
        id: 'act-finals',
        severity: 'neutral',
        title: `${unlockedAudits.length}/7 phòng chưa chốt khóa kết quả Vòng 2 (${unlockedAudits.slice(0, 3).join(', ')}${unlockedAudits.length > 3 ? '...' : ''})`,
        detail: 'Kiểm toán phiếu chấm 60/40 và khóa sổ trước khi mở màn hình vinh danh.',
        targetPage: 'admin-finals',
        ctaLabel: 'Kiểm toán'
      });
    }

    // Recent Activity Feed (R2-TQ-03: exclude auto-init boilerplate!)
    const recentMsgs = db.prepare('SELECT sender_name, tag, created_label FROM messages ORDER BY created_at DESC, id DESC LIMIT 4').all();
    const recentRevs = db.prepare(
      `SELECT r.actor_name, r.note, r.created_at, m.code, t.name AS team_name
       FROM milestone_revisions r
       JOIN team_milestones m ON m.id = r.milestone_id
       JOIN teams t ON t.id = m.team_id
       WHERE r.created_at != 'Khởi tạo tự động' AND r.actor_name != 'Hệ thống HackOS'
       ORDER BY r.id DESC LIMIT 4`
    ).all();
    const recentActivity = [
      ...recentRevs.map(r => ({ time: r.created_at, text: `${r.team_name} cập nhật Mốc ${r.code.slice(1)}: ${r.note}`, kind: 'milestone' })),
      ...recentMsgs.map(m => ({ time: m.created_label, text: `${m.sender_name} đăng mục "${m.tag}"`, kind: 'message' }))
    ].slice(0, 6);

    const pillars = db.prepare('SELECT score FROM quality_pillars').all();
    const qualityScore = computeOverallQualityScore(pillars);
    const improvementsTotal = db.prepare('SELECT COUNT(*) AS c FROM improvement_actions').get().c;
    const improvementsDone = db.prepare("SELECT COUNT(*) AS c FROM improvement_actions WHERE status != 'Chờ duyệt'").get().c;

    return sendJson(200, {
      eventConfig,
      teamsTotal,
      conflictTeams,
      roomsTotal,
      usersTotal,
      activatedUsers,
      staffTotal,
      faqsTotal,
      messagesTotal,
      openQuestions,
      surveysTotal,
      surveyResponsesTotal: baseSurveyResp + liveSurveyResp,
      peoplesChoiceVotesTotal: basePcVotes + livePcVotes,
      quickPollsCount,
      latestAnnouncement: latestMa ? { id: latestMa.id, title: latestMa.title, read: maRead, total: maTotal } : null,
      qualityScore,
      improvementsTotal,
      improvementsDone,
      actionItems,
      roomMatrix,
      recentActivity
    });
  }

  /* ---------- ACCOUNTS (P0-1 STRICT CREDENTIAL MASKING) ---------- */
  if (pathname === '/api/accounts' && method === 'GET') {
    requireAuth();
    // Only real admin (including when opening View-As picker while impersonating) can list accounts
    if (auth.realUser.roleKey !== 'admin' && auth.effectiveUser.roleKey !== 'admin') {
      throw new HttpError(403, 'ADMIN_ONLY', 'Chỉ Điều phối tổng mới có quyền xem danh sách tài khoản hệ thống.');
    }
    const showHints = auth.effectiveUser.roleKey === 'admin' && !auth.impersonating;
    const q = String(query.get('q') || '').trim().toLowerCase();
    const sort = String(query.get('sort') || 'name_asc');
    let rows = db.prepare('SELECT * FROM users').all();
    if (q) {
      rows = rows.filter(a =>
        `${a.name} ${a.login_id} ${a.role_label} ${a.scope_text} ${a.room_code}`.toLowerCase().includes(q)
      );
    }
    rows.sort((a, b) => {
      if (sort === 'role') return a.role_label.localeCompare(b.role_label, 'vi');
      if (sort === 'active') return b.active - a.active;
      return a.name.localeCompare(b.name, 'vi');
    });
    return sendJson(200, {
      accounts: rows.map(a => ({
        ...sanitizeUser(a),
        // TK-01 P0: Never dump plaintext temporary passwords in the listing payload
        tempPass: 'Đã bảo mật',
        hasTempPass: Boolean(showHints && a.role_key !== 'admin' && a.temp_password_hint)
      }))
    });
  }

  const accRevealMatch = pathname.match(/^\/api\/accounts\/([^/]+)\/reveal-password$/);
  if (accRevealMatch && method === 'POST') {
    requireRole(['admin']);
    const targetId = decodeURIComponent(accRevealMatch[1]);
    const row = db.prepare('SELECT id, role_key, temp_password_hint FROM users WHERE id = ?').get(targetId);
    if (!row) throw new HttpError(404, 'USER_NOT_FOUND', 'Không tìm thấy tài khoản.');
    if (row.role_key === 'admin' || !row.temp_password_hint) {
      throw new HttpError(400, 'NO_TEMP_PASSWORD', 'Tài khoản này không có mật khẩu tạm để hiển thị.');
    }
    db.prepare("INSERT INTO impersonation_audit_logs (admin_user_id, target_user_id, action) VALUES (?, ?, 'reveal_password')").run(auth.realUser.id, row.id);
    return sendJson(200, { id: row.id, password: row.temp_password_hint });
  }

  const accResetMatch = pathname.match(/^\/api\/accounts\/([^/]+)\/reset-password$/);
  if (accResetMatch && method === 'POST') {
    requireRole(['admin']);
    const targetId = decodeURIComponent(accResetMatch[1]);
    const row = db.prepare('SELECT id, role_key FROM users WHERE id = ?').get(targetId);
    if (!row) throw new HttpError(404, 'USER_NOT_FOUND', 'Không tìm thấy tài khoản.');
    if (row.role_key === 'admin') {
      throw new HttpError(400, 'CANNOT_RESET_ADMIN', 'Không thể đặt lại mật khẩu tạm cho tài khoản Điều phối tổng tại đây.');
    }
    const newPass = 'HK5-' + crypto.randomInt(1000, 10000);
    withTransaction(db, () => {
      db.prepare('UPDATE users SET password_hash = ?, temp_password_hint = ?, must_change_password = 1 WHERE id = ?').run(hashPassword(newPass), newPass, targetId);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(targetId);
      db.prepare("INSERT INTO impersonation_audit_logs (admin_user_id, target_user_id, action) VALUES (?, ?, 'reset_password')").run(auth.realUser.id, targetId);
    });
    return sendJson(200, { id: targetId, newPassword: newPass });
  }

  if (pathname === '/api/accounts/bulk' && method === 'POST') {
    requireRole(['admin']);
    const body = await readBody();
    const ids = Array.isArray(body.ids) ? body.ids.map(String).filter(id => id !== auth.realUser.id) : [];
    const action = String(body.action || '');
    if (!ids.length || !['lock', 'unlock'].includes(action)) {
      throw new HttpError(400, 'INVALID_BULK', 'Vui lòng chọn ít nhất 1 tài khoản và thao tác hợp lệ.');
    }
    const nextActive = action === 'unlock' ? 1 : 0;
    withTransaction(db, () => {
      for (const id of ids) {
        db.prepare('UPDATE users SET active = ? WHERE id = ?').run(nextActive, id);
        if (!nextActive) {
          db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
        }
      }
    });
    return sendJson(200, { ok: true, affected: ids.length, action });
  }

  const accEditMatch = pathname.match(/^\/api\/accounts\/([^/]+)$/);
  if (accEditMatch && method === 'PATCH') {
    requireRole(['admin']);
    const targetId = decodeURIComponent(accEditMatch[1]);
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
    if (!row) throw new HttpError(404, 'USER_NOT_FOUND', 'Không tìm thấy tài khoản.');
    const body = await readBody();
    const name = body.name ? String(body.name).trim() : row.name;
    const roleKey = (body.roleKey && ROLE_LABELS[body.roleKey]) ? body.roleKey : row.role_key;
    const roomCode = body.roomCode !== undefined ? String(body.roomCode).trim() : row.room_code;
    const zoneLabel = body.zoneLabel !== undefined ? String(body.zoneLabel).trim() : row.zone_label;
    const scopeText = body.scope !== undefined ? String(body.scope).trim() : row.scope_text;
    const groupLabel = roleKey === 'judge'
      ? 'Giảng viên chấm thi'
      : (roleKey === 'leader' || roleKey === 'member')
        ? 'Tài khoản Đội & Thành viên'
        : 'Ban Điều phối & Key Coach';
    db.prepare(
      'UPDATE users SET name = ?, role_key = ?, role_label = ?, group_label = ?, room_code = ?, zone_label = ?, scope_text = ? WHERE id = ?'
    ).run(name, roleKey, ROLE_LABELS[roleKey], groupLabel, roomCode, zoneLabel, scopeText, targetId);
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
    return sendJson(200, { account: sanitizeUser(updated) });
  }

  if (pathname === '/api/accounts' && method === 'POST') {
    requireRole(['admin']);
    const body = await readBody();
    const name = String(body.name || '').trim();
    const loginId = String(body.loginId || '').trim();
    const roleKey = String(body.roleKey || 'room-lead');
    const roomCode = String(body.roomCode || 'Phòng H209').trim();
    const scopeText = String(body.scope || roomCode).trim();
    if (!name || !loginId || !ROLE_LABELS[roleKey]) {
      throw new HttpError(400, 'INVALID_ACCOUNT', 'Vui lòng nhập đầy đủ Họ tên, Tên đăng nhập và Vai trò hợp lệ.');
    }
    const exists = db.prepare('SELECT id FROM users WHERE login_id = ? COLLATE NOCASE').get(loginId);
    if (exists) {
      throw new HttpError(409, 'DUPLICATE_LOGIN_ID', `Tên đăng nhập "${loginId}" đã tồn tại trong hệ thống.`);
    }
    const tempPass = 'HK5-' + crypto.randomInt(1000, 10000);
    const id = 'U' + crypto.randomBytes(4).toString('hex').toUpperCase();
    const groupLabel = roleKey === 'judge'
      ? 'Giảng viên chấm thi'
      : (roleKey === 'leader' || roleKey === 'member')
        ? 'Tài khoản Đội & Thành viên'
        : 'Ban Điều phối & Key Coach';
    const storedHint = roleKey === 'admin' ? '' : tempPass;
    db.prepare(
      `INSERT INTO users (id, name, login_id, password_hash, temp_password_hint, role_key, role_label, group_label, room_code, scope_text, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    ).run(id, name, loginId, hashPassword(tempPass), storedHint, roleKey, ROLE_LABELS[roleKey], groupLabel, roomCode, scopeText);
    const created = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    return sendJson(201, { account: { ...sanitizeUser(created), tempPass } });
  }

  const accToggleMatch = pathname.match(/^\/api\/accounts\/([^/]+)\/toggle$/);
  if (accToggleMatch && method === 'PATCH') {
    requireRole(['admin']);
    const targetId = decodeURIComponent(accToggleMatch[1]);
    if (targetId === auth.realUser.id) {
      throw new HttpError(400, 'CANNOT_LOCK_SELF', 'Không thể tự khóa tài khoản Điều phối tổng đang đăng nhập.');
    }
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
    if (!row) throw new HttpError(404, 'USER_NOT_FOUND', 'Không tìm thấy tài khoản.');
    const nextActive = row.active ? 0 : 1;
    withTransaction(db, () => {
      db.prepare('UPDATE users SET active = ? WHERE id = ?').run(nextActive, targetId);
      if (!nextActive) {
        db.prepare('DELETE FROM sessions WHERE user_id = ?').run(targetId);
        db.prepare('UPDATE sessions SET impersonated_user_id = NULL WHERE impersonated_user_id = ?').run(targetId);
      }
    });
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
    return sendJson(200, { account: { ...sanitizeUser(updated), tempPass: updated.role_key === 'admin' ? 'Đã bảo mật' : (updated.temp_password_hint || 'Đã bảo mật') } });
  }

  /* ---------- ROOMS & FLOOR PLAN (COHORT ORDER + RICH CHIPS + MOVE + REBALANCE) ---------- */
  if (pathname === '/api/rooms' && method === 'GET') {
    requireAuth();
    const rooms = db.prepare('SELECT * FROM rooms').all().sort(sortRoomsByCohort);
    const zonesAll = db.prepare('SELECT * FROM room_zones ORDER BY room_code ASC, zone_index ASC').all();
    const teamsAll = db.prepare(
      'SELECT id, name, room_code, zone_name, slot_label, track, leader_name, leader_student_id, status, severity, checked_in, coach_note, calling_coach, product_tagline FROM teams ORDER BY zone_name ASC, slot_label ASC, name ASC'
    ).all();

    const result = rooms.map(r => {
      const rTeams = teamsAll.filter(t => t.room_code === r.code);
      const rZones = zonesAll.filter(z => z.room_code === r.code);
      const cap = computeRoomCapacity(r, rTeams.length);
      const buckets = Array.from({ length: r.zone_count }, () => []);
      for (const t of rTeams) {
        const m = t.zone_name.match(/(\d+)/);
        const zIdx = m ? Math.min(r.zone_count - 1, Math.max(0, Number(m[1]) - 1)) : 0;
        buckets[zIdx].push({
          id: t.id,
          name: t.name,
          status: t.status,
          severity: t.severity,
          track: t.track,
          leaderName: t.leader_name || 'Chưa cập nhật tên',
          leaderStudentId: t.leader_student_id,
          checkedIn: Boolean(t.checked_in),
          coachNote: t.coach_note || '',
          callingCoach: Boolean(t.calling_coach),
          productTagline: t.product_tagline || ''
        });
      }
      // Count coach workload across zones in this room
      const coachLoad = new Map();
      buckets.forEach((teamObjs, i) => {
        const cName = rZones[i] ? rZones[i].coach_name : 'Chưa phân công';
        coachLoad.set(cName, (coachLoad.get(cName) || 0) + teamObjs.length);
      });
      const zonesBuilt = buckets.map((teamObjs, i) => {
        const zMeta = rZones[i];
        const coach = zMeta ? zMeta.coach_name : 'Chưa phân công';
        return {
          idx: i,
          name: zMeta ? zMeta.zone_name : `Cụm ${i + 1}`,
          coach,
          coachTotalTeams: coachLoad.get(coach) || teamObjs.length,
          teams: teamObjs.map(t => t.name),
          teamDetails: teamObjs,
          studentCount: teamObjs.length * r.students_per_team
        };
      });
      let layout = null;
      if (r.layout_json) {
        try { layout = JSON.parse(r.layout_json); } catch { layout = null; }
      }
      if (!layout || !Array.isArray(layout.cells)) {
        layout = buildPresetLayout(r.shape, r.zone_count);
      }
      return {
        code: r.code,
        name: r.name,
        cohort: r.cohort,
        shape: r.shape,
        layout,
        totalSeats: r.total_seats,
        bufferSeats: r.buffer_seats,
        studentsPerTeam: r.students_per_team,
        zoneCount: r.zone_count,
        leadCoach: r.lead_coach_name,
        awards: r.awards_quota,
        assignedTeams: rTeams.length,
        checkedInCount: rTeams.filter(t => t.checked_in).length,
        ...cap,
        zones: zonesBuilt
      };
    });

    // Compute smart rebalance suggestions for any overloaded room
    const suggestions = [];
    for (const r of result) {
      if (r.isOverloaded) {
        const excess = r.assignedTeams - r.maxTeamsSafe;
        const donor = result
          .filter(cand => cand.code !== r.code && cand.maxTeamsSafe - cand.assignedTeams > 0)
          .sort((a, b) => (b.maxTeamsSafe - b.assignedTeams) - (a.maxTeamsSafe - a.assignedTeams))[0];
        if (donor) {
          const sampleTeam = r.zones.flatMap(z => z.teamDetails).at(-1);
          suggestions.push({
            fromRoom: r.code,
            toRoom: donor.code,
            freeSlots: donor.maxTeamsSafe - donor.assignedTeams,
            excess,
            sampleTeamId: sampleTeam ? sampleTeam.id : null,
            sampleTeamName: sampleTeam ? sampleTeam.name : null,
            text: `Gợi ý cân bằng: chuyển ${excess} đội (ví dụ ${sampleTeam ? sampleTeam.name : '1 đội'}) từ Phòng ${r.code} sang Phòng ${donor.code} (còn trống ${donor.maxTeamsSafe - donor.assignedTeams} suất đội).`
          });
        }
      }
    }

    return sendJson(200, { rooms: result, suggestions });
  }

  if (pathname === '/api/rooms/move-team' && method === 'POST') {
    requireRole(['admin', 'room-lead']);
    const body = await readBody();
    const teamId = String(body.teamId || '').trim();
    const targetRoomCode = normalizeRoomCode(body.targetRoomCode || '');
    const targetZoneName = String(body.targetZoneName || 'Cụm 1').trim();
    const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
    if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy đội thi cần chuyển.');
    const targetRoom = db.prepare('SELECT * FROM rooms WHERE code = ?').get(targetRoomCode || team.room_code);
    if (!targetRoom) throw new HttpError(404, 'ROOM_NOT_FOUND', 'Không tìm thấy phòng đích.');
    if (auth.effectiveUser.roleKey === 'room-lead') {
      assertRoomAccess(auth, team.room_code);
      assertRoomAccess(auth, targetRoom.code);
    }
    const baseZone = (targetZoneName.match(/Cụm\s+\d+/i) || [targetZoneName])[0];
    withTransaction(db, () => {
      db.prepare('UPDATE teams SET room_code = ?, zone_name = ?, updated_at = datetime(\'now\') WHERE id = ?')
        .run(targetRoom.code, baseZone, teamId);
      db.prepare('UPDATE users SET room_code = ?, zone_label = ?, scope_text = ? WHERE team_id = ?')
        .run('Phòng ' + targetRoom.code, baseZone, `Đội ${team.name} · Phòng ${targetRoom.code} · ${baseZone}`, teamId);
    });
    return sendJson(200, { ok: true, teamId, teamName: team.name, fromRoom: team.room_code, toRoom: targetRoom.code, toZone: baseZone });
  }

  const roomPatchMatch = pathname.match(/^\/api\/rooms\/([^/]+)$/);
  if (roomPatchMatch && method === 'PATCH') {
    requireRole(['admin', 'room-lead']);
    const code = decodeURIComponent(roomPatchMatch[1]);
    assertRoomAccess(auth, code);
    const room = db.prepare('SELECT * FROM rooms WHERE code = ?').get(code);
    if (!room) throw new HttpError(404, 'ROOM_NOT_FOUND', `Không tìm thấy phòng ${code}.`);
    const body = await readBody();
    const validShapes = ['clusters', 'auditorium', 'square2', 'ushape', 'circle', 'custom'];
    let shape = body.shape !== undefined ? String(body.shape) : room.shape;
    if (!validShapes.includes(shape)) {
      throw new HttpError(400, 'INVALID_SHAPE', 'Hình dạng phòng không hợp lệ.');
    }

    const totalSeats = body.totalSeats !== undefined ? Number(body.totalSeats) : room.total_seats;
    const bufferSeats = body.bufferSeats !== undefined ? Number(body.bufferSeats) : room.buffer_seats;
    let zoneCount = body.zoneCount !== undefined ? Number(body.zoneCount) : room.zone_count;
    const studentsPerTeam = body.studentsPerTeam !== undefined ? Number(body.studentsPerTeam) : room.students_per_team;

    if (!Number.isInteger(totalSeats) || totalSeats < 20 || totalSeats > 500) {
      throw new HttpError(400, 'INVALID_SEATS', 'Tổng số ghế phải là số nguyên từ 20 đến 500.');
    }
    if (!Number.isInteger(bufferSeats) || bufferSeats < 0 || bufferSeats > totalSeats - 4) {
      throw new HttpError(400, 'INVALID_BUFFER', `Số ghế dự phòng phải từ 0 đến ${totalSeats - 4}.`);
    }
    if (!Number.isInteger(zoneCount) || zoneCount < 1 || zoneCount > 20) {
      throw new HttpError(400, 'INVALID_ZONES', 'Số cụm thi trong phòng phải từ 1 đến 20.');
    }
    if (!Number.isInteger(studentsPerTeam) || studentsPerTeam < 1 || studentsPerTeam > 8) {
      throw new HttpError(400, 'INVALID_TEAM_SIZE', 'Số học viên mỗi đội phải từ 1 đến 8.');
    }

    let nextLayoutJson = room.layout_json || '';
    let resolvedLayout = null;
    if (body.layout !== undefined) {
      const checked = validateRoomLayout(body.layout);
      zoneCount = checked.zoneCount;
      resolvedLayout = { rows: checked.rows, cols: checked.cols, frame: checked.frame, cells: checked.cells };
      nextLayoutJson = JSON.stringify(resolvedLayout);
      if (body.shape === undefined) shape = 'custom';
    } else if (body.shape !== undefined && body.shape !== 'custom') {
      resolvedLayout = buildPresetLayout(shape, zoneCount);
      nextLayoutJson = JSON.stringify(resolvedLayout);
    } else if (body.zoneCount !== undefined && shape !== 'custom') {
      resolvedLayout = buildPresetLayout(shape, zoneCount);
      nextLayoutJson = JSON.stringify(resolvedLayout);
    }

    withTransaction(db, () => {
      db.prepare(
        `UPDATE rooms SET shape = ?, total_seats = ?, buffer_seats = ?, zone_count = ?, students_per_team = ?, layout_json = ?, updated_at = datetime('now') WHERE code = ?`
      ).run(shape, totalSeats, bufferSeats, zoneCount, studentsPerTeam, nextLayoutJson, code);

      const insZone = db.prepare(
        'INSERT OR IGNORE INTO room_zones (room_code, zone_index, zone_name, coach_name) VALUES (?, ?, ?, ?)'
      );
      for (let i = 0; i < zoneCount; i++) {
        insZone.run(code, i, `Cụm ${i + 1}`, room.lead_coach_name);
      }
    });

    const updated = db.prepare('SELECT * FROM rooms WHERE code = ?').get(code);
    const teamCount = db.prepare('SELECT COUNT(*) AS c FROM teams WHERE room_code = ?').get(code).c;
    let outLayout = resolvedLayout;
    if (!outLayout) {
      try { outLayout = updated.layout_json ? JSON.parse(updated.layout_json) : buildPresetLayout(updated.shape, updated.zone_count); } catch { outLayout = buildPresetLayout(updated.shape, updated.zone_count); }
    }
    return sendJson(200, {
      room: {
        code: updated.code,
        name: updated.name,
        shape: updated.shape,
        layout: outLayout,
        totalSeats: updated.total_seats,
        bufferSeats: updated.buffer_seats,
        zoneCount: updated.zone_count,
        studentsPerTeam: updated.students_per_team,
        assignedTeams: teamCount,
        ...computeRoomCapacity(updated, teamCount)
      }
    });
  }

  /* ---------- TEAMS & REGISTRATION (P0-1 + P0-2 HARDENED) ---------- */
  if (pathname === '/api/teams' && method === 'GET') {
    requireAuth();
    const q = String(query.get('q') || '').trim().toLowerCase();
    const sort = String(query.get('sort') || 'priority');
    let rows = db.prepare('SELECT * FROM teams').all();
    const rk = auth.effectiveUser.roleKey;
    if (!isStaffRole(rk)) {
      const myRoom = normalizeRoomCode(auth.effectiveUser.roomCode);
      rows = rows.filter(t => t.id === auth.effectiveUser.teamId || t.room_code === myRoom);
    } else if (rk === 'room-lead' || rk === 'judge') {
      const myRoom = normalizeRoomCode(auth.effectiveUser.roomCode);
      if (myRoom && myRoom !== 'Toàn sự kiện') rows = rows.filter(t => t.room_code === myRoom);
    }
    if (q) {
      rows = rows.filter(t =>
        `${t.name} ${t.code} ${t.room_code} ${t.zone_name} ${t.track} ${t.leader_name} ${t.leader_student_id} ${t.diagnostic_note}`.toLowerCase().includes(q)
      );
    }
    rows.sort((a, b) => {
      if (sort === 'priority') {
        const pa = a.status === 'Cần xử lý' ? 0 : 1;
        const pb = b.status === 'Cần xử lý' ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return a.name.localeCompare(b.name, 'vi');
      }
      if (sort === 'room') return a.room_code.localeCompare(b.room_code) || a.name.localeCompare(b.name, 'vi');
      return a.name.localeCompare(b.name, 'vi');
    });
    const msAll = db.prepare('SELECT team_id, code, status, hard_gates_json FROM team_milestones').all();
    const msMap = new Map();
    for (const m of msAll) {
      if (!msMap.has(m.team_id)) msMap.set(m.team_id, {});
      msMap.get(m.team_id)[m.code] = { status: m.status, gates: JSON.parse(m.hard_gates_json).filter(Boolean).length };
    }
    return sendJson(200, {
      total: rows.length,
      teams: rows.map(t => {
        const tm = msMap.get(t.id) || {};
        return {
          id: t.id,
          code: t.code,
          name: t.name,
          cohort: t.cohort,
          room: 'Phòng ' + t.room_code,
          roomCode: t.room_code,
          zone: t.zone_name,
          slot: t.slot_label,
          track: t.track,
          leader: t.leader_name ? `${t.leader_name} (${t.leader_student_id})` : t.leader_student_id,
          leaderName: t.leader_name || '',
          leaderStudentId: t.leader_student_id,
          productTagline: t.product_tagline || '',
          checkedIn: Boolean(t.checked_in),
          coachNote: t.coach_note || '',
          callingCoach: Boolean(t.calling_coach),
          members: [
            { role: 'Nhóm trưởng', name: t.leader_name, studentId: t.leader_student_id },
            { role: 'Thành viên 2', name: t.member2_name, studentId: t.member2_student_id },
            { role: 'Thành viên 3', name: t.member3_name, studentId: t.member3_student_id },
            { role: 'Thành viên 4', name: t.member4_name, studentId: t.member4_student_id }
          ],
          milestones: {
            M1: tm.M1 ? tm.M1.status : 'Đã nộp đúng hạn',
            M2: tm.M2 ? tm.M2.status : 'Đã khóa trường Chuẩn đạt',
            M3: tm.M3 ? tm.M3.status : 'Đã nộp đúng hạn',
            M4: tm.M4 ? tm.M4.status : 'Chờ nộp',
            gatesPassed: tm.M4 ? tm.M4.gates : 0
          },
          status: t.status,
          severity: t.severity,
          note: t.diagnostic_note
        };
      })
    });
  }

  if (pathname === '/api/teams/check-student' && method === 'GET') {
    requireAuth();
    const sid = String(query.get('studentId') || '').trim().toUpperCase();
    const excludeTeamId = String(query.get('teamId') || auth.effectiveUser.teamId || '').trim();
    if (!/^[A-Z0-9]{6,20}$/.test(sid)) {
      return sendJson(200, { valid: false, reason: 'Mã học viên cần gồm 6–20 ký tự chữ và số (ví dụ 2A202603487).' });
    }
    const staffAcc = db.prepare("SELECT name, role_label FROM users WHERE login_id = ? COLLATE NOCASE AND role_key NOT IN ('leader','member')").get(sid);
    if (staffAcc) {
      return sendJson(200, { valid: false, reason: `Mã này thuộc tài khoản ${staffAcc.role_label} (${staffAcc.name}).` });
    }
    const other = db.prepare(
      `SELECT id, name FROM teams WHERE id != ? AND (
         UPPER(leader_student_id) = ? OR UPPER(member2_student_id) = ? OR UPPER(member3_student_id) = ? OR UPPER(member4_student_id) = ?
       )`
    ).get(excludeTeamId, sid, sid, sid, sid);
    if (other) {
      return sendJson(200, { valid: false, reason: `Mã ${sid} đã đăng ký trong đội "${other.name}".` });
    }
    const existing = db.prepare('SELECT name FROM users WHERE login_id = ? COLLATE NOCASE').get(sid);
    return sendJson(200, { valid: true, matchedName: existing ? existing.name : null });
  }

  const teamOpsMatch = pathname.match(/^\/api\/teams\/([^/]+)\/ops$/);
  if (teamOpsMatch && method === 'PATCH') {
    requireAuth();
    const tid = decodeURIComponent(teamOpsMatch[1]);
    const t = db.prepare('SELECT * FROM teams WHERE id = ?').get(tid);
    if (!t) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy đội thi.');
    const body = await readBody();
    const staff = isStaffRole(auth.effectiveUser.roleKey);
    if (!staff && auth.effectiveUser.teamId !== tid) {
      throw new HttpError(403, 'FORBIDDEN_TEAM', 'Bạn chỉ có quyền thao tác với chính đội của mình.');
    }
    if (staff && auth.effectiveUser.roleKey !== 'admin') assertRoomAccess(auth, t.room_code);

    const checkedIn = (staff && body.checkedIn !== undefined) ? (body.checkedIn ? 1 : 0) : t.checked_in;
    const coachNote = (staff && body.coachNote !== undefined) ? String(body.coachNote).trim() : t.coach_note;
    const callingCoach = body.callingCoach !== undefined ? (body.callingCoach ? 1 : 0) : t.calling_coach;
    const callingReason = body.callingReason !== undefined ? String(body.callingReason).trim().slice(0, 80) : (callingCoach ? t.calling_reason : '');
    const productTagline = body.productTagline !== undefined ? String(body.productTagline).trim().slice(0, 160) : t.product_tagline;
    db.prepare('UPDATE teams SET checked_in = ?, coach_note = ?, calling_coach = ?, calling_reason = ?, product_tagline = ?, updated_at = datetime(\'now\') WHERE id = ?')
      .run(checkedIn, coachNote, callingCoach, callingReason, productTagline, tid);
    return sendJson(200, { ok: true, id: tid, checkedIn: Boolean(checkedIn), coachNote, callingCoach: Boolean(callingCoach), callingReason, productTagline });
  }

  if (pathname === '/api/teams/bulk' && method === 'POST') {
    requireRole(['admin']);
    const body = await readBody();
    const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
    const action = String(body.action || '');
    if (!ids.length) throw new HttpError(400, 'EMPTY_SELECTION', 'Vui lòng chọn ít nhất 1 đội thi.');
    if (action === 'move') {
      const targetRoom = normalizeRoomCode(body.targetRoomCode || '');
      const targetZone = String(body.targetZoneName || 'Cụm 1').trim();
      const rm = db.prepare('SELECT code FROM rooms WHERE code = ?').get(targetRoom);
      if (!rm) throw new HttpError(404, 'ROOM_NOT_FOUND', 'Không tìm thấy phòng đích.');
      withTransaction(db, () => {
        for (const tid of ids) {
          const team = db.prepare('SELECT name FROM teams WHERE id = ?').get(tid);
          if (!team) continue;
          db.prepare('UPDATE teams SET room_code = ?, zone_name = ?, updated_at = datetime(\'now\') WHERE id = ?').run(rm.code, targetZone, tid);
          db.prepare('UPDATE users SET room_code = ?, zone_label = ?, scope_text = ? WHERE team_id = ?').run('Phòng ' + rm.code, targetZone, `Đội ${team.name} · Phòng ${rm.code} · ${targetZone}`, tid);
        }
      });
      return sendJson(200, { ok: true, affected: ids.length, action: 'move', targetRoom: rm.code });
    }
    if (action === 'checkin') {
      withTransaction(db, () => {
        for (const tid of ids) db.prepare('UPDATE teams SET checked_in = 1 WHERE id = ?').run(tid);
      });
      return sendJson(200, { ok: true, affected: ids.length, action: 'checkin' });
    }
    throw new HttpError(400, 'INVALID_BULK_ACTION', 'Thao tác hàng loạt không hợp lệ.');
  }

  if (pathname === '/api/teams/my' && method === 'GET') {
    requireAuth();
    const rk = auth.effectiveUser.roleKey;
    const teamId = auth.effectiveUser.teamId || (rk === 'admin' ? 'T1' : null);
    if (!teamId) {
      throw new HttpError(404, 'NO_TEAM_ASSIGNED', 'Tài khoản này chưa thuộc đội thi nào.');
    }
    const t = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
    if (!t) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy thông tin đội thi.');

    const memberIds = [t.leader_student_id, t.member2_student_id, t.member3_student_id, t.member4_student_id].filter(Boolean);
    const accRows = memberIds.length
      ? db.prepare(`SELECT id, name, login_id, role_label, temp_password_hint, last_login_at FROM users WHERE login_id IN (${memberIds.map(() => '?').join(',')})`).all(...memberIds)
      : [];
    const accByLogin = new Map(accRows.map(a => [a.login_id.toUpperCase(), a]));
    const zoneNum = (t.zone_name.match(/(\d+)/) || [null, '1'])[1];
    const zoneRow = db.prepare('SELECT coach_name FROM room_zones WHERE room_code = ? AND zone_index = ?').get(t.room_code, Math.max(0, Number(zoneNum) - 1));
    const members = [
      { role: 'Nhóm trưởng', name: t.leader_name, studentId: t.leader_student_id },
      { role: 'Thành viên 2', name: t.member2_name, studentId: t.member2_student_id },
      { role: 'Thành viên 3', name: t.member3_name, studentId: t.member3_student_id },
      { role: 'Thành viên 4', name: t.member4_name, studentId: t.member4_student_id }
    ];
    const tokGetStmt = db.prepare('SELECT token, expires_at FROM activation_tokens WHERE user_id = ? AND used_at IS NULL ORDER BY created_at DESC LIMIT 1');
    const tokInsStmt = db.prepare('INSERT INTO activation_tokens (token, user_id, expires_at) VALUES (?, ?, ?)');
    const uAutoStmt = db.prepare(
      `INSERT OR IGNORE INTO users (id, name, login_id, password_hash, temp_password_hint, role_key, role_label, group_label, room_code, zone_label, team_id, scope_text, active, must_change_password)
       VALUES (?, ?, ?, ?, '', ?, ?, 'Tài khoản Đội & Thành viên', ?, ?, ?, ?, 1, 1)`
    );
    const generatedAccounts = members.map((m, idx) => {
      let a = accByLogin.get((m.studentId || '').toUpperCase());
      if (!a && m.studentId) {
        // R2-KH-04: Ensure every team member has a real user row + activation token!
        const newUid = 'U_' + crypto.randomBytes(4).toString('hex').toUpperCase();
        uAutoStmt.run(newUid, m.name || m.studentId, m.studentId, hashPassword(crypto.randomBytes(8).toString('hex')),
          idx === 0 ? 'leader' : 'member', idx === 0 ? 'Nhóm trưởng' : 'Thành viên đội',
          'Phòng ' + t.room_code, t.zone_name, t.id, `Đội ${t.name} · Phòng ${t.room_code} · ${t.zone_name}`);
        a = db.prepare('SELECT id, name, login_id, role_label, temp_password_hint, last_login_at FROM users WHERE login_id = ? COLLATE NOCASE').get(m.studentId);
      }
      let actTok = null;
      if (a && !a.last_login_at) {
        const existingTok = tokGetStmt.get(a.id);
        if (existingTok && new Date(existingTok.expires_at).getTime() > Date.now()) {
          actTok = existingTok.token;
        } else {
          actTok = 'act_' + crypto.randomBytes(10).toString('hex');
          tokInsStmt.run(actTok, a.id, new Date(Date.now() + 24 * 3600 * 1000).toISOString());
        }
      }
      return {
        userId: a ? a.id : null,
        role: idx === 0 ? 'Nhóm trưởng' : 'Thành viên đội',
        name: a ? a.name : m.name,
        loginId: m.studentId,
        password: 'Đã cấp riêng cho thành viên',
        activated: Boolean(a && a.last_login_at),
        lastLoginAt: a ? a.last_login_at : null,
        activationUrl: actTok ? `/?activate=${encodeURIComponent(actTok)}` : `/?login=${encodeURIComponent(m.studentId)}`,
        permission: idx === 0 ? 'Toàn quyền nộp bài & đại diện chấm điểm' : 'Đăng nhập theo dõi tiến trình & xem tài liệu'
      };
    });
    return sendJson(200, {
      team: {
        id: t.id,
        name: t.name,
        cohort: t.cohort,
        roomCode: t.room_code,
        room: 'Phòng ' + t.room_code,
        zone: t.zone_name,
        coachName: zoneRow ? zoneRow.coach_name : 'Key Coach (Lead phòng)',
        track: t.track,
        productTagline: t.product_tagline || '',
        checkedIn: Boolean(t.checked_in),
        callingCoach: Boolean(t.calling_coach),
        members,
        generatedAccounts
      }
    });
  }

  if (pathname === '/api/teams/register' && method === 'POST') {
    requireRole(['leader', 'admin']);
    const body = await readBody();
    const teamName = String(body.teamName || '').trim();
    const cohort = String(body.cohort || 'Khối L3A').trim();
    const track = String(body.track || 'Chủ đề A · Giáo dục').trim();
    if (!teamName || teamName.length < 2) {
      throw new HttpError(400, 'INVALID_TEAM_NAME', 'Vui lòng nhập Tên đội thi (tối thiểu 2 ký tự).');
    }
    const members = validateTeamMembers(body.members);

    // P0-2: Prevent cross-team IDOR for leader!
    let targetTeamId;
    if (auth.effectiveUser.roleKey === 'admin') {
      targetTeamId = body.teamId ? String(body.teamId).trim() : ('T_' + crypto.randomBytes(4).toString('hex').toUpperCase());
    } else {
      if (body.teamId && String(body.teamId).trim() !== auth.effectiveUser.teamId) {
        throw new HttpError(403, 'FORBIDDEN_TEAM', 'Nhóm trưởng chỉ được phép cập nhật thông tin cho chính đội của mình.');
      }
      targetTeamId = auth.effectiveUser.teamId || ('T_' + crypto.randomBytes(4).toString('hex').toUpperCase());
    }

    // Check cross-team conflict on student IDs AND reject hijacking staff accounts!
    const otherTeams = db.prepare('SELECT id, name, leader_student_id, member2_student_id, member3_student_id, member4_student_id FROM teams WHERE id != ?').all(targetTeamId);
    for (const ot of otherTeams) {
      const otSet = new Set([ot.leader_student_id, ot.member2_student_id, ot.member3_student_id, ot.member4_student_id].map(s => String(s || '').toUpperCase()));
      for (const m of members) {
        if (otSet.has(m.studentId)) {
          throw new HttpError(400, 'CROSS_TEAM_CONFLICT', `Mã học viên ${m.studentId} (${m.name}) đã đăng ký trong đội "${ot.name}".`);
        }
      }
    }
    for (const m of members) {
      const existingAcc = db.prepare('SELECT id, role_key, team_id FROM users WHERE login_id = ? COLLATE NOCASE').get(m.studentId);
      if (existingAcc && !['leader', 'member'].includes(existingAcc.role_key)) {
        throw new HttpError(400, 'STAFF_ID_CONFLICT', `Mã "${m.studentId}" thuộc tài khoản Nhân sự/Ban Tổ Chức, không thể thêm làm thành viên đội.`);
      }
      if (existingAcc && existingAcc.team_id && existingAcc.team_id !== targetTeamId) {
        throw new HttpError(400, 'CROSS_TEAM_CONFLICT', `Tài khoản ${m.studentId} đang thuộc một đội thi khác.`);
      }
    }

    const generatedAccounts = withTransaction(db, () => {
      const existingTeam = db.prepare('SELECT * FROM teams WHERE id = ?').get(targetTeamId);
      const roomCode = existingTeam ? existingTeam.room_code : (cohort.includes('L3B') ? 'C401' : 'H209');
      const zoneName = existingTeam ? existingTeam.zone_name : 'Cụm 4';
      const uniqueCode = `${roomCode} | ${zoneName} | ${teamName} [${targetTeamId}]`;

      if (existingTeam) {
        db.prepare(
          `UPDATE teams SET code = ?, name = ?, cohort = ?, track = ?,
           leader_name = ?, leader_student_id = ?,
           member2_name = ?, member2_student_id = ?,
           member3_name = ?, member3_student_id = ?,
           member4_name = ?, member4_student_id = ?,
           status = 'Hợp lệ', severity = 'success',
           diagnostic_note = 'Đủ 4 thành viên hợp lệ & đã đồng bộ tài khoản đăng nhập',
           updated_at = datetime('now')
           WHERE id = ?`
        ).run(
          uniqueCode, teamName, cohort, track,
          members[0].name, members[0].studentId,
          members[1].name, members[1].studentId,
          members[2].name, members[2].studentId,
          members[3].name, members[3].studentId,
          targetTeamId
        );
        db.prepare('UPDATE peoples_choice_candidates SET team_name = ?, track = ? WHERE team_id = ?').run(teamName, track, targetTeamId);
      } else {
        db.prepare(
          `INSERT INTO teams (id, code, name, cohort, room_code, zone_name, slot_label, track,
            leader_name, leader_student_id, member2_name, member2_student_id, member3_name, member3_student_id, member4_name, member4_student_id,
            status, severity, diagnostic_note)
           VALUES (?, ?, ?, ?, ?, ?, 'Vị trí mới', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Hợp lệ', 'success', 'Đủ 4 thành viên hợp lệ & đã đồng bộ tài khoản đăng nhập')`
        ).run(
          targetTeamId, uniqueCode, teamName, cohort, roomCode, zoneName, track,
          members[0].name, members[0].studentId,
          members[1].name, members[1].studentId,
          members[2].name, members[2].studentId,
          members[3].name, members[3].studentId
        );
      }

      // Detach removed teammates from this team
      const activeIds = members.map(m => m.studentId.toUpperCase());
      db.prepare(
        `UPDATE users SET team_id = NULL, role_key = 'member', role_label = 'Thành viên đội', scope_text = 'Chưa gán đội'
         WHERE team_id = ? AND UPPER(login_id) NOT IN (?, ?, ?, ?)`
      ).run(targetTeamId, ...activeIds);

      const creds = [];
      for (let i = 0; i < 4; i++) {
        const m = members[i];
        const roleKey = i === 0 ? 'leader' : 'member';
        const roleLabel = ROLE_LABELS[roleKey];
        const scopeText = `Đội ${teamName} · Phòng ${roomCode} · ${zoneName}`;
        const existingUser = db.prepare('SELECT * FROM users WHERE login_id = ? COLLATE NOCASE').get(m.studentId);
        if (existingUser) {
          db.prepare(
            'UPDATE users SET name = ?, role_key = ?, role_label = ?, room_code = ?, zone_label = ?, team_id = ?, scope_text = ? WHERE id = ?'
          ).run(m.name, roleKey, roleLabel, 'Phòng ' + roomCode, zoneName, targetTeamId, scopeText, existingUser.id);
          creds.push({
            role: roleLabel,
            name: m.name,
            loginId: m.studentId,
            password: existingUser.temp_password_hint || 'Giữ nguyên mật khẩu hiện tại',
            permission: i === 0 ? 'Toàn quyền nộp bài & đại diện chấm điểm' : 'Đăng nhập theo dõi tiến trình & xem tài liệu'
          });
        } else {
          const tempPass = 'HK5-' + crypto.randomInt(1000, 10000);
          const uid = 'U_' + m.studentId;
          db.prepare(
            `INSERT INTO users (id, name, login_id, password_hash, temp_password_hint, role_key, role_label, group_label, room_code, zone_label, team_id, scope_text, active)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'Tài khoản Đội & Thành viên', ?, ?, ?, ?, 1)`
          ).run(uid, m.name, m.studentId, hashPassword(tempPass), tempPass, roleKey, roleLabel, 'Phòng ' + roomCode, zoneName, targetTeamId, scopeText);
          creds.push({
            role: roleLabel,
            name: m.name,
            loginId: m.studentId,
            password: tempPass,
            permission: i === 0 ? 'Toàn quyền nộp bài & đại diện chấm điểm' : 'Đăng nhập theo dõi tiến trình & xem tài liệu'
          });
        }
      }
      // Guarantee M1-M4 milestone rows exist for the team!
      ensureTeamMilestones(db, targetTeamId, teamName, track);
      return creds;
    });

    return sendJson(200, { teamId: targetTeamId, teamName, generatedAccounts });
  }

  const teamResolveMatch = pathname.match(/^\/api\/teams\/([^/]+)\/resolve$/);
  if (teamResolveMatch && method === 'POST') {
    requireRole(['admin']);
    const tid = decodeURIComponent(teamResolveMatch[1]);
    const t = db.prepare('SELECT * FROM teams WHERE id = ?').get(tid);
    if (!t) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy đội thi.');
    const body = await readBody();
    const resolutionNote = String(body.note || 'Đã xử lý xong xung đột & đồng bộ tài khoản thành viên').trim();
    db.prepare(
      `UPDATE teams SET status = 'Hợp lệ', severity = 'success', diagnostic_note = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(resolutionNote, tid);
    return sendJson(200, { ok: true, id: tid, note: resolutionNote });
  }

  /* ---------- MILESTONES MATRIX, REVIEWS & MEDIA PREVIEW ---------- */
  if (pathname === '/api/milestones/matrix' && method === 'GET') {
    requireRole(['admin', 'room-lead']);
    const rk = auth.effectiveUser.roleKey;
    const roomFilter = normalizeRoomCode(query.get('room') || '');
    const statusFilter = String(query.get('status') || 'all');
    let teams = db.prepare('SELECT id, name, room_code, zone_name, track, leader_name, status FROM teams').all();
    if (rk !== 'admin') {
      const myRoom = normalizeRoomCode(auth.effectiveUser.roomCode);
      if (myRoom && myRoom !== 'Toàn sự kiện') teams = teams.filter(t => t.room_code === myRoom);
    } else if (roomFilter && roomFilter !== 'Tất cả') {
      teams = teams.filter(t => t.room_code === roomFilter);
    }
    const msRows = db.prepare('SELECT team_id, code, status, version, hard_gates_json FROM team_milestones').all();
    const revRows = db.prepare('SELECT team_id, milestone_code, status, comment, reviewer_name FROM milestone_reviews').all();
    const msByTeam = new Map();
    for (const m of msRows) {
      if (!msByTeam.has(m.team_id)) msByTeam.set(m.team_id, {});
      msByTeam.get(m.team_id)[m.code] = m;
    }
    const revByKey = new Map(revRows.map(r => [`${r.team_id}:${r.milestone_code}`, r]));

    let matrix = teams.map(t => {
      const tm = msByTeam.get(t.id) || {};
      const m4 = tm.M4;
      const gatesPassed = m4 ? JSON.parse(m4.hard_gates_json).filter(Boolean).length : 0;
      const m1St = tm.M1 ? tm.M1.status : 'Đã nộp đúng hạn';
      const m2St = tm.M2 ? tm.M2.status : 'Đã khóa trường Chuẩn đạt';
      const m3St = tm.M3 ? tm.M3.status : 'Đã nộp đúng hạn';
      const m4St = tm.M4 ? tm.M4.status : 'Chờ nộp';
      const reviewM4 = revByKey.get(`${t.id}:M4`) || revByKey.get(`${t.id}:M3`) || null;
      return {
        teamId: t.id,
        teamName: t.name,
        roomCode: t.room_code,
        zone: t.zone_name,
        track: t.track,
        M1: m1St,
        M2: m2St,
        M3: m3St,
        M4: m4St,
        gatesPassed,
        reviewStatus: reviewM4 ? reviewM4.status : 'Chờ duyệt'
      };
    });
    if (statusFilter === 'missing_m4') matrix = matrix.filter(r => r.M4 === 'Chờ nộp' || r.gatesPassed < 4);
    if (statusFilter === 'ready') matrix = matrix.filter(r => r.gatesPassed === 4);
    matrix.sort((a, b) => sortRoomsByCohort(a.roomCode, b.roomCode) || (b.gatesPassed - a.gatesPassed) || a.teamName.localeCompare(b.teamName, 'vi'));
    return sendJson(200, {
      total: matrix.length,
      readyCount: matrix.filter(r => r.gatesPassed === 4).length,
      missingM4Count: matrix.filter(r => r.M4 === 'Chờ nộp' || r.gatesPassed < 4).length,
      rows: matrix
    });
  }

  if (pathname === '/api/milestones/remind-missing' && method === 'POST') {
    requireRole(['admin', 'room-lead']);
    const body = await readBody();
    const milestoneCode = String(body.milestoneCode || 'M4');
    const roomCode = normalizeRoomCode(body.roomCode || auth.effectiveUser.roomCode || 'Toàn sự kiện');
    const msgId = 'M' + Date.now() + '_' + crypto.randomBytes(2).toString('hex');
    db.prepare(
      `INSERT INTO messages (id, channel, sender_user_id, sender_name, sender_role_text, tag, status, body, promoted_to_faq, created_label)
       VALUES (?, 'student-coach', ?, ?, ?, ?, 'Đã ghim', ?, 0, 'Vừa nhắc')`
    ).run(
      msgId, auth.effectiveUser.id, auth.effectiveUser.name, auth.effectiveUser.roleLabel,
      `Nhắc nộp ${milestoneCode}`,
      `Nhắc các đội chưa hoàn tất ${milestoneCode} (${roomCode === 'Toàn sự kiện' ? 'Toàn bộ 7 phòng' : 'Phòng ' + roomCode}) khẩn trương cập nhật liên kết công khai trước giờ khóa sổ.`
    );
    return sendJson(201, { ok: true, messageId: msgId });
  }

  const msReviewMatch = pathname.match(/^\/api\/milestones\/([^/]+)\/(M[1-4])\/review$/);
  if (msReviewMatch && method === 'POST') {
    requireRole(['admin', 'room-lead']);
    const tid = decodeURIComponent(msReviewMatch[1]);
    const code = msReviewMatch[2];
    const team = db.prepare('SELECT id, room_code FROM teams WHERE id = ?').get(tid);
    if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy đội thi.');
    if (auth.effectiveUser.roleKey !== 'admin') assertRoomAccess(auth, team.room_code);
    const body = await readBody();
    const status = ['Chờ duyệt', 'Đạt', 'Cần sửa'].includes(body.status) ? body.status : 'Đạt';
    const comment = String(body.comment || '').trim();
    db.prepare(
      `INSERT INTO milestone_reviews (team_id, milestone_code, status, comment, reviewer_name, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(team_id, milestone_code) DO UPDATE SET status = excluded.status, comment = excluded.comment, reviewer_name = excluded.reviewer_name, updated_at = datetime('now')`
    ).run(tid, code, status, comment, auth.effectiveUser.name);
    return sendJson(200, { ok: true, teamId: tid, code, status, comment, reviewer: auth.effectiveUser.name });
  }
  if (pathname === '/api/milestones' && method === 'GET') {
    requireAuth();
    const rk = auth.effectiveUser.roleKey;
    let teamId;
    if (isStaffRole(rk)) {
      const requested = query.get('teamId');
      if (requested) {
        const reqTeam = db.prepare('SELECT id, room_code FROM teams WHERE id = ?').get(requested);
        if (!reqTeam) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy đội thi.');
        if (rk === 'room-lead') assertRoomAccess(auth, reqTeam.room_code);
        teamId = reqTeam.id;
      } else {
        const myRoom = normalizeRoomCode(auth.effectiveUser.roomCode);
        const firstInRoom = (rk !== 'admin' && myRoom)
          ? db.prepare('SELECT id FROM teams WHERE room_code = ? ORDER BY id ASC LIMIT 1').get(myRoom)
          : db.prepare("SELECT id FROM teams WHERE id = 'T1'").get();
        teamId = firstInRoom ? firstInRoom.id : 'T1';
      }
    } else {
      // P1-3: Students may ONLY read their own team's milestones!
      teamId = auth.effectiveUser.teamId;
      if (!teamId) throw new HttpError(404, 'NO_TEAM_ASSIGNED', 'Tài khoản chưa thuộc đội thi nào.');
      if (query.get('teamId') && query.get('teamId') !== teamId) {
        throw new HttpError(403, 'FORBIDDEN_TEAM', 'Học viên chỉ có quyền xem Mốc kiểm tra của chính đội mình.');
      }
    }

    const team = db.prepare('SELECT id, name, room_code, zone_name, track FROM teams WHERE id = ?').get(teamId);
    if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy đội thi.');
    ensureTeamMilestones(db, team.id, team.name, team.track);

    const rows = db.prepare('SELECT * FROM team_milestones WHERE team_id = ? ORDER BY code ASC').all(team.id);
    const reviewsMap = new Map(
      db.prepare('SELECT * FROM milestone_reviews WHERE team_id = ?').all(team.id).map(r => [r.milestone_code, r])
    );
    const gateLogs = db.prepare('SELECT * FROM hard_gate_logs WHERE team_id = ? ORDER BY id DESC LIMIT 20').all(team.id);
    const latestGateLog = {};
    for (const gl of gateLogs) {
      if (!latestGateLog[gl.gate_index]) {
        latestGateLog[gl.gate_index] = { actor: gl.actor_name, reason: gl.reason, time: gl.created_at, checked: Boolean(gl.checked) };
      }
    }
    const milestones = {};
    for (const m of rows) {
      const revs = db.prepare('SELECT * FROM milestone_revisions WHERE milestone_id = ? ORDER BY version DESC, id DESC').all(m.id);
      const data = JSON.parse(m.data_json);
      const lockedFields = JSON.parse(m.locked_fields_json);
      const hardGates = JSON.parse(m.hard_gates_json);
      const rev = reviewsMap.get(m.code);
      milestones[m.code] = {
        id: m.id,
        code: 'Mốc ' + m.code.slice(1),
        key: m.code,
        name: m.name,
        deadline: m.deadline,
        points: m.points,
        status: m.status,
        version: m.version,
        lockedFields,
        data,
        hardGates,
        hardGateLogs: m.code === 'M4' ? latestGateLog : undefined,
        review: rev ? { status: rev.status, comment: rev.comment, reviewer: rev.reviewer_name, updatedAt: rev.updated_at } : null,
        mediaPreviews: m.code === 'M4'
          ? { slide: parseMediaPreview(data.slideUrl), video: parseMediaPreview(data.backupVideoUrl) }
          : m.code === 'M3'
            ? { video30s: parseMediaPreview(data.video30sUrl) }
            : null,
        history: revs.map(r => ({
          ver: r.version,
          time: r.created_at,
          actor: r.actor_name,
          note: r.note,
          late: Boolean(r.is_late),
          snapshot: JSON.parse(r.snapshot_json || '{}')
        }))
      };
    }
    return sendJson(200, { team, milestones });
  }

  const msPutMatch = pathname.match(/^\/api\/milestones\/(M[1-4])$/);
  if (msPutMatch && method === 'PUT') {
    requireRole(['leader', 'admin']);
    const code = msPutMatch[1];
    const body = await readBody();
    const teamId = (auth.effectiveUser.roleKey === 'admin' && body.teamId) ? String(body.teamId) : auth.effectiveUser.teamId;
    if (!teamId) throw new HttpError(404, 'NO_TEAM_ASSIGNED', 'Không xác định được đội thi cần cập nhật.');
    const team = db.prepare('SELECT id, name, track FROM teams WHERE id = ?').get(teamId);
    if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy đội thi.');
    ensureTeamMilestones(db, team.id, team.name, team.track);

    const ms = db.prepare('SELECT * FROM team_milestones WHERE team_id = ? AND code = ?').get(teamId, code);
    if (!ms) throw new HttpError(404, 'MILESTONE_NOT_FOUND', 'Không tìm thấy mốc kiểm tra.');

    const currentData = JSON.parse(ms.data_json);
    const lockedFields = JSON.parse(ms.locked_fields_json);
    const allowedKeys = MILESTONE_ALLOWED_KEYS[code] || [];
    const incoming = (body.data && typeof body.data === 'object') ? body.data : {};

    // HARD INVARIANT M2-LOCK-01: Cannot mutate locked fields!
    for (const lf of lockedFields) {
      if (Object.prototype.hasOwnProperty.call(incoming, lf)) {
        if (String(incoming[lf]).trim() !== String(currentData[lf]).trim()) {
          throw new HttpError(409, 'LOCKED_FIELD', `Trường "${lf}" đã bị khóa cứng sau thời hạn Mốc 2 để bảo vệ công bằng đánh giá.`);
        }
      }
    }

    // P1-3: Whitelist keys & validate URL schemes!
    const nextData = { ...currentData };
    for (const k of allowedKeys) {
      if (lockedFields.includes(k)) continue;
      if (Object.prototype.hasOwnProperty.call(incoming, k)) {
        const val = String(incoming[k] ?? '').trim();
        nextData[k] = MILESTONE_URL_KEYS.has(k) ? validateHttpUrl(val, `Đường dẫn (${k})`) : val;
      }
    }

    const nextVer = ms.version + 1;
    const isLate = (code === 'M1' || code === 'M2') ? 1 : 0;
    const nextStatus = `Đã cập nhật (Phiên bản ${nextVer})`;
    const note = String(body.note || `Cập nhật nội dung Mốc ${code.slice(1)}`).trim();
    const actorTag = auth.impersonating
      ? `${auth.effectiveUser.name} (Xem thử bởi ${auth.realUser.name})`
      : `${auth.effectiveUser.name} (${auth.effectiveUser.roleLabel})`;

    withTransaction(db, () => {
      db.prepare(
        `UPDATE team_milestones SET version = ?, status = ?, data_json = ?, updated_at = datetime('now') WHERE id = ?`
      ).run(nextVer, nextStatus, JSON.stringify(nextData), ms.id);
      db.prepare(
        `INSERT INTO milestone_revisions (milestone_id, version, actor_name, note, is_late, snapshot_json)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(ms.id, nextVer, actorTag, note, isLate, JSON.stringify(nextData));
    });

    return sendJson(200, { ok: true, code, version: nextVer, status: nextStatus, data: nextData });
  }

  if (pathname === '/api/milestones/M4/hard-gates' && method === 'PATCH') {
    requireRole(['admin', 'room-lead']);
    const body = await readBody();
    const teamId = String(body.teamId || 'T1');
    const team = db.prepare('SELECT id, name, room_code, track FROM teams WHERE id = ?').get(teamId);
    if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'Không tìm thấy đội thi cần duyệt 4 điều kiện.');
    assertRoomAccess(auth, team.room_code);
    ensureTeamMilestones(db, team.id, team.name, team.track);

    if (!Array.isArray(body.hardGates) || body.hardGates.length !== 4) {
      throw new HttpError(400, 'INVALID_HARD_GATES', 'Cần đủ 4 điều kiện bắt buộc để xét giải.');
    }
    const prevRow = db.prepare("SELECT hard_gates_json FROM team_milestones WHERE team_id = ? AND code = 'M4'").get(teamId);
    const prevGates = prevRow ? JSON.parse(prevRow.hard_gates_json) : [false, false, false, false];
    const gates = body.hardGates.map(Boolean);
    const reason = String(body.reason || '').trim();
    const nowLbl = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' · Hôm nay';
    withTransaction(db, () => {
      db.prepare(
        `UPDATE team_milestones SET hard_gates_json = ?, updated_at = datetime('now') WHERE team_id = ? AND code = 'M4'`
      ).run(JSON.stringify(gates), teamId);
      const logStmt = db.prepare('INSERT INTO hard_gate_logs (team_id, gate_index, checked, actor_name, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)');
      gates.forEach((g, idx) => {
        if (Boolean(prevGates[idx]) !== g) {
          logStmt.run(teamId, idx, g ? 1 : 0, auth.effectiveUser.name, reason || (g ? 'Xác nhận đạt điều kiện' : 'Gỡ xác nhận'), nowLbl);
        }
      });
    });
    return sendJson(200, { ok: true, teamId, hardGates: gates });
  }

  if (pathname === '/api/media/parse' && method === 'GET') {
    requireAuth();
    return sendJson(200, parseMediaPreview(query.get('url') || ''));
  }

  /* ---------- WARROOM & STAGE PROJECTION (QUEUE + TIES + JUDGES + INCIDENTS + CLEAN PUBLIC STAGE) ---------- */
  if (pathname === '/api/warroom' && method === 'GET') {
    requireAuth();
    const defaultRoom = normalizeRoomCode(auth.effectiveUser.roomCode) || 'H209';
    const roomCode = normalizeRoomCode(query.get('room') || (defaultRoom === 'Toàn sự kiện' ? 'H209' : defaultRoom));
    const room = db.prepare('SELECT code, name, lead_coach_name FROM rooms WHERE code = ?').get(roomCode);
    if (!room) throw new HttpError(404, 'ROOM_NOT_FOUND', `Không tìm thấy phòng ${roomCode}.`);
    const row = db.prepare('SELECT * FROM room_warroom_state WHERE room_code = ?').get(roomCode);

    // Top 3 room teams dynamically for Stage Projection (MC-01 P0: NEVER leak diagnostic_note!)
    const roomTeams = db.prepare(
      `SELECT id, name, zone_name, track, product_tagline, leader_name, member2_name, member3_name, member4_name FROM teams WHERE room_code = ?
       ORDER BY CASE WHEN diagnostic_note LIKE 'Giải Nhất%' THEN 1 WHEN diagnostic_note LIKE 'Giải Nhì%' THEN 2 WHEN diagnostic_note LIKE 'Giải Ba%' THEN 3 ELSE 4 END, LENGTH(id) ASC, id ASC
       LIMIT 3`
    ).all(roomCode);
    const winners = roomTeams.map((t, idx) => ({
      rank: idx + 1,
      title: (idx === 0 ? 'Giải Nhất' : idx === 1 ? 'Giải Nhì' : 'Giải Ba') + ' Phòng ' + roomCode,
      team: t.name,
      track: t.track,
      product: t.product_tagline || 'Sản phẩm ứng dụng trí tuệ nhân tạo xuất sắc của phòng thi.',
      members: [t.leader_name, t.member2_name, t.member3_name, t.member4_name].filter(n => n && !n.startsWith('Thành viên '))
    }));

    const defaultQueue = roomTeams.map((t, i) => ({
      teamId: t.id,
      teamName: t.name,
      zone: t.zone_name,
      status: i === 0 ? 'presenting' : i === 1 ? 'next' : 'queued',
      durationSec: 0
    }));
    const queue = (row && row.queue_json && row.queue_json !== '[]') ? JSON.parse(row.queue_json) : defaultQueue;
    const incidents = (row && row.incidents_json) ? JSON.parse(row.incidents_json) : [];

    // Live Judge grading progress for this room
    const roomJudges = db.prepare("SELECT id, name, login_id FROM users WHERE role_key = 'judge' AND (room_code LIKE ? OR room_code = 'Toàn sự kiện')").all('%' + roomCode + '%');
    const scoreCountStmt = db.prepare('SELECT COUNT(*) AS c FROM judge_scores WHERE judge_user_id = ? AND room_code = ?');
    const judgeProgress = roomJudges.map(j => ({
      id: j.id,
      name: j.name,
      scored: scoreCountStmt.get(j.id, roomCode).c,
      total: roomTeams.length
    }));

    // Live Cluster Ballot progress for this room
    const totalRoomTeams = db.prepare('SELECT COUNT(*) AS c FROM teams WHERE room_code = ?').get(roomCode).c;
    const submittedBallots = db.prepare(
      'SELECT COUNT(*) AS c FROM cluster_ballots cb JOIN teams t ON t.id = cb.team_id WHERE t.room_code = ?'
    ).get(roomCode).c;

    // Tied teams info (real K5 H209 Cụm 4 tie)
    const tiedTeams = roomCode === 'H209'
      ? [{ zone: 'Cụm 4', teams: ['4Changlinhngựlâm', 'Codebusters'], score: 125, impact: 'Mở suất đặc cách giúp cả 2 đội cùng lên Chung kết phòng.' }]
      : [];

    const lockRow = db.prepare('SELECT * FROM finals_room_locks WHERE room_code = ?').get(roomCode);

    const rawSec = row ? row.timer_seconds : 300;
    const isRunning = Boolean(row && row.timer_running);
    const startedAt = row ? Number(row.timer_started_at || 0) : 0;
    const liveSeconds = (isRunning && startedAt > 0)
      ? Math.max(-300, rawSec - Math.floor((Date.now() - startedAt) / 1000))
      : rawSec;

    return sendJson(200, {
      roomCode,
      roomName: room.name,
      tieMode: row ? row.tie_mode : 'wildcard',
      tieAppliedBy: row ? row.tie_applied_by : '',
      tieAppliedAt: row ? row.tie_applied_at : '',
      stageRevealed: row ? row.stage_revealed : 0,
      timerStage: row ? row.timer_stage : 2,
      timerSeconds: liveSeconds,
      timerRunning: isRunning,
      timerStartedAt: startedAt,
      queue,
      incidents,
      tiedTeams,
      judgeProgress,
      ballotProgress: { submitted: submittedBallots, total: totalRoomTeams },
      finalsLocked: Boolean(lockRow && lockRow.locked),
      finalsLockedBy: lockRow ? lockRow.locked_by : '',
      winners
    });
  }

  if (pathname === '/api/warroom' && method === 'PATCH') {
    requireRole(['admin', 'room-lead']);
    const body = await readBody();
    const defaultRoom = normalizeRoomCode(auth.effectiveUser.roomCode) || 'H209';
    const roomCode = normalizeRoomCode(body.roomCode || (defaultRoom === 'Toàn sự kiện' ? 'H209' : defaultRoom));
    assertRoomAccess(auth, roomCode);
    const room = db.prepare('SELECT code FROM rooms WHERE code = ?').get(roomCode);
    if (!room) throw new HttpError(404, 'ROOM_NOT_FOUND', `Không tìm thấy phòng ${roomCode}.`);

    const cur = db.prepare('SELECT * FROM room_warroom_state WHERE room_code = ?').get(roomCode);
    const tieMode = body.tieMode !== undefined ? String(body.tieMode) : (cur ? cur.tie_mode : 'wildcard');
    const tieAppliedBy = body.applyTie ? auth.effectiveUser.name : (cur ? cur.tie_applied_by : '');
    const tieAppliedAt = body.applyTie
      ? (new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' · Hôm nay')
      : (cur ? cur.tie_applied_at : '');
    const stageRevealed = body.stageRevealed !== undefined
      ? Math.max(0, Math.min(3, parseInt(body.stageRevealed, 10) || 0))
      : (cur ? cur.stage_revealed : 0);
    const queueJson = Array.isArray(body.queue) ? JSON.stringify(body.queue) : (cur ? cur.queue_json : '[]');
    const timerStage = body.timerStage !== undefined ? Math.max(1, Math.min(3, parseInt(body.timerStage, 10) || 2)) : (cur ? cur.timer_stage : 2);
    const timerSeconds = body.timerSeconds !== undefined ? Math.max(-600, Math.min(3600, parseInt(body.timerSeconds, 10) || 0)) : (cur ? cur.timer_seconds : 300);
    const timerRunning = body.timerRunning !== undefined ? (body.timerRunning ? 1 : 0) : (cur ? cur.timer_running : 0);
    const timerStartedAt = timerRunning ? Date.now() : 0;
    const incidentsJson = cur ? cur.incidents_json : '[]';

    db.prepare(
      `INSERT INTO room_warroom_state (room_code, tie_mode, tie_applied_by, tie_applied_at, stage_revealed, queue_json, timer_stage, timer_seconds, timer_running, timer_started_at, incidents_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(room_code) DO UPDATE SET tie_mode = excluded.tie_mode, tie_applied_by = excluded.tie_applied_by, tie_applied_at = excluded.tie_applied_at,
         stage_revealed = excluded.stage_revealed, queue_json = excluded.queue_json, timer_stage = excluded.timer_stage,
         timer_seconds = excluded.timer_seconds, timer_running = excluded.timer_running, timer_started_at = excluded.timer_started_at, updated_at = datetime('now')`
    ).run(roomCode, tieMode, tieAppliedBy, tieAppliedAt, stageRevealed, queueJson, timerStage, timerSeconds, timerRunning, timerStartedAt, incidentsJson);
    return sendJson(200, { roomCode, tieMode, tieAppliedBy, tieAppliedAt, stageRevealed, timerStage, timerSeconds, timerRunning: Boolean(timerRunning), timerStartedAt });
  }

  if (pathname === '/api/warroom/incidents' && method === 'POST') {
    requireRole(['admin', 'room-lead']);
    const body = await readBody();
    const defaultRoom = normalizeRoomCode(auth.effectiveUser.roomCode) || 'H209';
    const roomCode = normalizeRoomCode(body.roomCode || (defaultRoom === 'Toàn sự kiện' ? 'H209' : defaultRoom));
    assertRoomAccess(auth, roomCode);
    const note = String(body.note || '').trim();
    const severity = ['Thấp', 'Trung bình', 'Cao'].includes(body.severity) ? body.severity : 'Trung bình';
    if (!note) throw new HttpError(400, 'EMPTY_INCIDENT', 'Vui lòng mô tả ngắn sự cố phòng thi.');
    const cur = db.prepare('SELECT * FROM room_warroom_state WHERE room_code = ?').get(roomCode);
    const incidents = (cur && cur.incidents_json) ? JSON.parse(cur.incidents_json) : [];
    const entry = {
      id: 'INC' + Date.now(),
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      severity,
      note,
      reporter: auth.effectiveUser.name,
      status: 'Đang theo dõi'
    };
    incidents.unshift(entry);
    db.prepare(
      `INSERT INTO room_warroom_state (room_code, incidents_json, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT(room_code) DO UPDATE SET incidents_json = excluded.incidents_json, updated_at = datetime('now')`
    ).run(roomCode, JSON.stringify(incidents));
    return sendJson(201, { ok: true, incident: entry });
  }

  const incPatchMatch = pathname.match(/^\/api\/warroom\/incidents\/([^/]+)$/);
  if (incPatchMatch && method === 'PATCH') {
    requireRole(['admin', 'room-lead']);
    const incId = decodeURIComponent(incPatchMatch[1]);
    const body = await readBody();
    const defaultRoom = normalizeRoomCode(auth.effectiveUser.roomCode) || 'H209';
    const roomCode = normalizeRoomCode(body.roomCode || (defaultRoom === 'Toàn sự kiện' ? 'H209' : defaultRoom));
    assertRoomAccess(auth, roomCode);
    const cur = db.prepare('SELECT incidents_json FROM room_warroom_state WHERE room_code = ?').get(roomCode);
    const incidents = (cur && cur.incidents_json) ? JSON.parse(cur.incidents_json) : [];
    const found = incidents.find(i => i.id === incId);
    if (!found) throw new HttpError(404, 'INCIDENT_NOT_FOUND', 'Không tìm thấy sự cố.');
    found.status = body.status === 'Đang theo dõi' ? 'Đang theo dõi' : 'Đã xử lý';
    db.prepare("UPDATE room_warroom_state SET incidents_json = ?, updated_at = datetime('now') WHERE room_code = ?")
      .run(JSON.stringify(incidents), roomCode);
    return sendJson(200, { ok: true, incident: found });
  }

  /* ---------- COHORT BACKUP & NEW COHORT INITIALIZATION ---------- */
  if (pathname === '/api/exports/cohort-backup.json' && method === 'GET') {
    requireRole(['admin']);
    const cfg = getEventConfig(db);
    const payload = {
      exportedAt: new Date().toISOString(),
      eventConfig: cfg,
      rooms: db.prepare('SELECT * FROM rooms ORDER BY code ASC').all(),
      teams: db.prepare('SELECT * FROM teams ORDER BY room_code ASC, name ASC').all(),
      milestones: db.prepare('SELECT * FROM team_milestones').all(),
      finalsAuditBallots: db.prepare('SELECT * FROM finals_audit_ballots').all(),
      finalsRoomLocks: db.prepare('SELECT * FROM finals_room_locks').all(),
      surveys: db.prepare('SELECT * FROM surveys').all()
    };
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="hackos-cohort-backup.json"'
    });
    res.end(JSON.stringify(payload, null, 2));
    return true;
  }

  if (pathname === '/api/event/new-cohort' && method === 'POST') {
    requireRole(['admin']);
    const body = await readBody();
    const eventName = String(body.eventName || '').trim();
    const eventDates = String(body.eventDates || '').trim();
    if (!eventName || !eventDates) {
      throw new HttpError(400, 'INVALID_COHORT_CONFIG', 'Vui lòng nhập đầy đủ Tên khóa mới và Thời gian diễn ra.');
    }
    const demoMode = body.demoMode ? 1 : 0;
    const keepRoomLayouts = body.keepRoomLayouts !== false;
    const keepFaqs = body.keepFaqs !== false;
    const csvText = String(body.csvText || '').trim();

    // Parse optional CSV lines: teamName,cohort,track,roomCode,zoneName,leaderName,leaderStudentId[,m2Name,m2Id,m3Name,m3Id,m4Name,m4Id]
    const parsedTeams = [];
    if (csvText) {
      const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      for (let i = 0; i < lines.length; i++) {
        const cols = lines[i].split(',').map(c => c.trim());
        if (i === 0 && /team|tên đội/i.test(cols[0])) continue; // skip header row
        if (!cols[0] || !cols[5] || !cols[6]) continue;
        parsedTeams.push({
          teamName: cols[0],
          cohort: cols[1] || 'Khối L3A',
          track: cols[2] || 'Chủ đề A · Giáo dục',
          roomCode: normalizeRoomCode(cols[3] || 'H209') || 'H209',
          zoneName: cols[4] || 'Cụm 1',
          leaderName: cols[5],
          leaderStudentId: cols[6],
          m2Name: cols[7] || '', m2Id: cols[8] || '',
          m3Name: cols[9] || '', m3Id: cols[10] || '',
          m4Name: cols[11] || '', m4Id: cols[12] || ''
        });
      }
    }

    let importedTeams = 0;
    withTransaction(db, () => {
      const upsertCfg = db.prepare(
        `INSERT INTO event_config (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      );
      const cfgEntries = {
        event_name: eventName,
        event_dates: eventDates,
        current_stage: '1',
        stage_label: 'Cấp tài khoản & chuẩn bị',
        next_milestone: 'Mốc 1',
        next_deadline_label: '18:30 Ngày 1',
        demo_mode: demoMode ? '1' : '0',
        peoples_choice_blind: '1'
      };
      for (const [k, v] of Object.entries(cfgEntries)) upsertCfg.run(k, v);

      const clearTables = [
        'activation_tokens', 'user_personal_tasks', 'user_checklist_progress',
        'announcement_acks', 'survey_responses', 'contributions',
        'peoples_choice_votes', 'quick_poll_votes', 'cluster_ballots',
        'judge_scores', 'finals_audit_ballots', 'finals_audit_logs',
        'finals_room_locks', 'room_warroom_state', 'message_replies', 'messages',
        'milestone_revisions', 'team_milestones', 'teams'
      ];
      for (const tbl of clearTables) {
        db.prepare(`DELETE FROM ${tbl}`).run();
      }
      db.prepare("DELETE FROM users WHERE role_key IN ('leader', 'member')").run();
      if (!keepFaqs) {
        db.prepare('DELETE FROM faq_feedback').run();
        db.prepare('DELETE FROM faqs').run();
      }
      if (!keepRoomLayouts) {
        db.prepare("UPDATE rooms SET shape = 'clusters', layout_json = NULL").run();
      }

      const rmCodes = db.prepare('SELECT code FROM rooms').all().map(r => r.code);
      const lockStmt = db.prepare("INSERT OR IGNORE INTO finals_room_locks (room_code, locked, locked_by, locked_at) VALUES (?, 0, '', '')");
      for (const rc of rmCodes) lockStmt.run(rc);

      const tStmt = db.prepare(
        `INSERT INTO teams (id, code, name, cohort, track, room_code, zone_name, leader_name, leader_student_id,
          member2_name, member2_student_id, member3_name, member3_student_id, member4_name, member4_student_id,
          status, severity, diagnostic_note, checked_in, calling_coach, coach_note, product_tagline)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Hợp lệ', 'success', '', 0, 0, '', '')`
      );
      const uStmt = db.prepare(
        `INSERT OR IGNORE INTO users (id, name, login_id, password_hash, temp_password_hint, must_change_password, role_key, role_label, group_label, room_code, zone_label, team_id, scope_text, active)
         VALUES (?, ?, ?, ?, ?, 1, ?, ?, 'Tài khoản Đội & Thành viên', ?, ?, ?, ?, 1)`
      );
      const tokStmt = db.prepare("INSERT INTO activation_tokens (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+48 hours'))");
      const msStmt = db.prepare(
        `INSERT INTO team_milestones (id, team_id, code, name, deadline, points, status, version, locked_fields_json, data_json, hard_gates_json)
         VALUES (?, ?, ?, ?, ?, ?, 'Đang mở · Chưa nộp', 1, '[]', '{}', '[false,false,false,false]')`
      );
      const msDefs = [
        ['M1', 'Chốt ý tưởng, Chủ đề & Kho mã nguồn', '18:30 Ngày 1', 20],
        ['M2', 'Thiết kế hệ thống & Khóa chuẩn đánh giá', '21:00 Ngày 1', 20],
        ['M3', 'Bản chạy thử AI thật & Bằng chứng người dùng', '10:30 Ngày 2', 30],
        ['M4', 'Slide PDF, Video dự phòng & Kiểm thử Lượt 2', '14:30 Ngày 2', 30]
      ];

      for (const item of parsedTeams) {
        const tid = 'T_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const rc = rmCodes.includes(item.roomCode) ? item.roomCode : (rmCodes[0] || 'H209');
        tStmt.run(tid, tid, item.teamName, item.cohort, item.track, rc, item.zoneName, item.leaderName, item.leaderStudentId,
          item.m2Name, item.m2Id, item.m3Name, item.m3Id, item.m4Name, item.m4Id);

        const members = [
          { name: item.leaderName, sid: item.leaderStudentId, rk: 'leader', rl: 'Nhóm trưởng' },
          ...(item.m2Name && item.m2Id ? [{ name: item.m2Name, sid: item.m2Id, rk: 'member', rl: 'Thành viên đội' }] : []),
          ...(item.m3Name && item.m3Id ? [{ name: item.m3Name, sid: item.m3Id, rk: 'member', rl: 'Thành viên đội' }] : []),
          ...(item.m4Name && item.m4Id ? [{ name: item.m4Name, sid: item.m4Id, rk: 'member', rl: 'Thành viên đội' }] : [])
        ];
        for (const m of members) {
          const userId = 'U_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          const tempPass = 'HK-' + m.sid.slice(-4);
          uStmt.run(userId, m.name, m.sid, hashPassword(tempPass), tempPass, m.rk, m.rl, 'Phòng ' + rc, item.zoneName, tid, `Đội ${item.teamName} · Phòng ${rc}`);
          tokStmt.run('ACT_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), userId);
        }
        for (const [mCode, mName, ddl, pts] of msDefs) {
          msStmt.run(`${tid}_${mCode}`, tid, mCode, mName, ddl, pts);
        }
        importedTeams++;
      }

    });

    return sendJson(200, { ok: true, eventConfig: getEventConfig(db), importedTeams });
  }

  return false;
}
