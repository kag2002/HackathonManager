# SPEC-02 · Hợp đồng API REST & 15 Bất biến Nghiệp vụ Bắt buộc (HackOS 4.0)

> Mọi endpoint đều trả về JSON `application/json; charset=utf-8` (trừ endpoint xuất CSV/JSON tải xuống). Lỗi trả về định dạng chuẩn `{ "error": "<Thông báo tiếng Việt dễ hiểu>", "code": "<MACHINE_CODE>" }`.

---

## 1. Danh mục API Endpoints

### A. Xác thực & Chế độ Xem thử góc nhìn (Auth & Impersonation)
- `GET  /api/auth/me` — Trả về `{ authenticated, realUser, effectiveUser, impersonating, unreadMandatoryCount, nextChecklistItem }`
- `POST /api/auth/login` — Body `{ loginId, password }` → kiểm tra `scrypt`, kiểm tra `active=1`, cấp cookie `hackos_sid` HttpOnly
- `POST /api/auth/logout` — Xóa phiên khỏi bảng `sessions` và xóa cookie
- `POST /api/auth/impersonate` — **Chỉ `realUser.role_key === 'admin'`**! Body `{ targetUserId }` (hoặc `null` để thoát) → cập nhật `sessions.impersonated_user_id`
- `GET  /api/auth/demo-accounts` — Trả về danh sách 6 tài khoản đại diện vai trò (không lộ mật khẩu hash) để hiển thị nút chọn nhanh trên màn hình Đăng nhập demo

### B. Điều hành Ban Tổ Chức (Tổng quan, Tài khoản, Phòng, Đội)
- `GET  /api/overview` — Chỉ số KPI tổng hợp thật từ SQLite (số đội, học viên, phòng, tỷ lệ xác nhận đọc thông báo mới nhất, số phiếu voting, FAQ, khảo sát, chất lượng)
- `GET  /api/accounts?q=&sort=&groupBy=` — Danh sách tài khoản (Nhân sự; không trả về `password_hash`)
- `POST /api/accounts` — **Admin only** — Cấp tài khoản mới, tự sinh mật khẩu tạm `HK5-XXXX`, băm `scrypt`
- `PATCH /api/accounts/:id/toggle` — **Admin only** — Khóa / Mở khóa tài khoản (chặn tự khóa chính mình)
- `GET  /api/rooms` — Danh sách tất cả 7 phòng cùng các cụm (`room_zones`) và đội phân bổ thực tế theo phòng
- `PATCH /api/rooms/:code` — **Admin & Room-Lead (đúng phòng)** — Cập nhật `shape`, `total_seats`, `buffer_seats`, `zone_count`, `students_per_team`, trả về tính toán sức chứa an toàn & cảnh báo quá tải
- `GET  /api/teams?q=&sort=&groupBy=` — Danh sách đội thi kèm chẩn đoán xung đột
- `POST /api/teams/register` — **Leader & Admin** — Đăng ký/Cập nhật đội 4 thành viên → kiểm tra đủ 4 Mã học viên khác nhau & không trùng đội khác → **tự động sinh/đồng bộ đủ 4 tài khoản đăng nhập (`users`)** và trả về thông tin đăng nhập cho nhóm trưởng!
- `POST /api/teams/:id/resolve` — **Admin only** — Xử lý & xác nhận đội hết xung đột

### C. Mốc kiểm tra 1–4, 4 Điều kiện xét giải & Xem trước Media
- `GET  /api/milestones?teamId=` — Lấy 4 Mốc kiểm tra kèm lịch sử phiên bản (`milestone_revisions`) và metadata phân tích xem trước Slide/Video
- `PUT  /api/milestones/:code` — **Leader (đội mình) & Admin** — Lưu bản cập nhật mới (tăng `version`, ghi `milestone_revisions`). **Bất biến cứng:** từ chối (`409 LOCKED_FIELD`) nếu cố thay đổi trường nằm trong `locked_fields_json` (cụ thể là `passCriteria` của `M2`)!
- `PATCH /api/milestones/M4/hard-gates` — **Admin, Room-Lead, Zone-Coach** — Bật/tắt 4 điều kiện bắt buộc xét giải
- `GET  /api/media/parse?url=` — Phân tích liên kết YouTube / Google Slides / Google Drive thành URL nhúng an toàn hoặc fallback mở tab mới

