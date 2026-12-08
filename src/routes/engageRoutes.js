import crypto from 'node:crypto';
import { isStaffRole } from '../auth/auth.js';
import { withTransaction } from '../db/database.js';
import { computeContributionTier, HttpError } from '../services/validation.js';

const VALID_CHANNELS = ['student-coach', 'coach-judge', 'peer-students', 'announcements'];

function uid(prefix) {
  return prefix + Date.now() + '_' + crypto.randomBytes(3).toString('hex');
}

export async function handleEngageRoutes(ctx) {
  const { db, pathname, query, method, auth, sendJson, readBody, requireAuth, requireRole } = ctx;

  /* ---------- COMMUNICATION CHANNELS (4 CHANNELS + THREADS + SEARCH + RBAC ISOLATION) ---------- */
  if (pathname === '/api/comms/messages' && method === 'GET') {
    requireAuth();
    const channel = String(query.get('channel') || 'student-coach');
    const statusFilter = String(query.get('status') || 'all');
    const q = String(query.get('q') || '').trim().toLowerCase();
    const staff = isStaffRole(auth.effectiveUser.roleKey);

    if (channel === 'coach-judge' && !staff) {
      throw new HttpError(403, 'INTERNAL_CHANNEL_FORBIDDEN', 'Kênh nội bộ Key Coach ↔ Giảng viên không dành cho tài khoản Học viên.');
    }
    if (!VALID_CHANNELS.includes(channel)) {
      throw new HttpError(400, 'INVALID_CHANNEL', 'Kênh liên lạc không hợp lệ.');
    }

    const counts = {};
    const openCounts = {};
    for (const ch of VALID_CHANNELS) {
      if (ch === 'coach-judge' && !staff) continue;
      counts[ch] = db.prepare('SELECT COUNT(*) AS c FROM messages WHERE channel = ?').get(ch).c;
      openCounts[ch] = db.prepare("SELECT COUNT(*) AS c FROM messages WHERE channel = ? AND status IN ('Chờ tiếp nhận','Đang hỗ trợ')").get(ch).c;
    }

    let msgs = db.prepare('SELECT * FROM messages WHERE channel = ? ORDER BY created_at DESC, id DESC').all(channel);
    if (statusFilter !== 'all') {
      msgs = msgs.filter(m => m.status === statusFilter);
    }
    if (q) {
      msgs = msgs.filter(m => `${m.sender_name} ${m.sender_role_text} ${m.tag} ${m.body}`.toLowerCase().includes(q));
    }

    const repliesStmt = db.prepare('SELECT * FROM message_replies WHERE message_id = ? ORDER BY id ASC');
    return sendJson(200, {
      channel,
      counts,
      openCounts,
      messages: msgs.map(m => ({
        id: m.id,
        channel: m.channel,
        sender: m.sender_name,
        senderRole: m.sender_role_text,
        time: m.created_label,
        tag: m.tag,
        status: m.status,
        text: m.body,
        promotedToFaq: Boolean(m.promoted_to_faq),
        replies: repliesStmt.all(m.id).map(r => ({
          id: r.id,
          sender: r.sender_name,
          time: r.created_label,
          text: r.body
        }))
      }))
    });
  }

  if (pathname === '/api/comms/messages' && method === 'POST') {
    requireAuth();
    const body = await readBody();
    const channel = String(body.channel || 'student-coach');
    const text = String(body.text || '').trim();
    const tag = String(body.tag || 'Hỏi về Mốc kiểm tra').trim();
    const staff = isStaffRole(auth.effectiveUser.roleKey);

    if (!VALID_CHANNELS.includes(channel)) {
      throw new HttpError(400, 'INVALID_CHANNEL', 'Kênh liên lạc không hợp lệ.');
    }
    if (!text) throw new HttpError(400, 'EMPTY_MESSAGE', 'Vui lòng nhập nội dung tin nhắn trước khi gửi.');
    if (channel === 'coach-judge' && !staff) {
      throw new HttpError(403, 'INTERNAL_CHANNEL_FORBIDDEN', 'Tài khoản Học viên không có quyền đăng vào kênh nội bộ Key Coach ↔ Giảng viên.');
    }
    if (channel === 'announcements' && auth.effectiveUser.roleKey !== 'admin') {
      throw new HttpError(403, 'ANNOUNCEMENTS_ADMIN_ONLY', 'Chỉ Điều phối tổng mới có quyền phát thông báo chính thức.');
    }

    const id = uid('M');
    const status = channel === 'announcements' ? 'Đã ghim' : channel === 'peer-students' ? 'Đang mở' : 'Chờ tiếp nhận';
    const senderRoleText = `${auth.effectiveUser.roleLabel} · ${auth.effectiveUser.scope}`;

    db.prepare(
      `INSERT INTO messages (id, channel, sender_user_id, sender_name, sender_role_text, tag, status, body, promoted_to_faq, created_label)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'Vừa gửi')`
    ).run(id, channel, auth.effectiveUser.id, auth.effectiveUser.name, senderRoleText, tag, status, text);

    return sendJson(201, { id, channel, status });
  }

  const msgReplyMatch = pathname.match(/^\/api\/comms\/messages\/([^/]+)\/reply$/);
  if (msgReplyMatch && method === 'POST') {
    requireAuth();
    const mid = decodeURIComponent(msgReplyMatch[1]);
    const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(mid);
    if (!msg) throw new HttpError(404, 'MESSAGE_NOT_FOUND', 'Không tìm thấy luồng tin nhắn.');
    if (msg.channel === 'coach-judge' && !isStaffRole(auth.effectiveUser.roleKey)) {
      throw new HttpError(403, 'INTERNAL_CHANNEL_FORBIDDEN', 'Kênh nội bộ chỉ dành cho nhân sự.');
    }
    const body = await readBody();
    const text = String(body.text || '').trim();
    if (!text) throw new HttpError(400, 'EMPTY_REPLY', 'Vui lòng nhập nội dung phản hồi.');
    db.prepare('INSERT INTO message_replies (message_id, sender_name, body, created_label) VALUES (?, ?, ?, ?)')
      .run(mid, `${auth.effectiveUser.name} · ${auth.effectiveUser.roleLabel}`, text, 'Vừa trả lời');
    if (isStaffRole(auth.effectiveUser.roleKey) && msg.status === 'Chờ tiếp nhận') {
      db.prepare("UPDATE messages SET status = 'Đang hỗ trợ' WHERE id = ?").run(mid);
    }
    return sendJson(201, { ok: true, id: mid });
  }

  const msgStatusMatch = pathname.match(/^\/api\/comms\/messages\/([^/]+)\/status$/);
  if (msgStatusMatch && method === 'PATCH') {
    requireRole(['admin', 'room-lead', 'judge']);
    const mid = decodeURIComponent(msgStatusMatch[1]);
    const body = await readBody();
    const st = ['Chờ tiếp nhận', 'Đang hỗ trợ', 'Đã giải đáp', 'Đang mở'].includes(body.status) ? body.status : null;
    if (!st) throw new HttpError(400, 'INVALID_STATUS', 'Trạng thái câu hỏi không hợp lệ.');
    db.prepare('UPDATE messages SET status = ? WHERE id = ?').run(st, mid);
    return sendJson(200, { ok: true, id: mid, status: st });
  }

  const msgResolveMatch = pathname.match(/^\/api\/comms\/messages\/([^/]+)\/resolve$/);
  if (msgResolveMatch && method === 'POST') {
    requireRole(['admin', 'room-lead', 'judge']);
    const mid = decodeURIComponent(msgResolveMatch[1]);
    const body = await readBody();
    const replyText = String(body.replyText || 'Đã tiếp nhận và xử lý trực tiếp trên hệ thống.').trim();
    const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(mid);
    if (!msg) throw new HttpError(404, 'MESSAGE_NOT_FOUND', 'Không tìm thấy luồng tin nhắn.');

    withTransaction(db, () => {
      db.prepare("UPDATE messages SET status = 'Đã giải đáp' WHERE id = ?").run(mid);
      db.prepare(
        `INSERT INTO message_replies (message_id, sender_name, body, created_label)
         VALUES (?, ?, ?, 'Vừa trả lời')`
      ).run(mid, `${auth.effectiveUser.name} · ${auth.effectiveUser.roleLabel}`, replyText);
    });
    return sendJson(200, { ok: true, id: mid });
  }

  const msgEscalateMatch = pathname.match(/^\/api\/comms\/messages\/([^/]+)\/escalate$/);
  if (msgEscalateMatch && method === 'POST') {
    requireRole(['admin', 'room-lead', 'judge']);
    const mid = decodeURIComponent(msgEscalateMatch[1]);
    const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(mid);
    if (!msg) throw new HttpError(404, 'MESSAGE_NOT_FOUND', 'Không tìm thấy luồng tin nhắn.');
    const newId = uid('M');
    db.prepare(
      `INSERT INTO messages (id, channel, sender_user_id, sender_name, sender_role_text, tag, status, body, promoted_to_faq, created_label)
       VALUES (?, 'coach-judge', ?, ?, 'Chuyển tiếp từ Kênh Học viên', ?, 'Chờ tiếp nhận', ?, 0, 'Vừa chuyển')`
    ).run(newId, auth.effectiveUser.id, auth.effectiveUser.name, msg.tag, `[Chuyển từ ${msg.sender_name}] ${msg.body}`);
    return sendJson(201, { ok: true, escalatedId: newId });
  }

  const msgPromoteMatch = pathname.match(/^\/api\/comms\/messages\/([^/]+)\/promote-faq$/);
  if (msgPromoteMatch && method === 'POST') {
    requireRole(['admin']);
    const mid = decodeURIComponent(msgPromoteMatch[1]);
    const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(mid);
    if (!msg) throw new HttpError(404, 'MESSAGE_NOT_FOUND', 'Không tìm thấy luồng tin nhắn.');
    if (msg.channel === 'coach-judge') {
      throw new HttpError(400, 'INTERNAL_PROMOTE_FORBIDDEN', 'Không thể chuyển trực tiếp tin nhắn từ kênh nội bộ lên FAQ công khai.');
    }
    if (msg.promoted_to_faq) {
      throw new HttpError(409, 'ALREADY_PROMOTED', 'Câu hỏi này đã được đưa vào kho Hỏi đáp Thường gặp trước đó.');
    }
    const firstReply = db.prepare('SELECT body FROM message_replies WHERE message_id = ? ORDER BY id ASC LIMIT 1').get(mid);
    const faqId = uid('F');
    const category = msg.tag.includes('Đăng ký') ? 'Đăng ký Đội & Tài khoản' : 'Quy định 4 Mốc kiểm tra';
    const answer = firstReply ? firstReply.body : 'Ban Tổ Chức đã ghi nhận câu hỏi và sẽ cập nhật hướng dẫn chi tiết tại đây.';

    withTransaction(db, () => {
      db.prepare(
        `INSERT INTO faqs (id, category, pinned, question, answer, updated_label)
         VALUES (?, ?, 0, ?, ?, 'Vừa chuyển từ Kênh Hỗ trợ')`
      ).run(faqId, category, msg.body, answer);
      db.prepare('UPDATE messages SET promoted_to_faq = 1 WHERE id = ?').run(mid);
    });
    return sendJson(201, { ok: true, faqId });
  }

  /* ---------- ANTI-MISS-INFO: MANDATORY ANNOUNCEMENTS & UNREAD RADAR ---------- */
  if (pathname === '/api/announcements/mandatory' && method === 'GET') {
    requireAuth();
    const staff = isStaffRole(auth.effectiveUser.roleKey);
    const allAnns = db.prepare('SELECT * FROM mandatory_announcements ORDER BY created_at DESC, id DESC').all();
    const allUsers = db.prepare('SELECT id, name, login_id, role_key, role_label, room_code, scope_text FROM users WHERE active = 1').all();
    const acksStmt = db.prepare('SELECT * FROM announcement_acks WHERE announcement_id = ?');

    const filtered = staff
      ? allAnns
      : allAnns.filter(a => JSON.parse(a.target_roles_json).includes(auth.effectiveUser.roleKey));

    const result = filtered.map(a => {
      const targetRoles = JSON.parse(a.target_roles_json);
      const ackRows = acksStmt.all(a.id);
      const ackByUser = new Map(ackRows.map(r => [r.user_id, r]));
      const myAckRow = ackByUser.get(auth.effectiveUser.id);
      const isMyTarget = targetRoles.includes(auth.effectiveUser.roleKey);
      const base = {
        id: a.id,
        title: a.title,
        body: a.body,
        sender: a.sender_name,
        scopeLabel: a.scope_label,
        deadlineLabel: a.deadline_label || '',
        urgency: a.urgency || 'important',
        time: a.created_label,
        targetRoles,
        isMyTarget,
        myAck: myAckRow && myAckRow.acknowledged_at ? (myAckRow.acknowledged_label || myAckRow.acknowledged_at) : null
      };
      if (staff) {
        const targets = allUsers.filter(u => targetRoles.includes(u.role_key));
        const readUsers = [];
        const unreadUsers = [];
        for (const u of targets) {
          const ar = ackByUser.get(u.id);
          if (ar && ar.acknowledged_at) {
            readUsers.push({ id: u.id, name: u.name, loginId: u.login_id, roleLabel: u.role_label, room: u.room_code, ackTime: ar.acknowledged_label || ar.acknowledged_at });
          } else {
            unreadUsers.push({
              id: u.id,
              name: u.name,
              loginId: u.login_id,
              roleKey: u.role_key,
              roleLabel: u.role_label,
              room: u.room_code,
              remindedCount: ar ? ar.reminder_count : 0,
              lastReminded: ar ? ar.last_reminded_at : null
            });
          }
        }
        base.totalTargets = targets.length;
        base.readCount = readUsers.length;
        base.unreadCount = unreadUsers.length;
        base.readPercent = targets.length ? Math.round((readUsers.length / targets.length) * 100) : 100;
        base.readUsers = readUsers.slice(0, 40);
        base.unreadUsers = unreadUsers.slice(0, 40);
        base.readTruncated = readUsers.length > 40;
        base.unreadTruncated = unreadUsers.length > 40;
      }
      return base;
    });

    return sendJson(200, { announcements: result });
  }

  if (pathname === '/api/announcements/mandatory' && method === 'POST') {
    requireRole(['admin']);
    const body = await readBody();
    const text = String(body.body || '').trim();
    const title = String(body.title || (text.length > 78 ? text.slice(0, 78) + '...' : text)).trim();
    const scopeKey = String(body.scope || 'all');
    if (!text) throw new HttpError(400, 'EMPTY_ANNOUNCEMENT', 'Vui lòng nhập nội dung thông báo.');

    const scopeMap = {
      all: { label: 'Toàn bộ sự kiện (7 phòng)', roles: ['admin', 'room-lead', 'judge', 'leader', 'member'] },
      staff: { label: 'Chỉ Key Coach & Giảng viên', roles: ['admin', 'room-lead', 'judge'] },
      students: { label: 'Chỉ Nhóm trưởng & Thành viên', roles: ['admin', 'leader', 'member'] }
    };
    const sc = scopeMap[scopeKey] || scopeMap.all;
    const deadlineLabel = String(body.deadlineLabel || '').trim();
    const urgency = ['normal', 'important', 'urgent'].includes(body.urgency) ? body.urgency : 'important';
    const id = uid('MA');
    const msgId = uid('M');

    withTransaction(db, () => {
      db.prepare(
        `INSERT INTO mandatory_announcements (id, title, body, sender_name, scope_label, target_roles_json, deadline_label, urgency, created_label)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Vừa phát hành')`
      ).run(id, title, text, `${auth.effectiveUser.name} · ${auth.effectiveUser.roleLabel}`, sc.label, JSON.stringify(sc.roles), deadlineLabel, urgency);

      db.prepare(
        `INSERT INTO announcement_acks (announcement_id, user_id, acknowledged_at, acknowledged_label, reminder_count)
         VALUES (?, ?, datetime('now'), 'Người phát hành', 0)`
      ).run(id, auth.effectiveUser.id);

      db.prepare(
        `INSERT INTO messages (id, channel, sender_user_id, sender_name, sender_role_text, tag, status, body, promoted_to_faq, created_label)
         VALUES (?, 'announcements', ?, ?, ?, 'Bắt buộc xác nhận đọc', 'Đã ghim', ?, 0, 'Vừa phát hành')`
      ).run(msgId, auth.effectiveUser.id, auth.effectiveUser.name, `${auth.effectiveUser.roleLabel} · ${auth.effectiveUser.scope}`, text);
    });

    return sendJson(201, { id, title, scopeLabel: sc.label });
  }

  const maAckMatch = pathname.match(/^\/api\/announcements\/mandatory\/([^/]+)\/ack$/);
  if (maAckMatch && method === 'POST') {
    requireAuth();
    const aid = decodeURIComponent(maAckMatch[1]);
    const ann = db.prepare('SELECT id FROM mandatory_announcements WHERE id = ?').get(aid);
    if (!ann) throw new HttpError(404, 'ANNOUNCEMENT_NOT_FOUND', 'Không tìm thấy thông báo.');
    db.prepare(
      `INSERT INTO announcement_acks (announcement_id, user_id, acknowledged_at, acknowledged_label, reminder_count)
       VALUES (?, ?, datetime('now'), 'Vừa xác nhận', 0)
       ON CONFLICT(announcement_id, user_id) DO UPDATE SET acknowledged_at = datetime('now'), acknowledged_label = 'Vừa xác nhận'`
    ).run(aid, auth.effectiveUser.id);
    return sendJson(200, { ok: true, announcementId: aid });
  }

  const maRemindMatch = pathname.match(/^\/api\/announcements\/mandatory\/([^/]+)\/remind$/);
  if (maRemindMatch && method === 'POST') {
    requireRole(['admin', 'room-lead', 'judge']);
    const aid = decodeURIComponent(maRemindMatch[1]);
    const ann = db.prepare('SELECT * FROM mandatory_announcements WHERE id = ?').get(aid);
    if (!ann) throw new HttpError(404, 'ANNOUNCEMENT_NOT_FOUND', 'Không tìm thấy thông báo.');
    const body = await readBody();

    let targetUserIds = [];
    if (body.allUnread) {
      const targetRoles = JSON.parse(ann.target_roles_json);
      const users = db.prepare(
        `SELECT id FROM users WHERE active = 1 AND role_key IN (${targetRoles.map(() => '?').join(',')})`
      ).all(...targetRoles);
      const ackSet = new Set(
        db.prepare('SELECT user_id FROM announcement_acks WHERE announcement_id = ? AND acknowledged_at IS NOT NULL')
          .all(aid)
          .map(r => r.user_id)
      );
      targetUserIds = users.filter(u => !ackSet.has(u.id)).map(u => u.id);
    } else if (body.userId) {
      const targetUser = db.prepare('SELECT id FROM users WHERE id = ?').get(String(body.userId));
      if (!targetUser) throw new HttpError(404, 'USER_NOT_FOUND', 'Không tìm thấy tài khoản cần gửi nhắc lại.');
      targetUserIds = [targetUser.id];
    }

    withTransaction(db, () => {
      const stmt = db.prepare(
        `INSERT INTO announcement_acks (announcement_id, user_id, acknowledged_at, reminder_count, last_reminded_at)
         VALUES (?, ?, NULL, 1, datetime('now'))
         ON CONFLICT(announcement_id, user_id) DO UPDATE SET reminder_count = reminder_count + 1, last_reminded_at = datetime('now')`
      );
      for (const uidVal of targetUserIds) stmt.run(aid, uidVal);
    });

    return sendJson(200, { ok: true, remindedCount: targetUserIds.length });
  }

  /* ---------- SURVEYS & CONTRIBUTION TRACKING (P1-1 HARDENED) ---------- */
  if (pathname === '/api/surveys' && method === 'GET') {
    requireAuth();
    const surveys = db.prepare('SELECT * FROM surveys ORDER BY created_at DESC, id ASC').all();
    const qStmt = db.prepare('SELECT * FROM survey_questions WHERE survey_id = ? ORDER BY sort_order ASC');
    const respStmt = db.prepare('SELECT answers_json FROM survey_responses WHERE survey_id = ?');
    const myRespMap = new Map(
      db.prepare('SELECT survey_id, answers_json FROM survey_responses WHERE user_id = ?').all(auth.effectiveUser.id)
        .map(r => [r.survey_id, JSON.parse(r.answers_json || '{}')])
    );

    const out = surveys.map(s => {
      const qs = qStmt.all(s.id);
      const liveResponses = respStmt.all(s.id).map(r => JSON.parse(r.answers_json));
      return {
        id: s.id,
        title: s.title,
        owner: s.owner_name,
        audience: s.audience,
        points: s.points,
        active: Boolean(s.active),
        isBtc: Boolean(s.is_btc),
        isCreatedByMe: s.created_by_user_id === auth.effectiveUser.id,
        description: s.description,
        responses: s.base_responses + liveResponses.length,
        submittedByMe: myRespMap.has(s.id),
        myAnswers: myRespMap.get(s.id) || null,
        questions: qs.map(q => {
          const options = JSON.parse(q.options_json);
          const baseStats = JSON.parse(q.base_stats_json);
          let stats = undefined;
          let ratingAvg = undefined;
          let textSamples = undefined;
          if ((q.q_type === 'single' || q.q_type === 'multi') && options.length) {
            stats = options.map((opt, idx) => {
              let cnt = Number(baseStats[idx] || 0);
              for (const ans of liveResponses) {
                const v = ans[q.id];
                if (Array.isArray(v) ? v.includes(opt) : v === opt) cnt += 1;
              }
              return cnt;
            });
          } else if (q.q_type === 'rating') {
            const dist = [0, 0, 0, 0, 0];
            for (const ans of liveResponses) {
              const n = Number(ans[q.id]);
              if (n >= 1 && n <= 5) dist[n - 1] += 1;
            }
            const tot = dist.reduce((a, b) => a + b, 0);
            stats = dist;
            ratingAvg = tot ? Number((dist.reduce((s2, c, i) => s2 + c * (i + 1), 0) / tot).toFixed(1)) : 0;
          } else if (q.q_type === 'text') {
            textSamples = liveResponses.map(ans => String(ans[q.id] || '').trim()).filter(Boolean).slice(-10).reverse();
          }
          return {
            id: q.id,
            text: q.text,
            type: q.q_type,
            required: Boolean(q.required),
            options: options.length ? options : undefined,
            stats,
            ratingAvg,
            textSamples
          };
        })
      };
    });
    return sendJson(200, { surveys: out });
  }

  const surveyItemMatch = pathname.match(/^\/api\/surveys\/([^/]+)$/);
  if (surveyItemMatch && method === 'PATCH') {
    requireAuth();
    const sid = decodeURIComponent(surveyItemMatch[1]);
    const s = db.prepare('SELECT * FROM surveys WHERE id = ?').get(sid);
    if (!s) throw new HttpError(404, 'SURVEY_NOT_FOUND', 'Không tìm thấy khảo sát.');
    if (auth.effectiveUser.roleKey !== 'admin' && s.created_by_user_id !== auth.effectiveUser.id) {
      throw new HttpError(403, 'FORBIDDEN', 'Chỉ người tạo hoặc Ban Tổ Chức mới có quyền đóng/mở khảo sát này.');
    }
    const body = await readBody();
    const active = body.active !== undefined ? (body.active ? 1 : 0) : s.active;
    db.prepare('UPDATE surveys SET active = ? WHERE id = ?').run(active, sid);
    return sendJson(200, { ok: true, id: sid, active: Boolean(active) });
  }
  if (surveyItemMatch && method === 'DELETE') {
    requireAuth();
    const sid = decodeURIComponent(surveyItemMatch[1]);
    const s = db.prepare('SELECT * FROM surveys WHERE id = ?').get(sid);
    if (!s) throw new HttpError(404, 'SURVEY_NOT_FOUND', 'Không tìm thấy khảo sát.');
    if (auth.effectiveUser.roleKey !== 'admin' && s.created_by_user_id !== auth.effectiveUser.id) {
      throw new HttpError(403, 'FORBIDDEN', 'Chỉ người tạo hoặc Ban Tổ Chức mới có quyền xóa khảo sát.');
    }
    db.prepare('DELETE FROM surveys WHERE id = ?').run(sid);
    return sendJson(200, { ok: true, id: sid });
  }

  if (pathname === '/api/surveys' && method === 'POST') {
    requireRole(['admin', 'room-lead', 'leader']);
    const body = await readBody();
    const title = String(body.title || '').trim();
    const description = String(body.description || '').trim();
    const audience = String(body.audience || 'Toàn bộ học viên').trim();
    const maxPts = auth.effectiveUser.roleKey === 'admin' ? 3 : 2;
    const points = Math.max(1, Math.min(maxPts, parseInt(body.points, 10) || 1));
    const questions = Array.isArray(body.questions) ? body.questions : [];
    if (!title || !questions.length) {
      throw new HttpError(400, 'INVALID_SURVEY', 'Vui lòng nhập tiêu đề khảo sát và ít nhất 1 câu hỏi.');
    }
    const id = uid('S');
    const isBtc = auth.effectiveUser.roleKey === 'admin' ? 1 : 0;
    const ownerName = isBtc
      ? `Ban Tổ Chức (${auth.effectiveUser.name})`
      : `${auth.effectiveUser.name} (${auth.effectiveUser.roleLabel})`;

    withTransaction(db, () => {
      db.prepare(
        `INSERT INTO surveys (id, title, owner_name, audience, points, active, is_btc, description, base_responses, created_by_user_id)
         VALUES (?, ?, ?, ?, ?, 1, ?, ?, 0, ?)`
      ).run(id, title, ownerName, audience, points, isBtc, description || 'Khảo sát tạo trực tiếp trên HackOS.', auth.effectiveUser.id);

      const qStmt = db.prepare(
        `INSERT INTO survey_questions (id, survey_id, sort_order, text, q_type, required, options_json, base_stats_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      questions.forEach((q, idx) => {
        const qType = ['rating', 'single', 'multi', 'text'].includes(q.type) ? q.type : 'text';
        const opts = Array.isArray(q.options)
          ? q.options.map(x => String(x).trim()).filter(Boolean)
          : String(q.optionsText || '').split(',').map(x => x.trim()).filter(Boolean);
        const finalOpts = (qType === 'single' || qType === 'multi') ? (opts.length ? opts : ['Đồng ý', 'Cần cải thiện']) : [];
        qStmt.run(
          `${id}_q${idx + 1}`,
          id,
          idx + 1,
          String(q.text || `Câu hỏi ${idx + 1}`).trim(),
          qType,
          q.required ? 1 : 0,
          JSON.stringify(finalOpts),
          JSON.stringify(finalOpts.map(() => 0))
        );
      });
    });
    return sendJson(201, { id, title, isBtc: Boolean(isBtc) });
  }

  const surveySubmitMatch = pathname.match(/^\/api\/surveys\/([^/]+)\/submit$/);
  if (surveySubmitMatch && method === 'POST') {
    requireAuth();
    const sid = decodeURIComponent(surveySubmitMatch[1]);
    const survey = db.prepare('SELECT * FROM surveys WHERE id = ?').get(sid);
    if (!survey) throw new HttpError(404, 'SURVEY_NOT_FOUND', 'Không tìm thấy khảo sát.');
    if (!survey.active) throw new HttpError(400, 'SURVEY_CLOSED', 'Khảo sát này đã đóng.');
    // Prevent self-farming points on own non-BTC survey
    if (!survey.is_btc && survey.created_by_user_id === auth.effectiveUser.id) {
      throw new HttpError(400, 'SELF_SURVEY_FORBIDDEN', 'Bạn không thể tự điền khảo sát do chính mình tạo để cộng điểm đóng góp.');
    }
    const already = db.prepare('SELECT id FROM survey_responses WHERE survey_id = ? AND user_id = ?').get(sid, auth.effectiveUser.id);
    if (already) {
      throw new HttpError(409, 'DUPLICATE_SUBMISSION', 'Bạn đã gửi phản hồi cho khảo sát này trước đó (mỗi tài khoản chỉ gửi 1 lần).');
    }
    const body = await readBody();
    const answers = body.answers && typeof body.answers === 'object' ? body.answers : {};
    const questions = db.prepare('SELECT * FROM survey_questions WHERE survey_id = ? ORDER BY sort_order ASC').all(sid);
    for (const q of questions) {
      if (q.required) {
        const val = answers[q.id];
        if (val === undefined || val === null || (Array.isArray(val) && !val.length) || (typeof val === 'string' && !val.trim())) {
          throw new HttpError(400, 'MISSING_REQUIRED_ANSWER', `Vui lòng hoàn thành câu hỏi bắt buộc: "${q.text}"`);
        }
      }
    }

    const isBtc = Boolean(survey.is_btc);
    try {
      withTransaction(db, () => {
        db.prepare('INSERT INTO survey_responses (survey_id, user_id, answers_json) VALUES (?, ?, ?)').run(sid, auth.effectiveUser.id, JSON.stringify(answers));
        const cur = db.prepare('SELECT * FROM contributions WHERE user_id = ?').get(auth.effectiveUser.id);
        const nextBtc = (cur ? cur.btc_surveys : 0) + (isBtc ? 1 : 0);
        const nextPeer = (cur ? cur.peer_surveys : 0) + (isBtc ? 0 : 1);
        const nextPts = (cur ? cur.points : 0) + survey.points;
        const tier = computeContributionTier(nextPts);
        db.prepare(
          `INSERT INTO contributions (user_id, btc_surveys, peer_surveys, points, tier, updated_at)
           VALUES (?, ?, ?, ?, ?, datetime('now'))
           ON CONFLICT(user_id) DO UPDATE SET btc_surveys = excluded.btc_surveys, peer_surveys = excluded.peer_surveys, points = excluded.points, tier = excluded.tier, updated_at = datetime('now')`
        ).run(auth.effectiveUser.id, nextBtc, nextPeer, nextPts, tier);
      });
    } catch (e) {
      if (String(e.message || '').includes('UNIQUE')) {
        throw new HttpError(409, 'DUPLICATE_SUBMISSION', 'Bạn đã gửi phản hồi cho khảo sát này trước đó.');
      }
      throw e;
    }

    return sendJson(201, { ok: true, pointsAwarded: survey.points });
  }

  if (pathname === '/api/contributions' && method === 'GET') {
    requireAuth();
    const q = String(query.get('q') || '').trim().toLowerCase();
    const sort = String(query.get('sort') || 'points_desc');
    let rows = db.prepare(
      `SELECT c.*, u.name, u.login_id, u.room_code, u.scope_text, COALESCE(t.name, u.role_label) AS team_name
       FROM contributions c
       JOIN users u ON u.id = c.user_id
       LEFT JOIN teams t ON t.id = u.team_id`
    ).all();

    if (q) {
      rows = rows.filter(r => `${r.name} ${r.login_id} ${r.team_name} ${r.room_code}`.toLowerCase().includes(q));
    }
    rows.sort((a, b) => {
      if (sort === 'name_asc') return a.name.localeCompare(b.name, 'vi');
      if (sort === 'room') return a.room_code.localeCompare(b.room_code);
      return b.points - a.points || a.name.localeCompare(b.name, 'vi');
    });

    return sendJson(200, {
      contributions: rows.map(r => ({
        userId: r.user_id,
        loginId: r.login_id,
        name: r.name,
        team: r.team_name,
        room: (r.room_code === 'Toàn sự kiện' || r.room_code.startsWith('Phòng ')) ? r.room_code : ('Phòng ' + r.room_code),
        btcSurveys: r.btc_surveys,
        peerSurveys: r.peer_surveys,
        points: r.points,
        tier: r.tier
      }))
    });
  }

  /* ---------- FAQs (TOPIC-CATEGORIZED + HELPFUL FEEDBACK + ADMIN CRUD) ---------- */
  if (pathname === '/api/faqs' && method === 'GET') {
    requireAuth();
    const cat = String(query.get('category') || 'Tất cả chủ đề');
    const q = String(query.get('q') || '').trim().toLowerCase();
    let rows = db.prepare('SELECT * FROM faqs ORDER BY pinned DESC, updated_at DESC, id ASC').all();
    const fbRows = db.prepare('SELECT faq_id, user_id, helpful FROM faq_feedback').all();
    const fbStats = new Map();
    const myFb = new Map();
    for (const fb of fbRows) {
      if (!fbStats.has(fb.faq_id)) fbStats.set(fb.faq_id, { yes: 0, no: 0 });
      if (fb.helpful) fbStats.get(fb.faq_id).yes++;
      else fbStats.get(fb.faq_id).no++;
      if (fb.user_id === auth.effectiveUser.id) myFb.set(fb.faq_id, Boolean(fb.helpful));
    }
    if (cat !== 'Tất cả chủ đề') rows = rows.filter(f => f.category === cat);
    if (q) rows = rows.filter(f => `${f.question} ${f.answer} ${f.category}`.toLowerCase().includes(q));
    return sendJson(200, {
      faqs: rows.map(f => ({
        id: f.id,
        category: f.category,
        pinned: Boolean(f.pinned),
        q: f.question,
        a: f.answer,
        views: f.views || 0,
        helpfulYes: fbStats.get(f.id)?.yes || 0,
        helpfulNo: fbStats.get(f.id)?.no || 0,
        myFeedback: myFb.has(f.id) ? myFb.get(f.id) : null,
        updatedAt: f.updated_label
      }))
    });
  }

  const faqFbMatch = pathname.match(/^\/api\/faqs\/([^/]+)\/feedback$/);
  if (faqFbMatch && method === 'POST') {
    requireAuth();
    const fid = decodeURIComponent(faqFbMatch[1]);
    const existing = db.prepare('SELECT id FROM faqs WHERE id = ?').get(fid);
    if (!existing) throw new HttpError(404, 'FAQ_NOT_FOUND', 'Không tìm thấy mục FAQ.');
    const body = await readBody();
    const helpful = body.helpful ? 1 : 0;
    db.prepare(
      `INSERT INTO faq_feedback (faq_id, user_id, helpful, created_at) VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(faq_id, user_id) DO UPDATE SET helpful = excluded.helpful, created_at = datetime('now')`
    ).run(fid, auth.effectiveUser.id, helpful);
    db.prepare('UPDATE faqs SET views = views + 1 WHERE id = ?').run(fid);
    return sendJson(200, { ok: true, id: fid, helpful: Boolean(helpful) });
  }

  if (pathname === '/api/faqs' && method === 'POST') {
    requireRole(['admin']);
    const body = await readBody();
    const category = String(body.category || 'Đăng ký Đội & Tài khoản').trim();
    const question = String(body.q || body.question || '').trim();
    const answer = String(body.a || body.answer || '').trim();
    const pinned = body.pinned ? 1 : 0;
    if (!question || !answer) throw new HttpError(400, 'INVALID_FAQ', 'Vui lòng nhập đầy đủ Câu hỏi và Câu trả lời.');
    const id = uid('F');
    db.prepare(
      `INSERT INTO faqs (id, category, pinned, question, answer, updated_label)
       VALUES (?, ?, ?, ?, ?, 'Vừa thêm · Điều phối tổng')`
    ).run(id, category, pinned, question, answer);
    return sendJson(201, { id, category, pinned: Boolean(pinned), q: question, a: answer });
  }

  const faqMatch = pathname.match(/^\/api\/faqs\/([^/]+)$/);
  if (faqMatch && method === 'PUT') {
    requireRole(['admin']);
    const fid = decodeURIComponent(faqMatch[1]);
    const existing = db.prepare('SELECT * FROM faqs WHERE id = ?').get(fid);
    if (!existing) throw new HttpError(404, 'FAQ_NOT_FOUND', 'Không tìm thấy mục FAQ.');
    const body = await readBody();
    const category = String(body.category || existing.category).trim();
    const question = String(body.q || body.question || existing.question).trim();
    const answer = String(body.a || body.answer || existing.answer).trim();
    const pinned = body.pinned !== undefined ? (body.pinned ? 1 : 0) : existing.pinned;
    db.prepare(
      `UPDATE faqs SET category = ?, pinned = ?, question = ?, answer = ?, updated_label = 'Vừa cập nhật · Điều phối tổng', updated_at = datetime('now') WHERE id = ?`
    ).run(category, pinned, question, answer, fid);
    return sendJson(200, { ok: true, id: fid });
  }

  if (faqMatch && method === 'DELETE') {
    requireRole(['admin']);
    const fid = decodeURIComponent(faqMatch[1]);
    db.prepare('DELETE FROM faqs WHERE id = ?').run(fid);
    return sendJson(200, { ok: true, id: fid });
  }

  /* ---------- ROLE-SPECIFIC TIMELINE CHECKLISTS (AUTO-CHECK + OVERDUE + ADMIN TEAM VIEW) ---------- */
  if (pathname === '/api/checklists' && method === 'GET') {
    requireAuth();
    const roleKey = auth.effectiveUser.roleKey;
    const items = db.prepare('SELECT * FROM role_checklist_items WHERE role_key = ? ORDER BY sort_order ASC').all(roleKey);
    const progRows = db.prepare('SELECT item_id, done FROM user_checklist_progress WHERE user_id = ?').all(auth.effectiveUser.id);
    const progMap = new Map(progRows.map(r => [r.item_id, Boolean(r.done)]));

    // R2-CK-02: System-derived auto-completion hints connected to real DB state!
    const conflictCount = db.prepare("SELECT COUNT(*) AS c FROM teams WHERE status = 'Cần xử lý'").get().c;
    const mySurveyCnt = db.prepare('SELECT COUNT(*) AS c FROM survey_responses WHERE user_id = ?').get(auth.effectiveUser.id).c;
    const myBallotDone = auth.effectiveUser.teamId
      ? Boolean(db.prepare('SELECT 1 FROM cluster_ballots WHERE team_id = ?').get(auth.effectiveUser.teamId))
      : false;
    const myJudgeCount = roleKey === 'judge'
      ? db.prepare('SELECT COUNT(*) AS c FROM judge_scores WHERE judge_user_id = ?').get(auth.effectiveUser.id).c
      : 0;
    const autoDoneMap = {
      mb1: Boolean(auth.effectiveUser.lastLoginAt),
      mb3: mySurveyCnt > 0,
      ld5: myBallotDone,
      jg3: myJudgeCount >= 2,
      ad2: conflictCount === 0
    };
    const stageRow = db.prepare("SELECT value FROM event_config WHERE key = 'current_stage'").get();
    const curStage = Number(stageRow ? stageRow.value : 4);

    const mapped = items.map(it => {
      const autoDone = Boolean(autoDoneMap[it.id]);
      const manual = progMap.has(it.id) ? progMap.get(it.id) : Boolean(it.default_done);
      const done = progMap.has(it.id) ? manual : (autoDone || manual);
      const dateSuffix = it.day_label === 'Thứ Sáu' ? '28/11' : '29/11';
      const overdue = !done && curStage >= 4 && it.day_label === 'Thứ Sáu';
      return {
        id: it.id,
        day: `${it.day_label} ${dateSuffix}`,
        time: it.time_label,
        title: it.title,
        desc: it.description,
        done,
        autoDone: autoDone && !progMap.has(it.id),
        overdue,
        targetPage: it.target_page,
        targetLabel: it.target_label
      };
    });
    const nextItem = mapped.find(i => !i.done) || null;
    const doneCount = mapped.filter(i => i.done).length;
    const personalTasks = db.prepare('SELECT id, title, done FROM user_personal_tasks WHERE user_id = ? ORDER BY created_at DESC').all(auth.effectiveUser.id)
      .map(t => ({ id: t.id, title: t.title, done: Boolean(t.done) }));

    // For Admin: operational team progress overview (CK-08)
    let staffProgress = null;
    if (roleKey === 'admin') {
      const staffUsers = db.prepare("SELECT id, name, role_key, role_label, room_code FROM users WHERE active = 1 AND role_key IN ('room-lead','judge')").all();
      staffProgress = staffUsers.map(su => {
        const roleItems = db.prepare('SELECT id, default_done, title FROM role_checklist_items WHERE role_key = ? ORDER BY sort_order ASC').all(su.role_key);
        const uProg = new Map(db.prepare('SELECT item_id, done FROM user_checklist_progress WHERE user_id = ?').all(su.id).map(r => [r.item_id, Boolean(r.done)]));
        let d = 0;
        let nextTitle = 'Đã hoàn thành';
        for (const ri of roleItems) {
          const isD = uProg.has(ri.id) ? uProg.get(ri.id) : Boolean(ri.default_done);
          if (isD) d++;
          else if (nextTitle === 'Đã hoàn thành') nextTitle = ri.title;
        }
        return { userId: su.id, name: su.name, roleLabel: su.role_label, room: su.room_code, done: d, total: roleItems.length, nextTitle };
      });
    }

    return sendJson(200, {
      roleKey,
      doneCount,
      totalCount: mapped.length,
      percent: mapped.length ? Math.round((doneCount / mapped.length) * 100) : 100,
      nextItem,
      items: mapped,
      personalTasks,
      staffProgress
    });
  }

  if (pathname === '/api/checklists/personal' && method === 'POST') {
    requireAuth();
    const body = await readBody();
    const title = String(body.title || '').trim().slice(0, 120);
    if (!title) throw new HttpError(400, 'EMPTY_TASK', 'Vui lòng nhập nội dung việc cá nhân.');
    const id = uid('PT');
    db.prepare('INSERT INTO user_personal_tasks (id, user_id, title, done) VALUES (?, ?, ?, 0)').run(id, auth.effectiveUser.id, title);
    return sendJson(201, { id, title, done: false });
  }

  const ptMatch = pathname.match(/^\/api\/checklists\/personal\/([^/]+)$/);
  if (ptMatch && method === 'PATCH') {
    requireAuth();
    const id = decodeURIComponent(ptMatch[1]);
    const body = await readBody();
    db.prepare('UPDATE user_personal_tasks SET done = ? WHERE id = ? AND user_id = ?').run(body.done ? 1 : 0, id, auth.effectiveUser.id);
    return sendJson(200, { ok: true, id, done: Boolean(body.done) });
  }
  if (ptMatch && method === 'DELETE') {
    requireAuth();
    const id = decodeURIComponent(ptMatch[1]);
    db.prepare('DELETE FROM user_personal_tasks WHERE id = ? AND user_id = ?').run(id, auth.effectiveUser.id);
    return sendJson(200, { ok: true, id });
  }

  const clPatchMatch = pathname.match(/^\/api\/checklists\/([^/]+)$/);
  if (clPatchMatch && method === 'PATCH') {
    requireAuth();
    const itemId = decodeURIComponent(clPatchMatch[1]);
    const item = db.prepare('SELECT * FROM role_checklist_items WHERE id = ?').get(itemId);
    if (!item) throw new HttpError(404, 'CHECKLIST_ITEM_NOT_FOUND', 'Không tìm thấy mốc thời gian.');
    if (item.role_key !== auth.effectiveUser.roleKey) {
      throw new HttpError(403, 'CHECKLIST_ROLE_MISMATCH', 'Mốc thời gian này không thuộc vai trò hiện tại của bạn.');
    }
    const body = await readBody();
    const done = body.done ? 1 : 0;
    db.prepare(
      `INSERT INTO user_checklist_progress (user_id, item_id, done, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(user_id, item_id) DO UPDATE SET done = excluded.done, updated_at = datetime('now')`
    ).run(auth.effectiveUser.id, itemId, done);
    return sendJson(200, { ok: true, itemId, done: Boolean(done) });
  }

  return false;
}
