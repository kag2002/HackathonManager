# SPEC-01 · Kiến trúc Hệ thống, Cơ sở dữ liệu & Bảo mật (HackOS 4.0)

> **Trạng thái:** Approved Baseline cho xây dựng thực tế (Spec-Driven Development)  
> **Thư mục triển khai:** `hackos-app/`  
> **Runtime:** Node.js 24 LTS (`node:sqlite` SQLite WAL · `node:http` · `node:crypto` · `node:test`) — Không phụ thuộc gói bên ngoài dễ hỏng khi cài đặt, dễ đóng gói Docker hoặc triển khai máy chủ nội bộ.

---

## 1. Kiến trúc Tổng thể

```
┌──────────────────────────────────────────────────────────────────────┐
│  Frontend SPA (public/index.html, styles.css, app.js)                │
│  - Anti-AI-Slop UI (Deep Teal #0F766E, Bricolage + Be Vietnam Pro)   │
│  - Safe DOM API (0 innerHTML, 0 emoji, 0 purple, 0 animate-pulse)    │
│  - Kết nối hoàn toàn qua REST JSON API (/api/*) + HttpOnly Cookie    │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ HTTP/JSON + Cookie (hackos_sid)
┌──────────────────────────────────▼───────────────────────────────────┐
│  Backend Server (src/server.js)                                      │
│  ├── Auth & RBAC Middleware (src/auth/auth.js)                       │
│  │     • scryptSync password hashing (salt ngẫu nhiên 16 byte)       │
│  │     • HMAC-SHA256 signed session cookie (HttpOnly, SameSite=Lax)  │
│  │     • Real Admin View-As Impersonation (audit logged, admin-only) │
│  ├── Validation & Domain Invariants (src/services/validation.js)     │
│  ├── Domain Route Modules (src/routes/*.js)                          │
│  └── SQLite Data Layer (src/db/database.js + src/db/schema.sql)      │
│        • PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;        │
│        • Data file: data/hackos.sqlite (seedable & testable)         │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. Mô hình Phân quyền 6 Vai trò (RBAC Matrix)

| Vai trò (`role_key`) | Nhãn tiếng Việt hiển thị | Quyền cốt lõi | Giới hạn bảo mật bắt buộc |
|---|---|---|---|
| `admin` | Điều phối tổng | Toàn quyền quản trị sự kiện, tài khoản, phòng, đội, FAQ, thông báo bắt buộc, kiểm toán Vòng 2, đánh giá chất lượng, **Xem thử góc nhìn bất kỳ ai** | Bắt buộc mật khẩu hợp lệ; mọi lần Xem thử góc nhìn phải ghi rõ người thật là `admin` |
| `room-lead` | Huấn luyện viên trưởng phòng | Quản lý sơ đồ phòng được giao, duyệt 4 điều kiện xét giải, đồng hồ 3 chặng, xử lý hòa điểm, màn hình sân khấu, xem kênh nội bộ & bảng theo dõi người chưa đọc, tạo bình chọn nhanh | Không xóa/khóa tài khoản Admin; không giả lập góc nhìn người khác |
| `zone-coach` | Huấn luyện viên hỗ trợ cụm | Soát Mốc 1–4 & duyệt 4 điều kiện xét giải cho đội trong cụm/phòng, xem sơ đồ phòng, kênh nội bộ, bảng theo dõi đọc | Không duyệt kết quả Chung kết tổng hoặc sửa FAQ chính thức |
| `judge` | Giảng viên chấm thi | Xem trước Slide/Video đội Chung kết phòng, chấm phiếu 4 tiêu chí thang 100 điểm, kênh nội bộ Huấn luyện viên ↔ Giảng viên | Không xem phiếu của Giảng viên khác trước khi khóa; không chỉnh sửa danh sách đội |
| `leader` | Nhóm trưởng | Đăng ký đội 4 thành viên (tự sinh 4 tài khoản), cập nhật Mốc 1–4 (có lịch sử phiên bản), dán link Slide/Video, nộp Quỹ Đầu Tư 100 điểm Vòng Cụm, tạo khảo sát kiểm chứng, bình chọn People's Choice | **403** với kênh `coach-judge`; không sửa ô `pass_criteria` Mốc 2 sau khi đã khóa; không tự bầu đội mình ở Quỹ 100 điểm và People's Choice |
| `member` | Thành viên đội | Theo dõi tiến trình đội (chỉ xem), xem sơ đồ vị trí cụm ngồi, xem Slide/Video, điền khảo sát nhận điểm đóng góp, bình chọn People's Choice & Quick Polls, checklist mốc thời gian riêng | **403** với kênh `coach-judge`; **403** nếu gọi API sửa Mốc 1–4 hoặc nộp Quỹ 100 điểm thay Nhóm trưởng |

---

## 3. Lược đồ Cơ sở Dữ liệu SQLite (19 Bảng Chuẩn hóa)

1. **`users`**: `id`, `name`, `login_id` (UNIQUE NOCASE), `password_hash`, `temp_password_hint`, `role_key`, `role_label`, `group_label`, `room_code`, `zone_label`, `team_id` (FK), `scope_text`, `active`, `created_at`
2. **`sessions`**: `id` (token hash), `user_id` (FK), `impersonated_user_id` (FK nullable — chỉ phép khi `user_id` có `role_key='admin'`), `created_at`, `expires_at`
3. **`rooms`**: `code` (PK), `name`, `cohort`, `shape` (`clusters|auditorium|square2|ushape`), `total_seats`, `buffer_seats`, `students_per_team`, `zone_count`, `lead_coach_name`, `awards_quota`, `updated_at`
4. **`room_zones`**: `id`, `room_code` (FK), `zone_index`, `zone_name`, `coach_name`
5. **`teams`**: `id`, `code` (UNIQUE), `name`, `cohort`, `room_code` (FK), `zone_name`, `slot_label`, `track`, `leader_name`, `leader_student_id`, `member2_name`, `member2_student_id`, `member3_name`, `member3_student_id`, `member4_name`, `member4_student_id`, `status` (`Hợp lệ|Cần xử lý`), `severity` (`success|warn|danger`), `diagnostic_note`, `created_at`, `updated_at`
6. **`team_milestones`**: `id`, `team_id` (FK), `code` (`M1|M2|M3|M4`), `name`, `deadline`, `points`, `status`, `version`, `locked_fields_json`, `data_json`, `hard_gates_json`, `updated_at`, UNIQUE(`team_id`, `code`)
7. **`milestone_revisions`**: `id`, `milestone_id` (FK), `version`, `actor_name`, `note`, `is_late`, `snapshot_json`, `created_at`
8. **`messages`**: `id`, `channel` (`student-coach|coach-judge|peer-students|announcements`), `sender_user_id` (FK), `sender_name`, `sender_role_text`, `tag`, `status`, `body`, `promoted_to_faq`, `created_at`
9. **`message_replies`**: `id`, `message_id` (FK), `sender_name`, `body`, `created_at`
10. **`mandatory_announcements`**: `id`, `title`, `body`, `sender_name`, `scope_label`, `target_roles_json`, `created_at`
11. **`announcement_acks`**: `announcement_id` (FK), `user_id` (FK), `acknowledged_at`, `reminder_count`, `last_reminded_at`, PRIMARY KEY(`announcement_id`, `user_id`)
12. **`surveys`**: `id`, `title`, `owner_name`, `audience`, `points`, `active`, `description`, `created_by_user_id`, `created_at`
13. **`survey_questions`**: `id`, `survey_id` (FK), `sort_order`, `text`, `q_type` (`rating|single|multi|text`), `required`, `options_json`
14. **`survey_responses`**: `id`, `survey_id` (FK), `user_id` (FK), `answers_json`, `created_at`, UNIQUE(`survey_id`, `user_id`)
15. **`contributions`**: `user_id` (PK, FK), `btc_surveys`, `peer_surveys`, `points`, `tier`, `updated_at`
16. **`faqs`**: `id`, `category`, `pinned`, `question`, `answer`, `updated_by`, `updated_at`
17. **`peoples_choice_candidates`** & **`peoples_choice_votes`**: ứng viên giải Đội Được Yêu Thích Nhất + bảng phiếu bầu có `user_id` UNIQUE (chặn tự bầu đội nhà ở tầng service)
18. **`quick_polls`**, **`quick_poll_options`**, **`quick_poll_votes`**: bình chọn vận hành nhanh với `UNIQUE(poll_id, user_id)`
19. **`cluster_ballots`**, **`judge_scores`**, **`finals_audit_ballots`**, **`role_checklist_items`**, **`user_checklist_progress`**, **`quality_pillars`**, **`room_quality_scores`**, **`improvement_actions`**: dữ liệu thi đấu chính thức, kiểm toán Vòng 2, checklist theo vai trò và phân tích chất lượng sau thi.