### D. Kênh Liên lạc 4 tầng & Chống Bỏ sót Thông tin (Anti-Miss-Info)
- `GET  /api/comms/messages?channel=&status=` — Trả về tin nhắn kèm phản hồi; **trả `403 FORBIDDEN` nếu `leader`/`member` yêu cầu kênh `coach-judge`**!
- `POST /api/comms/messages` — Gửi tin nhắn mới (kiểm tra quyền đăng theo từng kênh; chỉ `admin` mới được đăng kênh `announcements`)
- `POST /api/comms/messages/:id/resolve` — **Staff only** — Đánh dấu đã giải đáp + thêm phản hồi
- `POST /api/comms/messages/:id/escalate` — **Staff only** — Chuyển tiếp câu hỏi Học viên lên kênh nội bộ `coach-judge`
- `POST /api/comms/messages/:id/promote-faq` — **Admin only** — Chuyển trực tiếp sang bảng `faqs`
- `GET  /api/announcements/mandatory` — Lấy thông báo bắt buộc đọc theo vai trò; nếu là Staff kèm thống kê `readUsers`, `unreadUsers`, `readPercent` (Unread Radar)
- `POST /api/announcements/mandatory` — **Admin only** — Phát hành thông báo bắt buộc xác nhận đọc mới theo phạm vi (`all | staff | students`)
- `POST /api/announcements/mandatory/:id/ack` — Bấm **"Tôi đã đọc & nắm rõ"** cho tài khoản hiệu lực hiện tại
- `POST /api/announcements/mandatory/:id/remind` — **Staff only** — Gửi nhắc cho 1 `userId` hoặc toàn bộ người chưa đọc (`allUnread: true`)

### E. Khảo sát, Tracking Đóng góp & FAQ
- `GET  /api/surveys` — Danh sách khảo sát kèm câu hỏi, thống kê lựa chọn và cờ `submittedByMe`
- `POST /api/surveys` — Xuất bản khảo sát mới kiểu Google Form
- `POST /api/surveys/:id/submit` — Gửi phản hồi; kiểm tra câu bắt buộc; **từ chối `409 DUPLICATE_SUBMISSION`** nếu tài khoản đã gửi khảo sát này; tự động cộng điểm đóng góp vào bảng `contributions`!
- `GET  /api/contributions?q=&sort=&groupBy=` — Bảng Tracking đóng góp học viên
- `GET  /api/faqs?category=&q=` — Kho Hỏi đáp Thường gặp
- `POST /api/faqs`, `PUT /api/faqs/:id`, `DELETE /api/faqs/:id` — **Admin only**

### F. Trung tâm Bình chọn (Voting), Thi đấu Chính thức & Kiểm toán Vòng 2
- `GET  /api/voting/summary` — Trả về đồng thời `peoplesChoice` (ứng viên + xếp hạng + `myVoteTeamId` + `ownTeamName`), `quickPolls` (lựa chọn + % + `myOptionId`), và `official` (trạng thái phiếu Quỹ 100 điểm + giám sát Cụm H209)
- `POST /api/voting/peoples-choice` — Body `{ candidateId }` → **từ chối `400 SELF_VOTE_FORBIDDEN`** nếu bầu cho chính đội của người dùng! Cho phép đổi phiếu trước giờ khóa sổ (`UPSERT`).
- `POST /api/voting/quick-polls` — **Admin & Room-Lead** — Tạo bình chọn vận hành nhanh mới
- `POST /api/voting/quick-polls/:id/vote` — Ghi nhận/cập nhật lựa chọn 1 người/1 phiếu
- `GET  /api/voting/cluster-ballot` & `POST /api/voting/cluster-ballot` — **Leader & Admin** — Nộp Quỹ Đầu Tư 100 điểm; **từ chối `400`** nếu tổng ≠ 100 hoặc đội nhà ≠ 0!
- `GET  /api/judge/scores` & `POST /api/judge/scores` — **Judge & Admin** — Xem trước bài & lưu điểm 4 tiêu chí (`pain <= 25`, `ai <= 30`, `eval <= 25`, `pitch <= 20`, tổng ≤ 100)
- `GET  /api/finals/audit` & `PATCH /api/finals/audit/:id` — **Admin & Room-Lead** — Bật/tắt loại trừ phiếu bất thường phòng D305, tự tính lại điểm 60% Ban Giám Khảo + 40% Đội bạn (tự bỏ qua điểm tự bầu `null`)
- `GET  /api/exports/contributions.csv` & `GET /api/exports/winners-report.json` — **Staff only** — Xuất tệp thật để tải xuống!

