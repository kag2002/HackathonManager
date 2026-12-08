PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS rooms (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cohort TEXT NOT NULL,
  shape TEXT NOT NULL CHECK(shape IN ('clusters', 'auditorium', 'square2', 'ushape', 'circle', 'custom')),
  total_seats INTEGER NOT NULL CHECK(total_seats >= 20),
  buffer_seats INTEGER NOT NULL CHECK(buffer_seats >= 0),
  students_per_team INTEGER NOT NULL DEFAULT 4 CHECK(students_per_team >= 1),
  zone_count INTEGER NOT NULL CHECK(zone_count >= 1 AND zone_count <= 20),
  lead_coach_name TEXT NOT NULL,
  awards_quota INTEGER NOT NULL DEFAULT 1,
  layout_json TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS room_zones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
  zone_index INTEGER NOT NULL,
  zone_name TEXT NOT NULL,
  coach_name TEXT NOT NULL,
  UNIQUE(room_code, zone_index)
);

CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  cohort TEXT NOT NULL,
  room_code TEXT NOT NULL REFERENCES rooms(code),
  zone_name TEXT NOT NULL,
  slot_label TEXT NOT NULL DEFAULT 'Vị trí 1',
  track TEXT NOT NULL DEFAULT 'Chủ đề A · Giáo dục',
  leader_name TEXT NOT NULL,
  leader_student_id TEXT NOT NULL,
  member2_name TEXT NOT NULL DEFAULT '',
  member2_student_id TEXT NOT NULL DEFAULT '',
  member3_name TEXT NOT NULL DEFAULT '',
  member3_student_id TEXT NOT NULL DEFAULT '',
  member4_name TEXT NOT NULL DEFAULT '',
  member4_student_id TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Hợp lệ' CHECK(status IN ('Hợp lệ', 'Cần xử lý')),
  severity TEXT NOT NULL DEFAULT 'success' CHECK(severity IN ('success', 'warn', 'danger')),
  diagnostic_note TEXT NOT NULL DEFAULT '',
  product_tagline TEXT NOT NULL DEFAULT '',
  checked_in INTEGER NOT NULL DEFAULT 0 CHECK(checked_in IN (0, 1)),
  coach_note TEXT NOT NULL DEFAULT '',
  calling_coach INTEGER NOT NULL DEFAULT 0 CHECK(calling_coach IN (0, 1)),
  calling_reason TEXT NOT NULL DEFAULT '',
  is_finalist INTEGER NOT NULL DEFAULT 0 CHECK(is_finalist IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  login_id TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  temp_password_hint TEXT NOT NULL DEFAULT '',
  role_key TEXT NOT NULL CHECK(role_key IN ('admin', 'room-lead', 'judge', 'leader', 'member')),
  role_label TEXT NOT NULL,
  group_label TEXT NOT NULL,
  room_code TEXT NOT NULL DEFAULT 'Toàn sự kiện',
  zone_label TEXT NOT NULL DEFAULT '',
  team_id TEXT REFERENCES teams(id) ON DELETE SET NULL,
  scope_text TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1)),
  last_login_at TEXT,
  must_change_password INTEGER NOT NULL DEFAULT 0 CHECK(must_change_password IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  impersonated_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  allow_impersonate_write INTEGER NOT NULL DEFAULT 0 CHECK(allow_impersonate_write IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS impersonation_audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK(action IN ('start', 'stop', 'enable_write', 'disable_write', 'reveal_password', 'reset_password')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS team_milestones (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  code TEXT NOT NULL CHECK(code IN ('M1', 'M2', 'M3', 'M4')),
  name TEXT NOT NULL,
  deadline TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 4,
  status TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  locked_fields_json TEXT NOT NULL DEFAULT '[]',
  data_json TEXT NOT NULL DEFAULT '{}',
  hard_gates_json TEXT NOT NULL DEFAULT '[false,false,false,false]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(team_id, code)
);

CREATE TABLE IF NOT EXISTS milestone_revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  milestone_id TEXT NOT NULL REFERENCES team_milestones(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  actor_name TEXT NOT NULL,
  note TEXT NOT NULL,
  is_late INTEGER NOT NULL DEFAULT 0,
  snapshot_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS milestone_reviews (
  team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  milestone_code TEXT NOT NULL CHECK(milestone_code IN ('M1', 'M2', 'M3', 'M4')),
  status TEXT NOT NULL DEFAULT 'Chờ duyệt' CHECK(status IN ('Chờ duyệt', 'Đạt', 'Cần sửa')),
  comment TEXT NOT NULL DEFAULT '',
  reviewer_name TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY(team_id, milestone_code)
);

CREATE TABLE IF NOT EXISTS hard_gate_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  gate_index INTEGER NOT NULL,
  checked INTEGER NOT NULL CHECK(checked IN (0, 1)),
  actor_name TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL CHECK(channel IN ('student-coach', 'coach-judge', 'peer-students', 'announcements')),
  sender_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  sender_name TEXT NOT NULL,
  sender_role_text TEXT NOT NULL,
  tag TEXT NOT NULL,
  status TEXT NOT NULL,
  body TEXT NOT NULL,
  promoted_to_faq INTEGER NOT NULL DEFAULT 0,
  created_label TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS message_replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  message_id TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_label TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS mandatory_announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  scope_label TEXT NOT NULL,
  target_roles_json TEXT NOT NULL,
  deadline_label TEXT NOT NULL DEFAULT '',
  urgency TEXT NOT NULL DEFAULT 'important' CHECK(urgency IN ('normal', 'important', 'urgent')),
  created_label TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS announcement_acks (
  announcement_id TEXT NOT NULL REFERENCES mandatory_announcements(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  acknowledged_at TEXT,
  acknowledged_label TEXT,
  reminder_count INTEGER NOT NULL DEFAULT 0,
  last_reminded_at TEXT,
  PRIMARY KEY(announcement_id, user_id)
);

CREATE TABLE IF NOT EXISTS surveys (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  audience TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 1,
  active INTEGER NOT NULL DEFAULT 1,
  is_btc INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  base_responses INTEGER NOT NULL DEFAULT 0,
  created_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS survey_questions (
  id TEXT PRIMARY KEY,
  survey_id TEXT NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  text TEXT NOT NULL,
  q_type TEXT NOT NULL CHECK(q_type IN ('rating', 'single', 'multi', 'text')),
  required INTEGER NOT NULL DEFAULT 0,
  options_json TEXT NOT NULL DEFAULT '[]',
  base_stats_json TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS survey_responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  survey_id TEXT NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  answers_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(survey_id, user_id)
);

CREATE TABLE IF NOT EXISTS contributions (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  btc_surveys INTEGER NOT NULL DEFAULT 0,
  peer_surveys INTEGER NOT NULL DEFAULT 0,
  points INTEGER NOT NULL DEFAULT 0,
  tier TEXT NOT NULL DEFAULT 'Cần nhắc hoàn thành',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS faqs (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  updated_label TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS faq_feedback (
  faq_id TEXT NOT NULL REFERENCES faqs(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  helpful INTEGER NOT NULL CHECK(helpful IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY(faq_id, user_id)
);

CREATE TABLE IF NOT EXISTS peoples_choice_candidates (
  id TEXT PRIMARY KEY,
  team_id TEXT REFERENCES teams(id) ON DELETE SET NULL,
  team_name TEXT NOT NULL,
  room_code TEXT NOT NULL,
  track TEXT NOT NULL,
  pitch TEXT NOT NULL,
  base_votes INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS peoples_choice_votes (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  candidate_id TEXT NOT NULL REFERENCES peoples_choice_candidates(id) ON DELETE CASCADE,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS quick_polls (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Đang mở bình chọn',
  deadline TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS quick_poll_options (
  id TEXT PRIMARY KEY,
  poll_id TEXT NOT NULL REFERENCES quick_polls(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  label TEXT NOT NULL,
  base_votes INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS quick_poll_votes (
  poll_id TEXT NOT NULL REFERENCES quick_polls(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  option_id TEXT NOT NULL REFERENCES quick_poll_options(id) ON DELETE CASCADE,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY(poll_id, user_id)
);

CREATE TABLE IF NOT EXISTS cluster_ballots (
  team_id TEXT PRIMARY KEY REFERENCES teams(id) ON DELETE CASCADE,
  submitted_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  allocations_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS judge_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  judge_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  room_code TEXT NOT NULL REFERENCES rooms(code),
  team_name TEXT NOT NULL,
  pain INTEGER NOT NULL CHECK(pain >= 0 AND pain <= 25),
  ai INTEGER NOT NULL CHECK(ai >= 0 AND ai <= 30),
  eval INTEGER NOT NULL CHECK(eval >= 0 AND eval <= 25),
  pitch INTEGER NOT NULL CHECK(pitch >= 0 AND pitch <= 20),
  strengths TEXT NOT NULL DEFAULT '',
  improvements TEXT NOT NULL DEFAULT '',
  private_note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(judge_user_id, room_code, team_name)
);

CREATE TABLE IF NOT EXISTS finals_audit_ballots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_code TEXT NOT NULL,
  voter_name TEXT NOT NULL,
  voter_role TEXT NOT NULL,
  is_judge INTEGER NOT NULL DEFAULT 0,
  score_team1 REAL,
  score_team2 REAL,
  flag_note TEXT NOT NULL,
  excluded INTEGER NOT NULL DEFAULT 0,
  reason TEXT NOT NULL DEFAULT '',
  updated_by TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS finals_room_locks (
  room_code TEXT PRIMARY KEY REFERENCES rooms(code) ON DELETE CASCADE,
  locked INTEGER NOT NULL DEFAULT 0 CHECK(locked IN (0, 1)),
  locked_by TEXT NOT NULL DEFAULT '',
  locked_at TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS role_checklist_items (
  id TEXT PRIMARY KEY,
  role_key TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  day_label TEXT NOT NULL,
  time_label TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  default_done INTEGER NOT NULL DEFAULT 0,
  target_page TEXT NOT NULL,
  target_label TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_checklist_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES role_checklist_items(id) ON DELETE CASCADE,
  done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY(user_id, item_id)
);

CREATE TABLE IF NOT EXISTS quality_pillars (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  name TEXT NOT NULL,
  score REAL NOT NULL,
  responses INTEGER NOT NULL,
  delta_label TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS room_quality_scores (
  room_code TEXT PRIMARY KEY,
  teams_count INTEGER NOT NULL,
  score REAL NOT NULL,
  note TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS improvement_actions (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  mentions INTEGER NOT NULL DEFAULT 1,
  priority TEXT NOT NULL CHECK(priority IN ('Cao', 'Trung bình')),
  theme TEXT NOT NULL,
  quote TEXT NOT NULL,
  action_plan TEXT NOT NULL,
  assignee TEXT NOT NULL DEFAULT '',
  due_date TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK(status IN ('Chờ duyệt', 'Đưa vào kế hoạch Khóa 6', 'Đã xử lý trong HackOS 4.0')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS activation_tokens (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_personal_tasks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS finals_audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_code TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  actor_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS room_warroom_state (
  room_code TEXT PRIMARY KEY REFERENCES rooms(code) ON DELETE CASCADE,
  tie_mode TEXT NOT NULL DEFAULT 'wildcard',
  tie_applied_by TEXT NOT NULL DEFAULT '',
  tie_applied_at TEXT NOT NULL DEFAULT '',
  stage_revealed INTEGER NOT NULL DEFAULT 0,
  queue_json TEXT NOT NULL DEFAULT '[]',
  timer_stage INTEGER NOT NULL DEFAULT 2,
  timer_seconds INTEGER NOT NULL DEFAULT 300,
  timer_running INTEGER NOT NULL DEFAULT 0 CHECK(timer_running IN (0, 1)),
  timer_started_at INTEGER NOT NULL DEFAULT 0,
  incidents_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS event_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teams_room ON teams(room_code);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role_key);
CREATE INDEX IF NOT EXISTS idx_messages_channel ON messages(channel);
CREATE INDEX IF NOT EXISTS idx_revisions_ms ON milestone_revisions(milestone_id);
