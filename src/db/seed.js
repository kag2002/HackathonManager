import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openDatabase, withTransaction } from './database.js';
import { hashPassword } from '../auth/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_K5_CSV_PATH = process.env.K5_CSV_PATH || path.resolve(__dirname, '../../data/k5-doi-thi.csv');

export function ensureTeamMilestones(db, teamId, teamName = 'Đội thi', track = 'Chủ đề A · Giáo dục') {
  const existing = db.prepare('SELECT COUNT(*) AS c FROM team_milestones WHERE team_id = ?').get(teamId).c;
  if (existing >= 4) return;
  const msStmt = db.prepare(
    `INSERT OR IGNORE INTO team_milestones (id, team_id, code, name, deadline, points, status, version, locked_fields_json, data_json, hard_gates_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
  );
  const revStmt = db.prepare(
    `INSERT INTO milestone_revisions (milestone_id, version, actor_name, note, is_late, snapshot_json, created_at)
     VALUES (?, 1, ?, ?, 0, ?, ?)`
  );
  const defaults = [
    ['M1', 'Chốt ý tưởng, Chủ đề & Kho mã nguồn', '17:00 Thứ Sáu', 3, 'Chưa nộp', [], {
      track, repoUrl: '', problem: '', slice: ''
    }, [false, false, false, false], 'Khởi tạo Mốc 1 cho ' + teamName],
    ['M2', 'Thiết kế hệ thống & Khóa chuẩn đánh giá', '19:30 Thứ Sáu', 4, 'Đã khóa trường Chuẩn đạt', ['passCriteria'], {
      specUrl: '', benchmarkUrl: '', passCriteria: 'Đạt tối thiểu 80% trên bộ 20 câu thử ban đầu.', evidencePlan: ''
    }, [false, false, false, false], 'Khởi tạo Mốc 2 cho ' + teamName],
    ['M3', 'Bằng chứng người dùng & Bản chạy gọi AI thật', '10:00 Thứ Bảy', 4, 'Đang thực hiện', [], {
      evidenceUrl: '', video30sUrl: '', round1Result: '', remainingWork: ''
    }, [false, false, false, false], 'Khởi tạo Mốc 3 cho ' + teamName],
    ['M4', 'Hoàn thiện, Chi phí, Slide & 4 Điều kiện xét giải', '14:30 Thứ Bảy', 4, 'Đang mở cập nhật', [], {
      slideUrl: '', backupVideoUrl: '', evalImprove: '', costSummary: ''
    }, [false, false, false, false], 'Khởi tạo Mốc 4 cho ' + teamName]
  ];
  for (const d of defaults) {
    const mid = `${teamId}_${d[0]}`;
    const info = msStmt.run(mid, teamId, d[0], d[1], d[2], d[3], d[4], JSON.stringify(d[5]), JSON.stringify(d[6]), JSON.stringify(d[7]));
    if (info.changes > 0) {
      revStmt.run(mid, 'Hệ thống HackOS', d[8], JSON.stringify(d[6]), 'Khởi tạo tự động');
    }
  }
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cur += ch;
    } else {
      if (ch === '"') inQ = true;
      else if (ch === ',') { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function seedDatabaseIfEmpty(db) {
  const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (count === 0) {
    seedDatabase(db, { reset: false, includeRealK5Csv: true });
  }
}

export function seedDatabase(db, { reset = true, includeRealK5Csv = true } = {}) {
  withTransaction(db, () => {
    if (reset) {
      const tables = [
        'event_config', 'finals_room_locks', 'faq_feedback', 'hard_gate_logs', 'milestone_reviews',
        'impersonation_audit_logs', 'sessions', 'announcement_acks', 'mandatory_announcements',
        'message_replies', 'messages', 'survey_responses', 'survey_questions', 'surveys',
        'contributions', 'faqs', 'peoples_choice_votes', 'peoples_choice_candidates',
        'quick_poll_votes', 'quick_poll_options', 'quick_polls', 'cluster_ballots',
        'judge_scores', 'finals_audit_ballots', 'user_checklist_progress', 'role_checklist_items',
        'quality_pillars', 'room_quality_scores', 'improvement_actions', 'room_warroom_state',
        'milestone_revisions', 'team_milestones', 'users', 'teams', 'room_zones', 'rooms'
      ];
      for (const tbl of tables) db.exec(`DELETE FROM ${tbl}`);
    }

    /* 1. ROOMS (All 7 Real K5 Hackathon Rooms) */
    const rooms = [
      ['H209', 'Phòng học lớn H209', 'Khối L3A', 'clusters', 152, 20, 4, 6, 'Trần Hoàng Hà', 3],
      ['H210', 'Phòng học lớn H210', 'Khối L3A', 'clusters', 152, 20, 4, 6, 'Nguyễn Quang Anh', 3],
      ['H201', 'Phòng Workshop H201', 'Khối L3A', 'ushape', 80, 12, 4, 3, 'Nguyễn Đức Mạnh', 2],
      ['C401', 'Giảng đường lớn C401', 'Khối L3B', 'auditorium', 220, 24, 4, 7, 'Lê Đức Hùng', 3],
      ['D303', 'Phòng lớp nhỏ D303', 'Khối L3B', 'square2', 60, 8, 4, 2, 'Phạm Quang Huy', 1],
      ['D304', 'Phòng lớp nhỏ D304', 'Khối L3B', 'square2', 60, 8, 4, 2, 'Trịnh Đắc Phú', 1],
      ['D305', 'Phòng lớp nhỏ D305', 'Khối L3B', 'square2', 60, 8, 4, 2, 'Nguyễn Văn An', 1]
    ];
    const roomStmt = db.prepare(
      `INSERT INTO rooms (code, name, cohort, shape, total_seats, buffer_seats, students_per_team, zone_count, lead_coach_name, awards_quota)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const r of rooms) roomStmt.run(...r);

    const zones = [
      ['H209', 0, 'Cụm 1', 'Đông Hưng'], ['H209', 1, 'Cụm 2', 'Đông Hưng'],
      ['H209', 2, 'Cụm 3', 'Đặng Trần Đạt'], ['H209', 3, 'Cụm 4', 'Đặng Trần Đạt'],
      ['H209', 4, 'Cụm 5', 'Nguyễn Hữu Thành'], ['H209', 5, 'Cụm 6', 'Nguyễn Hữu Thành'],
      ['H210', 0, 'Cụm 1', 'Nguyễn Quang Anh'], ['H210', 1, 'Cụm 2', 'Nguyễn Quang Anh'],
      ['H210', 2, 'Cụm 3', 'Trần Minh Đức'], ['H210', 3, 'Cụm 4', 'Trần Minh Đức'],
      ['H210', 4, 'Cụm 5', 'Vũ Hoàng Long'], ['H210', 5, 'Cụm 6', 'Vũ Hoàng Long'],
      ['H201', 0, 'Cụm 1 (Cánh trái)', 'Lê Duy Bảo'], ['H201', 1, 'Cụm 2 (Đáy chữ U)', 'Phạm Quang Huy'], ['H201', 2, 'Cụm 3 (Cánh phải)', 'Nguyễn Đức Mạnh'],
      ['C401', 0, 'Cụm 1 (Trái trên)', 'Khuất Văn Vương'], ['C401', 1, 'Cụm 2 (Phải trên)', 'Khuất Văn Vương'],
      ['C401', 2, 'Cụm 3 (Trái giữa)', 'Nguyễn Minh Anh'], ['C401', 3, 'Cụm 4 (Phải giữa)', 'Nguyễn Minh Anh'],
      ['C401', 4, 'Cụm 5 (Trái dưới)', 'Nguyễn Viết Linh'], ['C401', 5, 'Cụm 6 (Phải dưới)', 'Nguyễn Viết Linh'],
      ['C401', 6, 'Cụm 7 (Cuối hội trường)', 'Lê Đức Hùng'],
      ['D303', 0, 'Cụm 1 (Nửa trái)', 'Phạm Quang Huy'], ['D303', 1, 'Cụm 2 (Nửa phải)', 'Lê Duy Bảo'],
      ['D304', 0, 'Cụm 1 (Nửa trái)', 'Trịnh Đắc Phú'], ['D304', 1, 'Cụm 2 (Nửa phải)', 'Đông Hưng'],
      ['D305', 0, 'Cụm 1 (Nửa trái)', 'Lê Thiên Khang'], ['D305', 1, 'Cụm 2 (Nửa phải)', 'Trịnh Đắc Phú']
    ];
    const zStmt = db.prepare('INSERT INTO room_zones (room_code, zone_index, zone_name, coach_name) VALUES (?, ?, ?, ?)');
    for (const z of zones) zStmt.run(...z);

    /* 2. CORE TEAMS + REAL K5 CSV IMPORT */
    const teamStmt = db.prepare(
      `INSERT INTO teams (id, code, name, cohort, room_code, zone_name, slot_label, track,
        leader_name, leader_student_id, member2_name, member2_student_id, member3_name, member3_student_id, member4_name, member4_student_id,
        status, severity, diagnostic_note, product_tagline, checked_in)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const flagshipTeams = [
      ['T1', 'H209 | Cụm 4 | 4Changlinhngựlâm', '4Changlinhngựlâm', 'Khối L3A', 'H209', 'Cụm 4', 'Đội #2', 'Chủ đề A · Giáo dục',
        'Nguyễn Hoàng Việt', '2A202603487', 'Hồ Quốc Toản', '2A202603668', 'Lê Hồng Quân', '2A202603705', 'Đào Huy Hoàng', '2A202603451',
        'Hợp lệ', 'success', 'Giải Nhất Phòng H209 · Đủ 4 thành viên & 4/4 Mốc',
        'Trình soạn trò chơi ôn tập lớp học tương tác có bước kiểm duyệt của giáo viên.', 1],
      ['T2', 'H209 | Cụm 3 | Spiritup', 'Spiritup', 'Khối L3A', 'H209', 'Cụm 3', 'Đội #1', 'Chủ đề C · Du lịch',
        'Vũ Lê Đức', '2A202603683', 'Lê Hữu Toàn', '2A202603684', 'Nguyễn Thành Đạt', '2A202603685', 'Phạm Minh Khôi', '2A202603686',
        'Hợp lệ', 'success', 'Giải Nhì Phòng H209 · Đủ 4 thành viên & 4/4 Mốc',
        'Lập lịch trình du lịch nhóm tại Đà Lạt tự khớp giờ mở cửa, ngân sách và sở thích từng người.', 1],
      ['T3', 'H209 | Cụm 4 | Codebusters', 'Codebusters', 'Khối L3A', 'H209', 'Cụm 4', 'Đội #1', 'Chủ đề A · Giáo dục',
        'Nguyễn Hoàng Cương', '2A202603568', 'Trần Minh Quân', '2A202603569', 'Vũ Đức Anh', '2A202603570', 'Lê Minh Tuấn', '2A202603571',
        'Hợp lệ', 'success', 'Giải Ba Phòng H209 · Hòa Nhất Cụm 4 (125 điểm)',
        'Trợ lý đồng bộ lịch học và cảnh báo trùng giờ tự động cho sinh viên đại học.', 1],
      ['T4', 'C401 | Cụm 3 | Sunshine', 'Sunshine', 'Khối L3B', 'C401', 'Cụm 3', 'Đội #1', 'Chủ đề F · Lĩnh vực khác',
        'Ngô Hồng Hoàng', '2A202604093', 'Đỗ Minh Đức', '2A202604094', 'Nguyễn Gia Huy', '2A202604095', 'Phạm Anh Kiệt', '2A202604096',
        'Hợp lệ', 'success', 'Giải Nhất Phòng C401',
        'Ứng dụng dẫn đường thực tế tăng cường trong khuôn viên trường kết hợp trợ lý hỏi đáp.', 1],
      ['T5', 'C401 | Cụm 7 | Huy Đặng', 'Huy Đặng', 'Khối L3B', 'C401', 'Cụm 7', 'Đội #4', 'Chủ đề A · Giáo dục',
        'Đặng Nhật Huy', '2A202603822', 'Đặng Nhật Huy', '2A202603822', 'Đặng Nhật Huy', '2A202603822', 'Đặng Nhật Huy', '2A202603822',
        'Cần xử lý', 'danger', 'Điền trùng 1 Mã học viên cho cả 4 ô & trùng với đội Phoenix_2',
        'Công cụ hỗ trợ học tập và tóm tắt bài giảng.', 0],
      ['T6', 'C401 | Cụm 2 | NoWayBack', 'NoWayBack', 'Khối L3B', 'C401', 'Cụm 2', 'Đội #3', 'Chủ đề C · Du lịch',
        'Lê Hoàng Minh', '2A202603911', 'Nguyễn Anh Tú', '2A202603912', 'Trần Văn Nam', '2A20263913', 'Bùi Quốc Bảo', '2A20263914',
        'Cần xử lý', 'warn', 'Thành viên 3 và 4 nhập thiếu chữ số 0 trong Mã học viên',
        'Ứng dụng gợi ý điểm tham quan theo ngân sách sinh viên.', 1],
      ['T7', 'C401 | Cụm 5 | MHTeam', 'MHTeam', 'Khối L3B', 'C401', 'Cụm 5', 'Đội #2', 'Chủ đề A · Giáo dục',
        'Hoàng Đức An', '2A202603800', 'Nguyễn Minh Khôi', '2A202604098', 'Lê Hải Đăng', '2A202603802', 'Phạm Gia Bảo', '2A202603803',
        'Cần xử lý', 'warn', 'Yêu cầu chuyển quyền Nhóm trưởng sang Thành viên 2 (2A202604098)',
        'Trợ lý luyện nói tiếng Anh theo chủ đề học thuật.', 1],
      ['T8', 'D305 | Cụm 2 | LE', 'LE', 'Khối L3B', 'D305', 'Cụm 2', 'Đội #1', 'Chủ đề A · Giáo dục',
        'Nguyễn Đức Hải', '2A202603899', 'Trần Công Minh', '2A202603900', 'Vũ Hoàng Nam', '2A202603901', 'Lê Khánh Duy', '2A202603902',
        'Hợp lệ', 'success', 'Giải Nhất Phòng D305',
        'Trợ lý phân tích bài luận và gợi ý cấu trúc lập luận có nguồn trích dẫn.', 1],
      ['T9', 'C401 | Cụm 6 | NhungAnhChang3Chan', 'NhungAnhChang3Chan', 'Khối L3B', 'C401', 'Cụm 6', 'Đội #1', 'Chủ đề C · Giao thông',
        'Bùi Đặng Nhật Nguyên', '2A202603937', 'Nguyễn Đức Anh', '2A202603938', 'Trần Quốc Hưng', '2A202603939', 'Phạm Minh Tiến', '2A202603940',
        'Hợp lệ', 'success', 'Giải Nhì Phòng C401',
        'Trợ lý gợi ý trạm sạc xe điện tối ưu theo thời gian thực và lộ trình di chuyển.', 1],
      ['T10', 'H201 | Cụm 1 | Phoenix_1', 'Phoenix_1', 'Khối L3A', 'H201', 'Cụm 1', 'Đội #1', 'Chủ đề C · Du lịch',
        'Nguyễn Mạnh Khải', '2A202603664', 'Lê Minh Khoa', '2A202603665', 'Vũ Đình Phong', '2A202603666', 'Đặng Quang Vinh', '2A202603667',
        'Hợp lệ', 'success', 'Giải Nhất Phòng H201',
        'Trợ lý điều chỉnh lịch trình tham quan tức thời theo dự báo thời tiết và mật độ điểm đến.', 1],
      ['T11', 'D303 | Cụm 1 | Hihihuhu', 'Hihihuhu', 'Khối L3B', 'D303', 'Cụm 1', 'Đội #1', 'Chủ đề A · Giáo dục',
        'Đào Xuân Duy Bảo', '2A202603858', 'Trần Hữu Nghĩa', '2A202603859', 'Nguyễn Minh Hiếu', '2A202603860', 'Lê Đức Trọng', '2A202603861',
        'Hợp lệ', 'success', 'Giải Nhất Phòng D303',
        'Công cụ hỗ trợ tự ôn luyện theo lỗ hổng kiến thức kèm giải thích từng bước có nguồn trích dẫn.', 1]
    ];
    const seenNames = new Set(flagshipTeams.map(t => t[2].toLowerCase()));
    const validRoomCodes = new Set(rooms.map(r => r[0]));
    const zoneSlotCounter = new Map();
    for (const ft of flagshipTeams) {
      const zk = `${ft[4]}::${ft[5]}`;
      zoneSlotCounter.set(zk, (zoneSlotCounter.get(zk) || 0) + 1);
      teamStmt.run(...ft);
    }

    // Import additional real K5 teams from bundled k5-doi-thi.csv!
    if (includeRealK5Csv && fs.existsSync(DEFAULT_K5_CSV_PATH)) {
      const lines = fs.readFileSync(DEFAULT_K5_CSV_PATH, 'utf8').split(/\r?\n/).filter(l => l.trim());
      let idx = 12;
      const tracks = ['Chủ đề A · Giáo dục', 'Chủ đề C · Du lịch', 'Chủ đề F · Lĩnh vực khác'];
      const taglinesByTrack = {
        'Chủ đề A · Giáo dục': 'Ứng dụng hỗ trợ học tập và kiểm tra kiến thức tương tác.',
        'Chủ đề C · Du lịch': 'Trợ lý gợi ý hành trình và lịch trình tham quan thông minh.',
        'Chủ đề F · Lĩnh vực khác': 'Giải pháp ứng dụng trí tuệ nhân tạo cho đời sống sinh viên.'
      };
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        if (cols.length < 10) continue;
        const roomCode = cols[1];
        const rawZone = cols[2] || 'Cụm 1';
        const teamName = cols[3];
        if (!teamName || !validRoomCodes.has(roomCode) || seenNames.has(teamName.toLowerCase())) continue;
        seenNames.add(teamName.toLowerCase());
        const zoneNum = (rawZone.match(/(\d+)/) || [null, '1'])[1];
        const zoneName = `Cụm ${zoneNum}`;
        const zk = `${roomCode}::${zoneName}`;
        const nextSlot = (zoneSlotCounter.get(zk) || 0) + 1;
        zoneSlotCounter.set(zk, nextSlot);
        const slot = `Đội #${nextSlot}`;
        const m1 = cols[5] || `2A2026${String(50000 + idx)}`;
        const m2 = cols[6] || '';
        const m3 = cols[7] || '';
        const m4 = cols[8] || '';
        const cohortRaw = cols[13] || (roomCode.startsWith('H') ? 'L3A' : 'L3B');
        const cohort = cohortRaw.includes('L3B') ? 'Khối L3B' : 'Khối L3A';
        const track = tracks[idx % tracks.length];
        teamStmt.run(
          `T${idx}`,
          `${roomCode} | ${zoneName} | ${teamName} #${idx}`,
          teamName,
          cohort,
          roomCode,
          zoneName,
          slot,
          track,
          '',
          m1,
          'Thành viên 2', m2,
          'Thành viên 3', m3,
          'Thành viên 4', m4,
          'Hợp lệ',
          'success',
          '',
          taglinesByTrack[track],
          idx % 5 === 0 ? 0 : 1
        );
        idx++;
      }
    }

    /* 3. USERS (6 ROLES WITH REAL SCRYPT PASSWORD HASHES + LAST LOGIN STATUS) */
    const uStmt = db.prepare(
      `INSERT INTO users (id, name, login_id, password_hash, temp_password_hint, role_key, role_label, group_label, room_code, zone_label, team_id, scope_text, active, last_login_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    );
    const seedUsers = [
      ['A1', 'Lê Thiên Khang', 'khang.le@vinuni.edu.vn', 'HK5-ADMIN', 'admin', 'Điều phối tổng', 'Ban Điều phối & Key Coach', 'Toàn sự kiện', '', null, 'Toàn bộ sự kiện (7 phòng)', '29/11 · 08:12'],
      ['A2', 'Trần Hoàng Hà', 'ha.tran@vinuni.edu.vn', 'HLV-2091', 'room-lead', 'Key Coach (Lead phòng)', 'Ban Điều phối & Key Coach', 'Phòng H209', '', null, 'Phòng H209 (6 cụm thi)', '29/11 · 08:25'],
      ['A3', 'Nguyễn Quang Anh', 'anh.nq@vinuni.edu.vn', 'HLV-2104', 'room-lead', 'Key Coach (Lead phòng)', 'Ban Điều phối & Key Coach', 'Phòng H210', '', null, 'Phòng H210 (6 cụm thi)', '29/11 · 08:20'],
      ['A4', 'Lê Đức Hùng', 'hung.ld@vinuni.edu.vn', 'HLV-4018', 'room-lead', 'Key Coach (Lead phòng)', 'Ban Điều phối & Key Coach', 'Phòng C401', '', null, 'Phòng C401 (7 cụm thi)', '29/11 · 08:30'],
      ['A5', 'Đặng Trần Đạt', 'dat.dt@vinuni.edu.vn', 'KC-3051', 'room-lead', 'Key Coach (Lead phòng)', 'Ban Điều phối & Key Coach', 'Phòng D305', '', null, 'Phòng D305 (2 cụm thi)', '29/11 · 08:18'],
      ['A6', 'Tiến sĩ Nguyễn Minh Đức', 'duc.nm@vinuni.edu.vn', 'BGK-7721', 'judge', 'Giảng viên chấm thi', 'Giảng viên chấm thi', 'Phòng H209', '', null, 'Ban Giám Khảo · Phòng H209', '29/11 · 13:50'],
      ['A7', 'Tiến sĩ Phạm Lan Anh', 'anh.pl@vinuni.edu.vn', 'BGK-9015', 'judge', 'Giảng viên chấm thi', 'Giảng viên chấm thi', 'Phòng C401', '', null, 'Ban Giám Khảo · Phòng C401', null],
      ['A8', 'Nguyễn Hoàng Việt', '2A202603487', 'HK5-4870', 'leader', 'Nhóm trưởng', 'Tài khoản Đội & Thành viên', 'Phòng H209', 'Cụm 4', 'T1', 'Đội 4Changlinhngựlâm · Cụm 4', '29/11 · 09:40'],
      ['A9', 'Hồ Quốc Toản', '2A202603668', 'HK5-8492', 'member', 'Thành viên đội', 'Tài khoản Đội & Thành viên', 'Phòng H209', 'Cụm 4', 'T1', 'Đội 4Changlinhngựlâm · Cụm 4', '29/11 · 09:12'],
      ['A10', 'Lê Hồng Quân', '2A202603705', 'HK5-5319', 'member', 'Thành viên đội', 'Tài khoản Đội & Thành viên', 'Phòng H209', 'Cụm 4', 'T1', 'Đội 4Changlinhngựlâm · Cụm 4', null],
      ['A11', 'Đào Huy Hoàng', '2A202603451', 'HK5-1904', 'member', 'Thành viên đội', 'Tài khoản Đội & Thành viên', 'Phòng H209', 'Cụm 4', 'T1', 'Đội 4Changlinhngựlâm · Cụm 4', null],
      ['A12', 'Vũ Lê Đức', '2A202603683', 'HK5-6830', 'leader', 'Nhóm trưởng', 'Tài khoản Đội & Thành viên', 'Phòng H209', 'Cụm 3', 'T2', 'Đội Spiritup · Cụm 3', '29/11 · 09:35'],
      ['A13', 'Ngô Hồng Hoàng', '2A202604093', 'HK5-4093', 'leader', 'Nhóm trưởng', 'Tài khoản Đội & Thành viên', 'Phòng C401', 'Cụm 3', 'T4', 'Đội Sunshine · Cụm 3', '29/11 · 09:18'],
      ['A14', 'Bùi Đặng Nhật Nguyên', '2A202603937', 'HK5-3937', 'leader', 'Nhóm trưởng', 'Tài khoản Đội & Thành viên', 'Phòng C401', 'Cụm 6', 'T9', 'Đội NhungAnhChang3Chan · Cụm 6', '29/11 · 08:55'],
      ['A15', 'Nguyễn Đức Hải', '2A202603899', 'HK5-3899', 'leader', 'Nhóm trưởng', 'Tài khoản Đội & Thành viên', 'Phòng D305', 'Cụm 2', 'T8', 'Đội LE · Cụm 2', '29/11 · 09:04']
    ];
    for (const u of seedUsers) {
      // Never store Admin's password hint in users table (security P0-1)
      const hint = u[4] === 'admin' ? '' : u[3];
      uStmt.run(u[0], u[1], u[2], hashPassword(u[3]), hint, u[4], u[5], u[6], u[7], u[8], u[9], u[10], u[11]);
    }

    /* 4. MILESTONES M1-M4 FOR T1 (4Changlinhngựlâm) WITH LOCKED M2 passCriteria */
    const msStmt = db.prepare(
      `INSERT INTO team_milestones (id, team_id, code, name, deadline, points, status, version, locked_fields_json, data_json, hard_gates_json)
       VALUES (?, 'T1', ?, ?, ?, ?, ?, 1, ?, ?, ?)`
    );
    const revStmt = db.prepare(
      `INSERT INTO milestone_revisions (milestone_id, version, actor_name, note, is_late, snapshot_json, created_at)
       VALUES (?, 1, 'Nguyễn Hoàng Việt (Nhóm trưởng)', ?, 0, ?, ?)`
    );

    const mData = [
      ['T1_M1', 'M1', 'Chốt ý tưởng, Chủ đề & Kho mã nguồn', '17:00 Thứ Sáu', 3, 'Đã nộp đúng hạn', [], {
        track: 'Chủ đề A — Giáo dục thông minh (Sản xuất bài giảng)',
        repoUrl: 'https://github.com/LeHongQuanMarble/K5-L3-Day15-AI-Product-Hackathon-4ChangLinhNguLam',
        problem: 'Giáo viên mất nhiều thời gian biến bộ câu hỏi ôn tập khô khan thành trò chơi tương tác trên lớp mà vẫn giữ chuẩn kiến thức.',
        slice: 'Trình soạn trò chơi ôn tập ghép nối bộ câu hỏi có sẵn cùng bước kiểm duyệt của giáo viên.'
      }, [false, false, false, false], 'Nộp bản đầu tiên đầy đủ tệp nhóm và bảng ý tưởng', '16:48 Thứ Sáu'],
      ['T1_M2', 'M2', 'Thiết kế hệ thống & Khóa chuẩn đánh giá', '19:30 Thứ Sáu', 4, 'Đã khóa trường Chuẩn đạt', ['passCriteria'], {
        specUrl: 'https://github.com/LeHongQuanMarble/K5-L3-Day15-AI-Product-Hackathon-4ChangLinhNguLam/blob/main/spec.md',
        benchmarkUrl: 'https://github.com/LeHongQuanMarble/K5-L3-Day15-AI-Product-Hackathon-4ChangLinhNguLam/blob/main/eval/benchmark.csv',
        passCriteria: 'Đạt khi tỷ lệ vượt qua tổng thể tối thiểu 80% (từ 16/20 câu trở lên), tỷ lệ từ chối an toàn đạt 100%, và 0 lần bỏ qua bước kiểm duyệt của giáo viên.',
        evidencePlan: 'Khảo sát tối thiểu 20 giáo viên/giảng viên và phỏng vấn sâu 3 người ngoài nhóm.'
      }, [false, false, false, false], 'Chốt cứng chuẩn đánh giá bằng số và sơ đồ thiết kế', '19:18 Thứ Sáu'],
      ['T1_M3', 'M3', 'Bằng chứng người dùng & Bản chạy gọi AI thật', '10:00 Thứ Bảy', 4, 'Đã nộp đúng hạn', [], {
        evidenceUrl: 'https://github.com/LeHongQuanMarble/K5-L3-Day15-AI-Product-Hackathon-4ChangLinhNguLam/blob/main/evidence/summary.md',
        video30sUrl: 'https://drive.google.com/file/d/1N6Txe5SpUULG6yVnQEp054QWWL6TgImE/view?usp=sharing',
        round1Result: 'Đạt 19/30 câu thử (63,3%) — Mã lần chạy: run-1@20261128-0915',
        remainingWork: 'Hoàn thiện mô phỏng chi phí 50 phiên và tối ưu bộ lọc định dạng.'
      }, [false, false, false, false], 'Nộp bằng chứng người dùng, video 30 giây và kết quả lượt 1', '09:42 Thứ Bảy'],
      ['T1_M4', 'M4', 'Hoàn thiện, Chi phí, Slide & 4 Điều kiện xét giải', '14:30 Thứ Bảy', 4, 'Đang mở cập nhật', [], {
        slideUrl: 'https://github.com/LeHongQuanMarble/K5-L3-Day15-AI-Product-Hackathon-4ChangLinhNguLam/blob/docs/demo-slides-pdf/demo-slides.pdf',
        backupVideoUrl: 'https://drive.google.com/file/d/1SZc-haDy7nWcT_7-LfFIf2wxEJCFO_zd/view?usp=sharing',
        evalImprove: 'Tăng từ 19/30 (63,3%) lên 24/30 (80%) ở lượt 2 và 25/30 (83,3%) ở lượt 3',
        costSummary: '0,00096 USD mỗi tác vụ thành công (mô hình gpt-4o-mini)'
      }, [true, true, true, true], 'Nộp Slide trình chiếu PDF, Video dự phòng và 4 điều kiện xét giải', '14:12 Thứ Bảy']
    ];
    for (const m of mData) {
      msStmt.run(m[0], m[1], m[2], m[3], m[4], m[5], JSON.stringify(m[6]), JSON.stringify(m[7]), JSON.stringify(m[8]));
      revStmt.run(m[0], m[9], JSON.stringify(m[7]), m[10]);
    }
    // Seed default milestones for other flagship teams so switching to any leader never crashes
    for (const ft of flagshipTeams.slice(1)) {
      ensureTeamMilestones(db, ft[0], ft[2], ft[7]);
    }
    // Add real K5 Slide/Video URLs & consistent M1-M4 status for all flagship & People's Choice teams (R2-MN-02, R2-BC-01)
    for (const tid of ['T2', 'T3', 'T4', 'T9', 'T10', 'T11']) {
      db.prepare(`UPDATE team_milestones SET status = 'Đã nộp đúng hạn' WHERE team_id = ? AND code IN ('M1', 'M3')`).run(tid);
    }
    for (const fid of ['T1', 'T2', 'T3', 'T4', 'T9', 'T7', 'T8', 'T10', 'T11']) {
      db.prepare('UPDATE teams SET is_finalist = 1 WHERE id = ?').run(fid);
    }
    db.prepare(`UPDATE team_milestones SET status = 'Đã nộp đúng hạn', hard_gates_json = '[true,true,true,true]', data_json = ? WHERE id = 'T2_M4'`)
      .run(JSON.stringify({
        slideUrl: 'https://drive.google.com/drive/folders/1bXf1IYWM1bHFy_sIcqcyn99h6Pbakj3n',
        backupVideoUrl: 'https://drive.google.com/drive/folders/1bXf1IYWM1bHFy_sIcqcyn99h6Pbakj3n',
        evalImprove: 'Đạt 24/24 câu thử (100%) với mô hình gemini-3.8-flash',
        costSummary: '0,0008 USD mỗi tác vụ lịch trình Đà Lạt'
      }));
    db.prepare(`UPDATE team_milestones SET status = 'Đã nộp đúng hạn', hard_gates_json = '[true,true,true,true]', data_json = ? WHERE id = 'T3_M4'`)
      .run(JSON.stringify({
        slideUrl: 'https://github.com/olivercuongnguyen-ca/K5-Day15-L3A-Codebusters/blob/main/slides/demo-slides.pdf',
        backupVideoUrl: 'https://drive.google.com/drive/folders/1Nz3j33714yyhSYRncKYtvMNgyPazI-ow',
        evalImprove: 'Đạt 19/20 câu thử (95%) đồng bộ Outlook & Phoenix',
        costSummary: '1 đồng mỗi tác vụ cảnh báo trùng giờ'
      }));
    db.prepare(`UPDATE team_milestones SET status = 'Đã nộp đúng hạn', hard_gates_json = '[true,true,true,true]', data_json = ? WHERE id = 'T4_M4'`)
      .run(JSON.stringify({
        slideUrl: 'https://github.com/HoangHongNgo/K5-Day15-L3B-Sunshine/blob/main/slides/demo-slides.pdf',
        backupVideoUrl: 'https://drive.google.com/file/d/16RDh7-HHJxzD2L-tPWH8VNHlka-My340/view',
        evalImprove: 'Đạt 19/20 câu thử (95%, 4/4 câu từ chối an toàn)',
        costSummary: '0,00086 USD mỗi tác vụ (mô hình gpt-4.1-mini)'
      }));
    db.prepare(`UPDATE team_milestones SET status = 'Đã nộp đúng hạn', hard_gates_json = '[true,true,true,true]', data_json = ? WHERE id = 'T9_M4'`)
      .run(JSON.stringify({
        slideUrl: 'https://github.com/nhatnguyenmtvt/K5-Day15-L3B-NhungAnhChang3Chan/blob/main/slides/demo-slides.pdf',
        backupVideoUrl: 'https://drive.google.com/file/d/1mB8zPqR9xV2cK4nL7wT5yH3jD6sF1aE0/view',
        evalImprove: 'Đạt 18/20 câu thử gợi ý trạm sạc EV tối ưu',
        costSummary: '0,0011 USD mỗi lộ trình'
      }));
    db.prepare(`UPDATE team_milestones SET status = 'Đã nộp đúng hạn', hard_gates_json = '[true,true,true,true]', data_json = ? WHERE id = 'T10_M4'`)
      .run(JSON.stringify({
        slideUrl: 'https://docs.google.com/presentation/d/1PhoenixDemoSlidesK5L3A2026/edit',
        backupVideoUrl: 'https://youtu.be/dQw4w9WgXcQ',
        evalImprove: 'Đạt 17/20 câu thử điều chỉnh lịch trình thời tiết',
        costSummary: '0,0009 USD mỗi lịch trình'
      }));
    db.prepare(`UPDATE team_milestones SET status = 'Đã nộp đúng hạn', hard_gates_json = '[true,true,true,true]', data_json = ? WHERE id = 'T11_M4'`)
      .run(JSON.stringify({
        slideUrl: 'https://docs.google.com/presentation/d/1HihihuhuDemoSlidesK5D303/edit',
        backupVideoUrl: 'https://youtu.be/dQw4w9WgXcQ',
        evalImprove: 'Đạt 19/20 câu thử tự ôn luyện có trích dẫn nguồn',
        costSummary: '0,0007 USD mỗi phiên ôn tập'
      }));

    /* 5. COMMUNICATION MESSAGES (4 CHANNELS) */
    const msgStmt = db.prepare(
      `INSERT INTO messages (id, channel, sender_user_id, sender_name, sender_role_text, tag, status, body, promoted_to_faq, created_label)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
    );
    const repStmt = db.prepare('INSERT INTO message_replies (message_id, sender_name, body, created_label) VALUES (?, ?, ?, ?)');

    msgStmt.run('M101', 'student-coach', 'A8', 'Nguyễn Hoàng Việt', 'Nhóm trưởng · 4Changlinhngựlâm (H209 · Cụm 4)', 'Hỏi về Mốc kiểm tra', 'Đã giải đáp',
      'Anh chị Key Coach cho nhóm em hỏi: sau 19:30 Thứ Sáu chốt Mốc 2 rồi mà phát hiện link tài liệu bị lỗi chính tả thì nhóm em có được cập nhật lại không ạ?', '19:12 Thứ Sáu');
    repStmt.run('M101', 'Trần Hoàng Hà · Key Coach Phòng H209',
      'Được nhé em! Hệ thống chỉ khóa cứng riêng ô "Chuẩn đạt bằng số" để giữ công bằng đánh giá. Các đường dẫn và mô tả khác em vẫn cập nhật thành Phiên bản 2 bình thường.', '19:15 Thứ Sáu');

    msgStmt.run('M102', 'student-coach', null, 'Hoàng Đức An', 'Nhóm trưởng · MHTeam (C401 · Cụm 5)', 'Đăng ký & Tài khoản', 'Chờ tiếp nhận',
      'Em muốn chuyển quyền Nhóm trưởng sang bạn Nguyễn Minh Khôi (2A202604098) để bạn nộp bài giúp nhóm vì máy em bị lỗi mạng. Có cần đăng ký lại từ đầu không ạ?', '14:22 Thứ Sáu');

    msgStmt.run('M201', 'coach-judge', 'A2', 'Trần Hoàng Hà', 'Key Coach (Lead phòng) · Phòng H209', 'Xử lý hòa điểm', 'Đã giải đáp',
      'Thưa thầy Đức và Ban Tổ Chức, Cụm 4 phòng H209 đang hòa đúng 125–125 điểm giữa Codebusters và 4Changlinhngựlâm. Em đề xuất bật suất đặc cách cho cả 7 đội cùng thuyết trình Chung kết phòng được không ạ?', '15:52 Thứ Bảy');
    repStmt.run('M201', 'Tiến sĩ Nguyễn Minh Đức · Giảng viên chấm thi',
      'Nhất trí nhé Hà. Phòng H209 đủ quỹ thời gian cho 7 đội × 12 phút, thầy sẽ chấm đủ cả 7 đội trên phiếu 100 điểm.', '15:54 Thứ Bảy');

    msgStmt.run('M202', 'coach-judge', null, 'Nguyễn Văn An', 'Key Coach (Lead phòng) · Phòng D305', 'Kiểm toán điểm Vòng 2', 'Đang hỗ trợ',
      'Báo Điều phối tổng: phòng D305 có 1 phiếu bên ngoài chấm nhầm thang 100 điểm trong khi phòng chấm thang 25 điểm. Em đã gắn cờ kiểm toán nhờ anh kiểm tra chéo trước khi chiếu bảng vinh danh.', '17:38 Thứ Bảy');

    msgStmt.run('M301', 'peer-students', 'A9', 'Hồ Quốc Toản', 'Thành viên · 4Changlinhngựlâm (Khối L3A)', 'Mời dùng thử & Phỏng vấn', 'Đang mở',
      'Nhóm mình làm công cụ giúp giáo viên tạo trò chơi ôn tập từ bộ câu hỏi. Cần mời 5 bạn ngoài nhóm thử nghiệm 3 phút và góp ý giúp nhóm (sẽ đáp lễ dùng thử sản phẩm của đội bạn ngay!).', '20:30 Thứ Sáu');
    repStmt.run('M301', 'Lê Hữu Toàn · Đội Spiritup',
      'Nhóm mình qua bàn Cụm 4 kiểm thử chéo với nhóm bạn luôn nhé, tiện nhờ nhóm bạn điền khảo sát lịch trình Đà Lạt giúp tụi mình!', '20:36 Thứ Sáu');

    msgStmt.run('M302', 'peer-students', null, 'Trần Minh Quân', 'Học viên Khối L3B', 'Tìm thành viên ghép đội', 'Đang mở',
      'Nhóm mình hiện có 3 bạn khối L3B làm Chủ đề Du lịch, cần tìm thêm 1 bạn mạnh về giao diện hoặc thuyết trình để chốt đủ 4 người trước 16:30.', '16:08 Thứ Sáu');

    msgStmt.run('M401', 'announcements', 'A1', 'Lê Thiên Khang', 'Điều phối tổng · Ban Tổ Chức', 'Lịch phòng Thứ Bảy', 'Đã ghim',
      'Đã hoàn tất cân bằng lại sơ đồ 7 phòng ngày Thứ Bảy (H209: 33 đội · H210: 33 đội · H201: 17 đội · C401: 48 đội · D303/D304/D305: 12–13 đội). Toàn bộ dữ liệu Mốc 1 & Mốc 2 giữ nguyên 100%.', '22:15 Thứ Sáu');

    /* 6. MANDATORY ANNOUNCEMENTS & READ-RECEIPTS (ANTI-MISS-INFO) */
    const maStmt = db.prepare(
      `INSERT INTO mandatory_announcements (id, title, body, sender_name, scope_label, target_roles_json, deadline_label, urgency, created_label)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    maStmt.run('MA1', 'Chốt sơ đồ cân bằng 7 phòng ngày Thứ Bảy & Giờ điểm danh 08:30',
      'Phòng H209 (33 đội), H210 (33 đội), H201 (17 đội), C401 (48 đội) và D303–D305 đã được cân bằng lại chỗ ngồi. Toàn bộ dữ liệu Mốc 1–2 giữ nguyên 100%. Vui lòng kiểm tra vị trí Cụm ngồi và chuẩn bị nộp Mốc 3 trước 10:00 Thứ Bảy 29/11.',
      'Lê Thiên Khang · Điều phối tổng', 'Toàn bộ sự kiện (7 phòng)',
      JSON.stringify(['admin', 'room-lead', 'judge', 'leader', 'member']), 'Trước 08:30 · T7 29/11', 'important', '22:15 · T6 28/11');

    maStmt.run('MA2', 'Nhắc khóa phiếu chấm thang chuẩn 100 điểm trước giờ Chung kết Phòng',
      'Lưu ý Ban Giám Khảo và Key Coach (Lead phòng): sử dụng duy nhất phiếu thang 100 điểm (4 tiêu chí: 25 + 30 + 25 + 20) ngay trên hệ thống, không tạo biểu mẫu Google Form riêng để tránh lệch thang điểm như phòng D305.',
      'Lê Thiên Khang · Điều phối tổng', 'Chỉ Key Coach & Giảng viên',
      JSON.stringify(['admin', 'room-lead', 'judge']), 'Trước 15:00 · T7 29/11', 'urgent', '13:45 · T7 29/11');

    const ackStmt = db.prepare(
      `INSERT INTO announcement_acks (announcement_id, user_id, acknowledged_at, acknowledged_label, reminder_count)
       VALUES (?, ?, datetime('now'), ?, 0)`
    );
    // Intentionally leave A2 (Trần Hoàng Hà), A9 (Hồ Quốc Toản), A10, A11 unread on MA1, and A2, A4, A7 unread on MA2 for live radar demo!
    for (const [uid, lbl] of [['A1', '22:15 Thứ Sáu'], ['A3', '22:19 Thứ Sáu'], ['A4', '22:24 Thứ Sáu'], ['A5', '22:28 Thứ Sáu'], ['A6', '22:40 Thứ Sáu'], ['A7', '22:45 Thứ Sáu'], ['A8', '22:21 Thứ Sáu'], ['A12', '22:30 Thứ Sáu'], ['A13', '22:35 Thứ Sáu'], ['A14', '22:42 Thứ Sáu'], ['A15', '22:50 Thứ Sáu']]) {
      ackStmt.run('MA1', uid, lbl);
    }
    for (const [uid, lbl] of [['A1', '13:45 Thứ Bảy'], ['A3', '13:48 Thứ Bảy'], ['A5', '13:52 Thứ Bảy'], ['A6', '13:55 Thứ Bảy']]) {
      ackStmt.run('MA2', uid, lbl);
    }

    /* 7. SURVEYS, QUESTIONS & CONTRIBUTIONS */
    const sStmt = db.prepare('INSERT INTO surveys (id, title, owner_name, audience, points, active, is_btc, description, base_responses, created_by_user_id) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?)');
    const sqStmt = db.prepare('INSERT INTO survey_questions (id, survey_id, sort_order, text, q_type, required, options_json, base_stats_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');

    sStmt.run('S1', 'Khảo sát Trải nghiệm & Góp ý sau Mini Hackathon Khóa 5', 'Ban Tổ Chức (Điều phối tổng)', 'Toàn bộ học viên & Key Coach', 2, 1,
      'Ghi nhận góp ý thật về đề bài, thời lượng, phòng thi và hỗ trợ của Key Coach để nâng cấp cho Khóa 6. Hoàn thành được cộng +2 điểm đóng góp cộng đồng.', 412, 'A1');
    sqStmt.run('S1_q1', 'S1', 1, 'Bạn đánh giá mức độ rõ ràng của thể lệ và 4 Mốc kiểm tra như thế nào?', 'rating', 1, '[]', '[]');
    sqStmt.run('S1_q2', 'S1', 2, 'Khâu nào bạn thấy cần cải thiện nhất cho mùa sau?', 'single', 1,
      JSON.stringify(['Chia phòng & Sơ đồ chỗ ngồi', 'Cổng nộp bài & Kiểm tra liên kết', 'Quy trình chấm điểm Vòng 1 & Vòng 2', 'Kênh hỗ trợ giữa Học viên và Key Coach']),
      JSON.stringify([118, 134, 96, 64]));
    sqStmt.run('S1_q3', 'S1', 3, 'Bạn muốn góp ý thêm điều gì cho Ban Tổ Chức?', 'text', 0, '[]', '[]');

    sStmt.run('S2', 'Khảo sát Kiểm chứng Nhu cầu Tạo Trò chơi Ôn tập trên lớp', 'Đội 4Changlinhngựlâm (Phòng H209)', 'Học viên ngoài nhóm & Giáo viên', 1, 0,
      'Thu thập bằng chứng thực tế cho Mốc 3 (yêu cầu tối thiểu 20 phản hồi ngoài nhóm). Mỗi lượt góp ý chân thực được hệ thống ghi nhận +1 điểm đóng góp hỗ trợ đội bạn.', 26, 'A8');
    sqStmt.run('S2_q1', 'S2', 1, 'Bạn thường tốn bao nhiêu phút để soạn một hoạt động ôn tập tương tác trước buổi học?', 'single', 1,
      JSON.stringify(['Dưới 15 phút', 'Từ 15 đến 45 phút', 'Trên 45 phút', 'Chưa từng làm vì quá mất công']),
      JSON.stringify([3, 11, 8, 4]));
    sqStmt.run('S2_q2', 'S2', 2, 'Nếu có công cụ tạo trò chơi từ bộ câu hỏi sẵn có, tính năng nào bạn cần nhất?', 'multi', 1,
      JSON.stringify(['Kiểm duyệt câu hỏi trước khi phát cho lớp', 'Chơi ngay trên trình duyệt không cần cài ứng dụng', 'Xuất báo cáo câu học viên hay sai']), '[]');
    sqStmt.run('S2_q3', 'S2', 3, 'Chia sẻ 1 lần gần nhất hoạt động ôn tập trên lớp gặp trục trặc:', 'text', 0, '[]', '[]');

    sStmt.run('S3', 'Đăng ký Lịch trực Key Coach (Lead phòng) cho Hackathon Khóa 6', 'Ban Tổ Chức (Điều phối tổng)', 'Key Coach (Lead phòng)', 1, 1,
      'Chọn các khung giờ bạn có thể trực trọn vẹn cả Thứ Sáu và Thứ Bảy để Ban Tổ Chức phân công Key Coach (Lead phòng) xuyên suốt 2 ngày.', 19, 'A1');
    sqStmt.run('S3_q1', 'S3', 1, 'Bạn có thể tham gia trọn vẹn cả 2 buổi Thứ Sáu và Thứ Bảy không?', 'single', 1,
      JSON.stringify(['Có — Đi đủ cả 2 ngày', 'Chỉ đi được chiều Thứ Sáu', 'Chỉ đi được chiều Thứ Bảy']),
      JSON.stringify([14, 2, 3]));
    sqStmt.run('S3_q2', 'S3', 2, 'Mức độ sẵn sàng đảm nhận vai trò Key Coach (Lead phòng) (1 đến 5):', 'rating', 1, '[]', '[]');

    db.prepare('INSERT INTO survey_responses (survey_id, user_id, answers_json) VALUES (?, ?, ?)').run('S1', 'A12', JSON.stringify({ S1_q1: 5, S1_q2: 'Cổng nộp bài & Kiểm tra liên kết' }));

    const cStmt = db.prepare('INSERT INTO contributions (user_id, btc_surveys, peer_surveys, points, tier) VALUES (?, ?, ?, ?, ?)');
    for (const row of [
      ['A8', 1, 4, 6, 'Đóng góp tích cực'],
      ['A9', 1, 3, 5, 'Đóng góp tích cực'],
      ['A12', 1, 2, 4, 'Hoàn thành chuẩn'],
      ['A13', 1, 5, 7, 'Đóng góp tích cực'],
      ['A14', 1, 2, 4, 'Hoàn thành chuẩn'],
      ['A15', 0, 1, 1, 'Cần nhắc hoàn thành']
    ]) cStmt.run(...row);

    /* 8. FAQS */
    const fStmt = db.prepare('INSERT INTO faqs (id, category, pinned, question, answer, updated_label) VALUES (?, ?, ?, ?, ?, ?)');
    for (const f of [
      ['F1', 'Đăng ký Đội & Tài khoản', 1, 'Nhóm có thể gồm 3 người hoặc 5 người được không?',
        'Không. Ban Tổ Chức chốt cố định đúng 4 học viên mỗi đội và cả 4 người phải thuộc cùng một khối lớp (Khối L3A với L3A, Khối L3B với L3B) để đồng đều nguồn lực. Các bạn chưa có nhóm sẽ được Key Coach ghép đủ 4 người trong 30 phút đầu buổi.', '27/11 · Điều phối tổng'],
      ['F2', 'Đăng ký Đội & Tài khoản', 0, 'Thành viên trong đội lấy tài khoản đăng nhập ở đâu để theo dõi tiến trình?',
        'Ngay khi Nhóm trưởng hoàn tất Bước 1 (Đăng ký đội), hệ thống sẽ tự động sinh 4 tài khoản (Tên đăng nhập là Mã học viên + Mật khẩu tạm) trả về màn hình của Nhóm trưởng để gửi vào nhóm chat. Thành viên dùng tài khoản này đăng nhập theo dõi tiến trình và vị trí phòng ngồi.', '27/11 · Điều phối tổng'],
      ['F3', 'Quy định 4 Mốc kiểm tra', 1, 'Sau hạn Mốc 2 (19:30 Thứ Sáu) có được sửa chuẩn "đạt" hoặc đổi Chủ đề không?',
        'Không được đổi Chủ đề và không được sửa ô "Chuẩn đạt bằng số" sau 19:30 Thứ Sáu — hệ thống tự khóa cứng trường này để đảm bảo công bằng. Tuy nhiên, nhóm vẫn có thể cập nhật đường dẫn tài liệu hoặc mô tả khác (hệ thống tự lưu thành Phiên bản mới kèm nhãn Cập nhật sau hạn).', '27/11 · Điều phối tổng'],
      ['F4', 'Quy định 4 Mốc kiểm tra', 0, 'Nếu kết quả kiểm thử Lượt 2 thấp hơn Lượt 1 có bị trừ điểm không?',
        'Không bị trừ điểm! Ban Giám Khảo đánh giá cao tính trung thực và phân tích nguyên nhân rõ ràng. Ngược lại, tự ý chỉnh sửa số liệu hoặc xóa bớt câu bị trượt sẽ bị 0 điểm khối đánh giá.', '28/11 · Điều phối tổng'],
      ['F5', 'Kỹ thuật & Bảo mật khóa kết nối', 1, 'Ban Tổ Chức có cấp khóa kết nối AI không? Đẩy nhầm khóa bí mật lên GitHub có sao không?',
        'Ban Tổ Chức không cấp khóa dùng chung; các đội dùng gói miễn phí hoặc tài khoản nhóm. Tuyệt đối lưu khóa trong tệp .env và thêm vào .gitignore — đẩy khóa bí mật thật hoặc dữ liệu cá nhân thật lên kho mã nguồn công khai sẽ bị trừ 10 điểm.', '27/11 · Điều phối tổng'],
      ['F6', 'Phòng thi, Chấm điểm & Giải thưởng', 0, 'Làm sao biết chiều Thứ Bảy đội mình ngồi Phòng nào, Cụm nào?',
        'Chỉ cần đăng nhập bằng tài khoản Nhóm trưởng hoặc Thành viên đội, vị trí Phòng thi, Cụm thi, Vị trí số thứ tự và cả sơ đồ mặt bằng chỉ rõ bàn ngồi của đội đều hiển thị ngay ở trang đầu tiên.', '28/11 · Điều phối tổng']
    ]) fStmt.run(...f);

    /* 9. VOTING HUB: PEOPLE'S CHOICE + QUICK POLLS */
    const pcStmt = db.prepare('INSERT INTO peoples_choice_candidates (id, team_id, team_name, room_code, track, pitch, base_votes) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const c of [
      ['PC1', 'T1', '4Changlinhngựlâm', 'H209', 'Giáo dục thông minh', 'Biến bộ câu hỏi ôn tập thành trò chơi lớp học tương tác có bước kiểm duyệt của giáo viên.', 112],
      ['PC2', 'T4', 'Sunshine', 'C401', 'Lĩnh vực khác · Thực tế tăng cường', 'Ứng dụng Android dẫn đường thực tế tăng cường trong khuôn viên trường kết hợp trợ lý hỏi đáp.', 124],
      ['PC3', 'T9', 'NhungAnhChang3Chan', 'C401', 'Giao thông & Năng lượng', 'Trợ lý gợi ý trạm sạc xe điện tối ưu theo thời gian thực, độ sẵn sàng và lộ trình di chuyển.', 98],
      ['PC4', 'T2', 'Spiritup', 'H209', 'Du lịch thông minh', 'Lập lịch trình du lịch nhóm tại Đà Lạt tự khớp giờ mở cửa, ngân sách và sở thích từng người.', 87],
      ['PC5', 'T10', 'Phoenix_1', 'H201', 'Du lịch thông minh', 'Trợ lý điều chỉnh lịch trình tham quan tức thời theo dự báo thời tiết và mật độ điểm đến.', 76],
      ['PC6', 'T11', 'Hihihuhu', 'D303', 'Giáo dục thông minh', 'Công cụ hỗ trợ tự ôn luyện theo lỗ hổng kiến thức kèm giải thích từng bước có nguồn trích dẫn.', 69]
    ]) pcStmt.run(...c);
    db.prepare('INSERT INTO peoples_choice_votes (user_id, candidate_id) VALUES (?, ?)').run('A12', 'PC1');
    db.prepare('INSERT INTO peoples_choice_votes (user_id, candidate_id) VALUES (?, ?)').run('A13', 'PC3');

    const qpStmt = db.prepare('INSERT INTO quick_polls (id, title, owner_name, status, deadline) VALUES (?, ?, ?, ?, ?)');
    const qpoStmt = db.prepare('INSERT INTO quick_poll_options (id, poll_id, sort_order, label, base_votes) VALUES (?, ?, ?, ?, ?)');
    qpStmt.run('QP1', 'Khung giờ chụp ảnh lưu niệm toàn khóa & trao giải mong muốn', 'Ban Tổ Chức (Điều phối tổng)', 'Đang mở bình chọn', '16:30 Thứ Bảy');
    qpoStmt.run('QP1_o1', 'QP1', 1, 'Ngay sau khi công bố giải từng phòng (18:00 tại sảnh chính)', 186);
    qpoStmt.run('QP1_o2', 'QP1', 2, 'Gộp lễ trao giải chung tất cả 7 phòng tại hội trường C401 lúc 18:15', 142);
    qpoStmt.run('QP1_o3', 'QP1', 3, 'Chụp ảnh theo từng phòng trước, ghép khung vinh danh trực tuyến', 54);

    qpStmt.run('QP2', 'Chủ đề bài toán bạn muốn Ban Tổ Chức mở rộng thêm cho Hackathon Khóa 6', 'Ban Tổ Chức (Điều phối tổng)', 'Đang mở bình chọn', '20:00 Thứ Bảy');
    qpoStmt.run('QP2_o1', 'QP2', 1, 'Chăm sóc sức khỏe tinh thần & thói quen học tập sinh viên', 158);
    qpoStmt.run('QP2_o2', 'QP2', 2, 'Tự động hóa tác vụ văn phòng & quản lý tài chính cá nhân', 121);
    qpoStmt.run('QP2_o3', 'QP2', 3, 'Môi trường xanh, phân loại rác & tiêu dùng bền vững', 79);
    qpoStmt.run('QP2_o4', 'QP2', 4, 'Giữ nguyên 3 chủ đề trọng tâm hiện tại để tập trung chiều sâu', 43);

    qpStmt.run('QP3', 'Cơ chế nhắc lịch & chống sót thông báo nào hữu ích nhất với bạn?', 'Ban Tổ Chức (Điều phối tổng)', 'Đang mở bình chọn', '20:00 Thứ Bảy');
    qpoStmt.run('QP3_o1', 'QP3', 1, 'Thanh thông báo ghim trên cùng bắt buộc bấm "Tôi đã đọc"', 204);
    qpoStmt.run('QP3_o2', 'QP3', 2, 'Checklist mốc thời gian riêng cho vai trò của tôi kèm nút đi tới màn hình', 176);
    qpoStmt.run('QP3_o3', 'QP3', 3, 'Thông báo tự động nhắc trước hạn nộp 30 phút qua Web + Email', 118);

    /* 10. JUDGE SCORES, MULTI-ROOM FINALS AUDIT, WARROOM & EVENT CONFIG */
    const jsStmt = db.prepare(
      `INSERT INTO judge_scores (judge_user_id, room_code, team_name, pain, ai, eval, pitch, strengths, improvements, private_note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    jsStmt.run('A6', 'H209', '4Changlinhngựlâm', 23, 27, 22, 18,
      'Bài toán rất sát nhu cầu giáo viên, gọi AI thật ổn định, có kiểm duyệt người dùng rõ ràng.',
      'Cần làm rõ thêm phương án giảm độ trễ khi lớp trên 60 học viên truy cập cùng lúc.',
      'Trả lời Q&A tự tin, nắm chắc chi phí mỗi tác vụ.');
    // R2-BG-06: C401 is already finalsLocked=1 so Judge A7 has completed scores for C401 finalists
    jsStmt.run('A7', 'C401', 'Sunshine', 24, 28, 22, 18,
      'Trải nghiệm AR dẫn đường trực quan, đạt 19/20 câu thử và 4/4 từ chối an toàn.',
      'Tối ưu thêm pin và kích thước bộ cài Android khi chạy liên tục trong sự kiện.',
      'Ứng viên nổi bật nhất phòng C401.');
    jsStmt.run('A7', 'C401', 'NhungAnhChang3Chan', 22, 26, 21, 18,
      'Tích hợp dữ liệu trạm sạc và thời tiết trực tiếp tốt, giao diện bản đồ rõ.',
      'Cần thêm phương án dự phòng khi mất kết nối định vị trong tầng hầm.',
      'Điểm kiểm thử vững.');

    const h209Queue = [
      { teamId: 'T1', teamName: '4Changlinhngựlâm', zone: 'Cụm 4', status: 'presenting', durationSec: 0 },
      { teamId: 'T2', teamName: 'Spiritup', zone: 'Cụm 3', status: 'next', durationSec: 0 },
      { teamId: 'T3', teamName: 'Codebusters', zone: 'Cụm 4', status: 'queued', durationSec: 0 }
    ];
    const h209Incidents = [
      { id: 'INC1', time: '14:05', severity: 'Trung bình', note: 'Dây HDMI bàn đầu hơi lỏng, đã thay dây dự phòng.', status: 'Đã xử lý' }
    ];
    db.prepare(
      `INSERT INTO room_warroom_state (room_code, tie_mode, tie_applied_by, tie_applied_at, stage_revealed, queue_json, timer_stage, timer_seconds, timer_running, incidents_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run('H209', 'wildcard', 'Trần Hoàng Hà', '15:55 · T7 29/11', 1, JSON.stringify(h209Queue), 2, 272, 0, JSON.stringify(h209Incidents));

    const faStmt = db.prepare('INSERT INTO finals_audit_ballots (room_code, voter_name, voter_role, is_judge, score_team1, score_team2, flag_note, excluded, reason, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    for (const b of [
      ['D305', 'Key Coach Nguyễn Văn An', 'Ban Giám Khảo (60%)', 1, 20, 23, 'Chấm thang ~25 điểm (lệch chuẩn 100)', 0, '', '', ''],
      ['D305', 'Nhóm trưởng đội Vinyl', 'Đội Chung kết (40%)', 0, null, 25, 'Đã tự động ẩn điểm bầu đội nhà', 0, '', '', ''],
      ['D305', 'Nhóm trưởng đội LE', 'Đội Chung kết (40%)', 0, 0, null, 'Cảnh báo chấm 0 điểm đối thủ', 0, '', '', ''],
      ['D305', 'Nhóm trưởng đội ToiYeuVingroup', 'Đội bổ sung chấm chéo (40%)', 0, 24, 26, 'Phiếu hợp lệ', 0, '', '', ''],
      ['D305', 'Nhóm trưởng đội 419', 'Đội bổ sung chấm chéo (40%)', 0, 30, 0, 'Cảnh báo chấm 0 điểm đối thủ', 0, '', '', ''],
      ['D305', 'Nhóm trưởng đội LeDinhVuDo', 'Ngoài danh sách được chấm', 0, 95, 90, 'Lệch thang 100 điểm & ngoài danh sách', 1, 'Lệch thang 100 điểm và ngoài danh sách chấm', 'Lê Thiên Khang', '17:20 · T7 29/11'],
      ['H209', 'Tiến sĩ Nguyễn Minh Đức', 'Ban Giám Khảo (60%)', 1, 90, 84, 'Phiếu hợp lệ', 0, '', '', ''],
      ['H209', 'Nhóm trưởng đội 4Changlinhngựlâm', 'Đội Chung kết (40%)', 0, null, 82, 'Đã tự động ẩn điểm bầu đội nhà', 0, '', '', ''],
      ['H209', 'Nhóm trưởng đội Spiritup', 'Đội Chung kết (40%)', 0, 88, null, 'Đã tự động ẩn điểm bầu đội nhà', 0, '', '', ''],
      ['H209', 'Nhóm trưởng đội Codebusters', 'Đội Chung kết (40%)', 0, 86, 80, 'Phiếu hợp lệ', 0, '', '', ''],
      ['C401', 'Tiến sĩ Phạm Lan Anh', 'Ban Giám Khảo (60%)', 1, 92, 87, 'Phiếu hợp lệ', 0, '', '', ''],
      ['C401', 'Nhóm trưởng đội Sunshine', 'Đội Chung kết (40%)', 0, null, 85, 'Đã tự động ẩn điểm bầu đội nhà', 0, '', '', ''],
      ['C401', 'Nhóm trưởng đội NhungAnhChang3Chan', 'Đội Chung kết (40%)', 0, 89, null, 'Đã tự động ẩn điểm bầu đội nhà', 0, '', '', '']
    ]) faStmt.run(...b);

    for (const [rc, lk, by, at] of [
      ['C401', 1, 'Lê Thiên Khang', '17:35 · T7 29/11'],
      ['H209', 0, '', ''], ['H210', 0, '', ''], ['H201', 0, '', ''],
      ['D303', 0, '', ''], ['D304', 0, '', ''], ['D305', 0, '', '']
    ]) {
      db.prepare('INSERT INTO finals_room_locks (room_code, locked, locked_by, locked_at) VALUES (?, ?, ?, ?)').run(rc, lk, by, at);
    }

    // Seed activation tokens for unactivated users so activation links work out of the box (R2-KH-01)
    const tokStmt = db.prepare('INSERT OR IGNORE INTO activation_tokens (token, user_id, expires_at) VALUES (?, ?, ?)');
    const expIso = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    for (const u of db.prepare('SELECT id FROM users WHERE last_login_at IS NULL').all()) {
      tokStmt.run('act_' + u.id.toLowerCase() + '_k5demo', u.id, expIso);
    }

    // Milestone review sample from Zone Coach for T1
    db.prepare(
      `INSERT INTO milestone_reviews (team_id, milestone_code, status, comment, reviewer_name, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run('T1', 'M3', 'Đạt', 'Bằng chứng 22 giáo viên rất rõ, video 30 giây chạy AI thật mượt. Nhớ bổ sung chi phí mỗi tác vụ ở Mốc 4.', 'Đặng Trần Đạt', '10:15 · T7 29/11');
    db.prepare(
      `INSERT INTO hard_gate_logs (team_id, gate_index, checked, actor_name, reason, created_at)
       VALUES ('T1', 0, 1, 'Đặng Trần Đạt', 'Đã xem video chạy trực tiếp', '14:15 · T7 29/11'),
              ('T1', 1, 1, 'Đặng Trần Đạt', 'Đủ 22 phản hồi người dùng', '14:16 · T7 29/11'),
              ('T1', 2, 1, 'Đặng Trần Đạt', '30 câu thử đạt 83,3%', '14:16 · T7 29/11'),
              ('T1', 3, 1, 'Đặng Trần Đạt', 'Đã kiểm tra link công khai', '14:17 · T7 29/11')`
    ).run();

    // Event Timeline & Voting Config
    const cfgStmt = db.prepare('INSERT INTO event_config (key, value) VALUES (?, ?)');
    for (const [k, v] of [
      ['event_name', 'Mini Hackathon AI Khóa 5'],
      ['event_dates', '28–29/11/2026'],
      ['current_stage', '4'],
      ['stage_label', 'Chặng 4 · Theo dõi 4 Mốc & Chuẩn bị Vòng 2'],
      ['next_milestone', 'Mốc 4 · Khóa sổ Slide & Video'],
      ['next_deadline_label', 'Thứ Bảy 29/11 · 14:30'],
      ['peoples_choice_blind', '1'],
      ['peoples_choice_deadline', 'Thứ Bảy 29/11 · 17:15'],
      ['ballot_deadline', 'Thứ Bảy 29/11 · 16:30']
    ]) cfgStmt.run(k, v);

    /* 11. ROLE-SPECIFIC TIMELINE CHECKLISTS (ALL 6 ROLES) */
    const clStmt = db.prepare(
      `INSERT INTO role_checklist_items (id, role_key, sort_order, day_label, time_label, title, description, default_done, target_page, target_label)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const checklists = [
      // Admin
      ['ad1', 'admin', 1, 'Thứ Sáu', '13:30', 'Cấp đủ tài khoản Nhân sự & mở cổng đăng ký đội', 'Xác nhận tài khoản Key Coach, Giảng viên và mở Bước 1 cho 672 học viên.', 1, 'admin-accounts', 'Quản lý Tài khoản'],
      ['ad2', 'admin', 2, 'Thứ Sáu', '16:30', 'Xử lý xung đột đăng ký trùng Mã học viên & đổi Nhóm trưởng', 'Rà soát toàn bộ danh sách đội, gỡ các ca trùng mã hoặc thiếu chữ số trước hạn Mốc 1.', 1, 'admin-teams', 'Gỡ xung đột đội'],
      ['ad3', 'admin', 3, 'Thứ Sáu', '22:00', 'Cân bằng sức chứa 7 phòng & phát thông báo bắt buộc đọc', 'Kiểm tra giới hạn ghế an toàn theo hình dạng từng phòng và theo dõi tỷ lệ xác nhận đọc.', 0, 'admin-rooms', 'Sơ đồ & Cân phòng'],
      ['ad4', 'admin', 4, 'Thứ Bảy', '14:30', 'Giám sát khóa sổ Mốc 4 & kiểm tra 4 điều kiện xét giải', 'Đảm bảo các đội ứng viên Chung kết đều có Slide PDF, Video dự phòng và 4/4 điều kiện.', 0, 'admin-checkpoints', 'Giám sát 4 Mốc'],
      ['ad5', 'admin', 5, 'Thứ Bảy', '17:15', 'Kiểm toán chéo phiếu Vòng 2 & chốt kết quả 7 phòng', 'Rà soát cờ lệch thang điểm, phiếu tự bầu và xác nhận bảng vinh danh trước khi chiếu.', 0, 'admin-finals', 'Kiểm toán Vòng 2'],
      ['ad6', 'admin', 6, 'Thứ Bảy', '18:30', 'Xuất Hồ sơ Truyền thông & tổng hợp Báo cáo Chất lượng', 'Xuất bảng điểm cộng, báo cáo đội đạt giải và chốt danh sách cải thiện cho Khóa 6.', 0, 'quality-insights', 'Trực quan Chất lượng'],
      // Room Lead
      ['rl1', 'room-lead', 1, 'Thứ Sáu', '14:00', 'Kiểm tra sơ đồ 6 cụm Phòng H209, máy chiếu & dây HDMI', 'Đặt bảng đánh số Cụm 1 đến Cụm 6 đúng mặt bằng và giữ đủ 20 ghế dự phòng.', 1, 'rl-floor', 'Sơ đồ Phòng H209'],
      ['rl2', 'room-lead', 2, 'Thứ Sáu', '19:30', 'Đốc thúc 33 đội chốt Mốc 2 trước giờ khóa chuẩn đạt', 'Nhắc các đội trong phòng khóa cứng ô chuẩn đạt bằng số trước hạn Mốc 2.', 1, 'rl-gates', 'Soát 4 Mốc'],
      ['rl3', 'room-lead', 3, 'Thứ Bảy', '14:30', 'Xác nhận 4 điều kiện bắt buộc xét giải cho đội vào Vòng 2', 'Mở khung xem trước kiểm tra nhanh Slide PDF và Video dự phòng không bị lỗi quyền truy cập.', 0, 'rl-gates', 'Duyệt 4 điều kiện'],
      ['rl4', 'room-lead', 4, 'Thứ Bảy', '15:50', 'Điều hành đồng hồ 3 chặng & chốt phương án hòa điểm Cụm 4', 'Thống nhất với Giảng viên trên kênh nội bộ về suất đặc cách cho 4Changlinhngựlâm và Codebusters.', 0, 'rl-warroom', 'Đồng hồ & Hòa điểm'],
      ['rl5', 'room-lead', 5, 'Thứ Bảy', '17:45', 'Bật màn hình Máy chiếu Sân khấu 16:9 & công bố 3 giải', 'Hé lộ tuần tự Giải Ba → Giải Nhì → Giải Nhất, đảm bảo ẩn toàn bộ dữ liệu nhạy cảm.', 0, 'rl-stage', 'Màn hình Sân khấu'],
      // Zone Coach
      // (zone-coach role removed — Key Coach / room-lead owns the room)
      // Judge
      ['jg1', 'judge', 1, 'Thứ Bảy', '14:30', 'Kiểm tra tài khoản chấm & danh sách đội Chung kết Phòng H209', 'Xác nhận đọc thông báo thang chấm chuẩn 100 điểm từ Ban Tổ Chức.', 1, 'comm-hub', 'Kênh Nội bộ'],
      ['jg2', 'judge', 2, 'Thứ Bảy', '15:15', 'Xem trước Slide PDF & Video dự phòng của các đội vào Vòng 2', 'Đọc nhanh chỉ số kiểm thử Lượt 1 → 2 và chi phí mỗi tác vụ ngay trên bàn chấm.', 0, 'judge-desk', 'Bàn Chấm thi'],
      ['jg3', 'judge', 3, 'Thứ Bảy', '16:00', 'Nghe thuyết trình & đặt câu hỏi thử tình huống khó (3 phút/đội)', 'Kiểm chứng tính trung thực của hệ thống gọi AI thật và cách xử lý lỗi biên.', 0, 'judge-desk', 'Bàn Chấm thi'],
      ['jg4', 'judge', 4, 'Thứ Bảy', '17:10', 'Lưu đủ phiếu chấm thang 100 điểm cho toàn bộ đội Chung kết', 'Đảm bảo trạng thái "Đã lưu" cho tất cả đội để hệ thống tính 60% điểm Ban Giám Khảo.', 0, 'judge-desk', 'Chấm phiếu 100 điểm'],
      ['jg5', 'judge', 5, 'Thứ Bảy', '17:45', 'Xác nhận kết quả vinh danh & góp ý chất lượng sau cuộc thi', 'Trao giải trực tiếp tại phòng thi và hoàn thành phiếu góp ý ngắn cho Khóa 6.', 0, 'survey-hub', 'Khảo sát Chất lượng'],
      // Leader
      ['ld1', 'leader', 1, 'Thứ Sáu', '15:00', 'Bước 1: Đăng ký 4 thành viên & gửi tài khoản vào nhóm chat', 'Nhập đúng Mã học viên 4 thành viên, sao chép mật khẩu tạm gửi cả nhóm vào theo dõi.', 1, 'leader-register', 'Đăng ký & Tài khoản'],
      ['ld2', 'leader', 2, 'Thứ Sáu', '17:00', 'Mốc 1: Chốt ý tưởng, Chủ đề & liên kết kho mã nguồn GitHub', 'Mô tả bài toán bằng ngôn ngữ người dùng thực tế, tuyệt đối không để lộ khóa API.', 1, 'leader-checkpoints', 'Cập nhật Mốc 1'],
      ['ld3', 'leader', 3, 'Thứ Sáu', '19:30', 'Mốc 2: Nộp thiết kế & khóa cứng Chuẩn đạt bằng số', 'Kiểm tra thật kỹ ô Chuẩn đạt bằng số trước khi hệ thống tự động khóa sau 19:30.', 1, 'leader-checkpoints', 'Cập nhật Mốc 2'],
      ['ld4', 'leader', 4, 'Thứ Bảy', '10:00', 'Mốc 3: Nộp bằng chứng người dùng & Video 30 giây gọi AI thật', 'Tải kết quả kiểm thử Lượt 1 và chia sẻ khảo sát để nhờ học viên ngoài nhóm kiểm chứng.', 1, 'leader-checkpoints', 'Cập nhật Mốc 3'],
      ['ld5', 'leader', 5, 'Thứ Bảy', '14:30', 'Mốc 4: Tải Slide PDF, Video dự phòng & rà 4 điều kiện xét giải', 'Dán liên kết và kiểm tra khung xem trước hiển thị tốt để Ban Giám Khảo mở không bị lỗi.', 0, 'leader-media', 'Slide & Video'],
      ['ld6', 'leader', 6, 'Thứ Bảy', '15:30', 'Vòng Cụm: Chấm Quỹ 100 điểm & Bình chọn Đội được yêu thích', 'Chia đủ 100 điểm cho các đội cùng Cụm (khóa đội nhà) và dùng 1 phiếu Giải Đội Được Yêu Thích Nhất.', 0, 'voting-hub', 'Trung tâm Bình chọn'],
      // Member
      ['mb1', 'member', 1, 'Thứ Sáu', '15:15', 'Đăng nhập bằng Mã học viên & kiểm tra thông tin đội', 'Xác nhận đúng tên đội, đúng Mã học viên và đúng khối lớp.', 1, 'member-progress', 'Tiến trình đội'],
      ['mb2', 'member', 2, 'Thứ Sáu', '15:30', 'Xem vị trí Phòng thi & Cụm ngồi trên sơ đồ chỗ ngồi', 'Nắm rõ khu vực bàn ngồi và tên Key Coach (Lead phòng) phụ trách.', 1, 'member-progress', 'Sơ đồ chỗ ngồi'],
      ['mb3', 'member', 3, 'Thứ Bảy', '10:00', 'Điền khảo sát kiểm chứng giúp đội bạn để tích điểm đóng góp', 'Mỗi lượt góp ý chân thực cho sản phẩm đội khác được ghi nhận tự động +1 điểm đóng góp.', 0, 'survey-hub', 'Khảo sát & Đóng góp'],
      ['mb4', 'member', 4, 'Thứ Bảy', '14:15', 'Kiểm tra lại Slide trình chiếu & Video dự phòng của nhóm', 'Mở khung xem trước đảm bảo đường dẫn công khai, không thiếu trang trước khi chốt Mốc 4.', 0, 'member-media', 'Xem Slide & Video'],
      ['mb5', 'member', 5, 'Thứ Bảy', '16:45', 'Bình chọn Đội Được Yêu Thích Nhất & gửi Khảo sát cuối buổi', 'Dùng 1 phiếu cá nhân bình chọn sản phẩm ấn tượng nhất (ngoài đội mình) và góp ý cho Khóa 6.', 0, 'voting-hub', 'Bình chọn Cộng đồng']
    ];
    for (const c of checklists) clStmt.run(...c);

    /* 12. QUALITY INSIGHTS & IMPROVEMENT BOARD */
    const qpPillarStmt = db.prepare('INSERT INTO quality_pillars (id, sort_order, name, score, responses, delta_label) VALUES (?, ?, ?, ?, ?, ?)');
    for (const p of [
      ['P1', 1, 'Hỗ trợ từ Key Coach (Lead phòng)', 4.7, 578, '+0,5 so với chuẩn'],
      ['P2', 2, 'Độ rõ ràng của đề bài & 4 Mốc kiểm tra', 4.6, 578, '+0,4 so với chuẩn'],
      ['P3', 3, 'Không khí thi đấu, công bằng chấm & giải thưởng', 4.5, 578, '+0,3 so với chuẩn'],
      ['P4', 4, 'Cổng nộp bài, xem trước & liên lạc chống sót tin', 3.9, 578, 'Dưới chuẩn 4,2 · Ưu tiên nâng cấp'],
      ['P5', 5, 'Sơ đồ chia phòng, cân bằng chỗ ngồi & hậu cần', 3.8, 578, 'Dưới chuẩn 4,2 · Ưu tiên nâng cấp']
    ]) qpPillarStmt.run(...p);

    const rqStmt = db.prepare('INSERT INTO room_quality_scores (room_code, teams_count, score, note) VALUES (?, ?, ?, ?)');
    for (const rq of [
      ['H201', 17, 4.7, 'Không gian chữ U mở, trao đổi rất thuận tiện'],
      ['H209', 33, 4.6, 'Chia 6 cụm rõ ràng, xử lý hòa điểm Cụm 4 hợp lý'],
      ['H210', 33, 4.5, 'Tiến độ đồng đều, ít lỗi kỹ thuật máy chiếu'],
      ['D303', 12, 4.5, 'Phòng nhỏ gọn, Key Coach theo sát từng đội'],
      ['D304', 12, 4.4, 'Ổn định, đề xuất thêm ổ cắm điện giữa phòng'],
      ['D305', 13, 4.1, 'Mất 15 phút kiểm toán lại phiếu chấm nhầm thang điểm'],
      ['C401', 48, 3.9, 'Hội trường quá đông (192 học viên), hơi ồn lúc chấm Cụm']
    ]) rqStmt.run(...rq);

    const impStmt = db.prepare('INSERT INTO improvement_actions (id, category, mentions, priority, theme, quote, action_plan, assignee, due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    for (const imp of [
      ['IMP1', 'Liên lạc & Chống sót tin', 148, 'Cao',
        'Tin nhắn trong nhóm chat bị trôi, nhiều đội bỏ sót thông báo đổi phòng và không rõ mốc kế tiếp cần làm gì',
        '"Nhóm Zalo nhảy hơn 200 tin trong buổi tối nên sáng Thứ Bảy nhóm em suýt ngồi nhầm phòng cũ và quên giờ chốt Mốc 3."',
        'Triển khai thanh thông báo bắt buộc xác nhận đọc, bảng theo dõi người chưa đọc và danh sách việc theo mốc giờ riêng cho từng vai trò.',
        'Lê Thiên Khang', '05/12/2026', 'Đã xử lý trong HackOS 4.0'],
      ['IMP2', 'Nộp bài & Kỹ thuật', 134, 'Cao',
        'Gửi nhầm quyền truy cập Google Drive/Slide và nhập trùng Mã học viên khi đăng ký bằng biểu mẫu rời',
        '"Gần sát giờ thuyết trình mới phát hiện link Slide chưa bật quyền xem công khai, phải chạy đi gửi lại rất gấp."',
        'Tích hợp khung xem trước Slide/Video trực tiếp ngay khi dán link và tự sinh 4 tài khoản thành viên có kiểm tra trùng mã.',
        'Đặng Trần Đạt', '05/12/2026', 'Đã xử lý trong HackOS 4.0'],
      ['IMP3', 'Phòng thi & Hậu cần', 118, 'Cao',
        'Phòng C401 quá đông (48 đội), tiếng ồn lớn khi các cụm thuyết trình song song và thiếu ổ cắm điện khu cuối hội trường',
        '"Cụm 6 và Cụm 7 ngồi gần nhau trong C401 nên lúc trình bày Vòng 1 khá khó nghe câu hỏi phản biện."',
        'Giới hạn trần tối đa 36 đội cho C401, tách phần dư sang thêm 1 phòng phụ và bổ sung 12 dây nối điện dài.',
        'Lê Đức Hùng', '15/01/2027', 'Đưa vào kế hoạch Khóa 6'],
      ['IMP4', 'Chấm điểm & Bình chọn', 96, 'Cao',
        'Lệch thang chấm Vòng 2 tại phòng nhỏ và học viên muốn có thêm giải Bình chọn Cộng đồng',
        '"Có nhiều sản phẩm rất thú vị ở phòng khác mà học viên muốn được bình chọn giải Đội được yêu thích nhất toàn khóa."',
        'Khóa chuẩn 1 phiếu chấm 100 điểm thống nhất toàn hệ thống và bổ sung Trung tâm Bình chọn (Đội yêu thích + Bình chọn nhanh).',
        'Lê Thiên Khang', '05/12/2026', 'Đã xử lý trong HackOS 4.0'],
      ['IMP5', 'Phòng thi & Hậu cần', 72, 'Trung bình',
        'Cần bảng chỉ dẫn cứng dán tên Cụm 1–7 rõ hơn ngoài cửa phòng và lịch nghỉ giải lao 15 phút giữa Vòng 1 và Vòng 2',
        '"Giữa Vòng Cụm và Chung kết phòng hơi sát giờ nên các đội vào Vòng 2 chưa kịp chỉnh lại micro và cắm máy."',
        'In sẵn sơ đồ phòng từ HackOS dán tại cửa và chèn khoảng đệm 15 phút chuyển đổi giữa Vòng 1 và Vòng 2.',
        'Trần Hoàng Hà', '15/01/2027', 'Đưa vào kế hoạch Khóa 6'],
      ['IMP6', 'Liên lạc & Chống sót tin', 54, 'Trung bình',
        'Bổ sung bản hướng dẫn ngắn 1 trang dành riêng cho Giảng viên chấm thi vào sáng Thứ Bảy',
        '"Nếu có danh sách 5 việc cần làm kèm mốc giờ cụ thể ngay khi đăng nhập thì Giảng viên sẽ nắm quy trình trong 1 phút."',
        'Kích hoạt danh sách việc riêng cho vai trò Giảng viên chấm thi và gửi nhắc tự động 60 phút trước giờ Vòng 2.',
        'Nguyễn Quang Anh', '20/01/2027', 'Chờ duyệt']
    ]) impStmt.run(...imp);
  });

  const stats = {
    rooms: db.prepare('SELECT COUNT(*) AS c FROM rooms').get().c,
    teams: db.prepare('SELECT COUNT(*) AS c FROM teams').get().c,
    users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
    milestones: db.prepare('SELECT COUNT(*) AS c FROM team_milestones').get().c,
    messages: db.prepare('SELECT COUNT(*) AS c FROM messages').get().c,
    mandatoryAnnouncements: db.prepare('SELECT COUNT(*) AS c FROM mandatory_announcements').get().c,
    surveys: db.prepare('SELECT COUNT(*) AS c FROM surveys').get().c,
    faqs: db.prepare('SELECT COUNT(*) AS c FROM faqs').get().c,
    checklists: db.prepare('SELECT COUNT(*) AS c FROM role_checklist_items').get().c,
    improvements: db.prepare('SELECT COUNT(*) AS c FROM improvement_actions').get().c
  };
  return stats;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = openDatabase();
  const stats = seedDatabase(db, { reset: true, includeRealK5Csv: true });
  console.log('Seeded HackOS 4.0 SQLite database successfully:', JSON.stringify(stats, null, 2));
  db.close();
}