### G. Checklist Mốc thời gian, Trực quan Chất lượng & Tìm nhanh Toàn cục
- `GET  /api/checklists` — Trả về lịch trình mốc thời gian của đúng vai trò hiệu lực kèm trạng thái tick của cá nhân & `nextItem`
- `PATCH /api/checklists/:itemId` — Đánh dấu hoàn thành / mở lại mốc cho tài khoản hiện tại
- `GET  /api/quality/insights` — KPI chất lượng (4,4/5,0 · NPS +64 · 86%), 5 trụ cột, 7 phòng, phân bố 1–5 sao, bảng cải thiện (hỗ trợ lọc `q`, `category`, `status`, `sort`)
- `POST /api/quality/improvements` & `PATCH /api/quality/improvements/:id` — **Admin only** — Thêm mới & đổi trạng thái đề xuất cải thiện
- `GET  /api/search?q=` — Tìm nhanh toàn cục (`⌘K`) có lọc theo RBAC (Học viên không tìm thấy tài khoản nội bộ hay kênh nội bộ)

---

## 2. Danh sách 15 Bất biến Nghiệp vụ Bắt buộc Kiểm thử (Invariants)

1. **AUTH-01:** Mật khẩu không bao giờ lưu dạng rõ (chỉ lưu `scrypt` salt:hash) và mọi API `/api/*` (trừ `/api/auth/login`, `/api/auth/me`, `/api/auth/demo-accounts`, `/api/health`) phải trả `401` nếu chưa đăng nhập.
2. **RBAC-01:** Tài khoản `leader` hoặc `member` gọi `GET/POST /api/comms/messages?channel=coach-judge` bị từ chối `403`.
3. **RBAC-02:** Chỉ tài khoản thật có `role_key === 'admin'` mới được gọi `POST /api/auth/impersonate`; mọi vai trò khác bị từ chối `403`.
4. **RBAC-03:** Tài khoản `member` không được gọi `PUT /api/milestones/:code`, `POST /api/teams/register`, `POST /api/voting/cluster-ballot`, hoặc `POST/DELETE /api/faqs` (`403`).
5. **TEAM-01:** Đăng ký đội yêu cầu đủ 4 Mã học viên khác nhau; trùng Mã học viên nội bộ hoặc trùng đội khác trả `400`; đăng ký thành công phải tồn tại đủ 4 tài khoản đăng nhập tương ứng trong bảng `users`.
6. **ROOM-01:** Tính toán sức chứa phòng luôn đảm bảo `usableSeats = max(0, totalSeats - bufferSeats)` và bật cờ `isOverloaded = assignedTeams * studentsPerTeam > usableSeats`.
7. **M2-LOCK-01:** Mốc `M2` khóa cứng trường `passCriteria`; gửi `PUT /api/milestones/M2` với `passCriteria` khác bản đã khóa trả `409 LOCKED_FIELD`, trong khi sửa các trường không khóa vẫn tạo `version + 1` và lưu vào `milestone_revisions`.
8. **VOTE-01:** Giải Đội Được Yêu Thích Nhất chặn tự bầu cho đội của chính mình (`400 SELF_VOTE_FORBIDDEN`) và mỗi tài khoản chỉ giữ đúng 1 lá phiếu duy nhất.
9. **BALLOT-01:** Quỹ Đầu Tư 100 điểm Vòng Cụm bắt buộc tổng đúng bằng `100`, mỗi giá trị ≥ 0, và điểm cho đội nhà bắt buộc bằng `0`.
10. **JUDGE-01:** Phiếu chấm Ban Giám Khảo bắt buộc `0 <= pain <= 25`, `0 <= ai <= 30`, `0 <= eval <= 25`, `0 <= pitch <= 20`.
11. **SURVEY-01:** Mỗi tài khoản chỉ gửi 1 lần trên mỗi khảo sát (`409 DUPLICATE_SUBMISSION`); gửi thành công tự động cộng đúng `survey.points` vào `contributions`.
12. **ACK-01:** Khi người dùng bấm xác nhận đọc thông báo bắt buộc, `unreadMandatoryCount` giảm đi 1 và tên người đó chuyển từ `unreadUsers` sang `readUsers` trong Unread Radar của Ban Tổ Chức.
13. **FINALS-01:** Kiểm toán phòng D305 luôn áp dụng công thức `0.6 * avg(BGK) + 0.4 * avg(Peer)` bỏ qua giá trị `null` (tự bầu) và bỏ qua mọi phiếu có `excluded = 1`.
14. **CHECKLIST-01:** Đánh dấu tick một mốc trong Checklist của tài khoản A chỉ cập nhật tiến độ của A, không làm thay đổi tiến độ cá nhân của tài khoản B.
15. **EXPORT-01:** Endpoint xuất CSV trả về `text/csv` hợp lệ có UTF-8 BOM để mở tiếng Việt không lỗi font trên Excel.
