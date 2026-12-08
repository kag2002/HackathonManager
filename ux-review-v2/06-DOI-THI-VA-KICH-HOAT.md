# 06 · Cổng Đăng nhập, Đội thi (Nhóm trưởng & Thành viên) & Luồng Kích hoạt

Nguồn: **[Đo]** đã chạy thử · **[Ảnh]** thấy trên ảnh (`01-login.png`, `13-view-as-member.png`, `17-leader-register.png`, `18-leader-vote.png`, `19-member-blind-voting.png`, `20-mobile-member-progress.png`, `23-mobile-leader-vote.png`) · **[Mã]** đọc mã. Mức: **P0 → P3**.

## A. Luồng Kích hoạt Tài khoản Thành viên (`17-leader-register.png` — P0 Lớn nhất)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-KH-01 | **Nút `Chép liên kết kích hoạt` CHƯA có luồng kích hoạt thật!** Hiện nó chỉ copy `/?login=2A202603684` (điền sẵn ô Mã học viên), **thành viên vẫn KHÔNG có mật khẩu và KHÔNG có trang đặt mật khẩu lần đầu!** | Bổ sung bảng `activation_tokens` (token 1 lần hết hạn sau 24 giờ) → đường dẫn `/?activate=<token>` mở màn **Đặt mật khẩu cá nhân (2 ô nhập + tự động đăng nhập)**, đảm bảo bảo mật 100% mà Nhóm trưởng không cần biết mật khẩu bạn cùng đội! | P0 | Mã |
| R2-KH-02 | Sau khi đăng nhập lần đầu bằng mật khẩu tạm do Admin cấp (`must_change_password = 1`, cột **đã có sẵn trong `schema.sql`!**), hệ thống **không hề nhắc hay bắt đổi mật khẩu!** | Khi `user.mustChangePassword === true`, hiện modal đổi mật khẩu ngay sau đăng nhập + thêm mục `Đổi mật khẩu` trong menu tài khoản cho mọi vai trò | P0 | Mã |
| R2-KH-03 | Nếu thành viên **mất liên kết kích hoạt** hoặc token hết hạn, Nhóm trưởng không có nút `Tạo lại liên kết mới` | Thêm nút `Cấp liên kết mới` (hủy token cũ, ghi log) và hiện hạn sử dụng (`Còn hiệu lực 23 giờ`) | P1 | Mã |
| R2-KH-04 | Trên `17-leader-register.png`, 3 bạn cùng đội Spiritup (`Lê Hữu Toàn`, `Nguyễn Thành Đạt`, `Phạm Minh Khôi`) chưa có bản ghi trong bảng `users` cho tới khi Nhóm trưởng bấm `Lưu` lần nữa → nếu mở `/?login=2A202603684` sẽ **đăng nhập thất bại** | Tự đồng bộ tạo đủ 4 dòng `users` (trạng thái `chưa kích hoạt`) ngay khi seed & khi đội được tạo/nhập CSV | P1 | Mã |

## B. Cổng Đăng nhập (`01-login.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-DN-01 | Màn hình `01-login.png` để **mở sẵn toàn bộ 6 tài khoản dùng thử (`Môi trường dùng thử`)** chiếm hơn nửa chiều cao cột trái — dễ làm người dùng thật ở ngày thi tưởng chỉ cần bấm nút là vào | Thu gọn `<details>` mặc định khi chạy production (tắt hoàn toàn qua biến môi trường `DEMO_MODE=0` khi thi thật!), chỉ giữ nút mở nhanh khi chạy demo | P1 | Ảnh |
| R2-DN-02 | Không tự căn giữa theo chiều dọc trên màn hình `1440×1080` → khoảng trắng bên dưới cột phải (`Đăng nhập tài khoản`) quá rộng (`~650px`) | Đặt cột phải ngang hàng/căn giữa cân đối, bổ sung **thẻ lịch trình ngắn 4 mốc chính của sự kiện** hoặc nút `Xem FAQ công khai` ở dưới form đăng nhập | P2 | Ảnh |
| R2-DN-03 | Nhấn `Enter` ở ô `Email hoặc Mã học viên` không tự chuyển focus sang ô `Mật khẩu` (hoặc gửi form); thiếu `autocomplete="username"` / `autocomplete="current-password"` | Gắn chuẩn `<form>` + `autocomplete` để trình duyệt/điện thoại điền mật khẩu mượt | P2 | Mã |
| R2-DN-04 | Thiếu tùy chọn **`Chế độ công khai (Chưa đăng nhập)`** xem nhanh lịch sự kiện & sơ đồ tìm phòng bằng Mã học viên (giảm ùn tắc lúc 08:30 sáng!) | Thêm 1 liên kết nhỏ `"Quên phòng thi? Tra nhanh bằng Mã học viên"` (chỉ trả về Tên phòng + Cụm, không lộ thông tin cá nhân) | P2 | Mã |
| R2-DN-05 | Nút con mắt hiện/ẩn mật khẩu đứng tách thành 1 ô riêng bên ngoài ô input (`gap`) và hơi lệch thị giác | Đặt gọn bên trong cạnh phải ô input mật khẩu kèm `aria-label="Hiện mật khẩu"` / `"Ẩn mật khẩu"` | P3 | Ảnh |
| R2-DN-06 | Không có cảnh báo **`Caps Lock đang bật`** khi gõ mật khẩu | Lắng nghe `e.getModifierState('CapsLock')` hiện gợi ý nhỏ dưới ô mật khẩu | P3 | Mã |

## C. Đăng ký Đội (`17-leader-register.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-NT-01 | Huy hiệu **`1 / 4 đã kích hoạt`** ở thẻ bên phải nằm rớt xuống dưới mô tả thay vì góc trên bên phải header thẻ | Cho `.card-header` của thẻ có `flex-shrink: 0` cho badge để thẳng hàng ngang như `Khối L3A` bên trái | P2 | Ảnh |
| R2-NT-02 | Trong 2 thẻ dưới (`Nguyễn Thành Đạt`, `Phạm Minh Khôi`), tên dài xuống 2 dòng còn badge `Chưa kích hoạt` bị ép lệch → chiều cao 4 thẻ không đều | Cho `.cred-card` căn `flex: 1` với `margin-top: auto` trên nút `Chép liên kết kích hoạt` để 4 nút luôn thẳng hàng đáy | P2 | Ảnh |
| R2-NT-03 | Khi bấm **`Chỉnh sửa thông tin đội`**, danh sách Chủ đề đề bài **chỉ có 3 lựa chọn (`A, C, F`) hardcode** — thiếu các chủ đề khác nếu sự kiện mở rộng | Lấy danh sách chủ đề từ `event_config` (hỗ trợ đủ `A..F`) | P2 | Mã |
| R2-NT-04 | Ô **kiểm tra trùng Mã học viên** (`checkStudentId`) gọi `renderApp()` ngay khi `onBlur` → **khi bấm Tab từ ô Mã TV1 sang ô Tên TV2, focus bị văng về `BODY`!** | Cập nhật riêng dòng thông báo dưới ô input thay vì gọi `renderApp()` | P0 | Mã |
| R2-NT-05 | Chưa cho Nhóm trưởng chỉnh **Mô tả sản phẩm 1 câu (`product_tagline`)** — dù trường này hiển thị công khai trên Phiếu 100 điểm, Bình chọn và Màn chiếu sân khấu! | Thêm ô `Giới thiệu ngắn sản phẩm (≤ 140 ký tự)` có bộ đếm ký tự ngay trong Hồ sơ đội (hoặc Mốc 1/Mốc 4) | P1 | Mã |
| R2-NT-06 | Sau khi hết hạn Chặng 2 (đã chốt phòng & in sơ đồ), Nhóm trưởng vẫn **tự ý đổi tên đội / đổi thành viên** trực tiếp! | Thêm khóa chỉnh sửa theo chặng — sau hạn chỉ cho bấm **`Gửi yêu cầu đổi thành viên`** tạo ticket thẳng tới Ban Tổ Chức | P1 | Mã |

## D. Nộp bài Mốc 1 → 4 (`leader-checkpoints`) & Kho Slide/Video (`leader-media`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-MO-01 | **Không kiểm tra quyền truy cập liên kết (public vs private)** cho Google Drive / Google Slides / GitHub — đây là **điểm nghẽn #2** được phản ánh nhiều nhất ở Khảo sát Chất lượng (`3,9/5`)! | Thêm hộp kiểm bắt buộc trước khi nộp Mốc 4: `"Tôi đã mở thử link trong cửa sổ ẩn danh và thấy xem được"` + nút **`Mở thử link`** đặt ngay cạnh mỗi ô `input[type="url"]` | P1 | Mã |
| R2-MO-02 | **Không xem được sự khác biệt (Diff)** giữa `Phiên bản 1` và `Phiên bản 2` trong cột `Lịch sử nộp` — chỉ thấy dòng `"Cập nhật nội dung Mốc 4"` giống hệt nhau! | Bổ sung ô `Ghi chú thay đổi ngắn` trước khi bấm Nộp + cho click vào từng phiên bản trong lịch sử để xem nội dung snapshot & tô sáng trường đã đổi | P1 | Mã |
| R2-MO-03 | Khi có bản nháp cục bộ (`localStorage`), **không có nút `Khôi phục bản đã nộp (Bỏ nháp)`** nếu Nhóm trưởng lỡ xóa nhầm đoạn văn dài | Thêm nút chữ nhỏ `Bỏ bản nháp` cạnh dòng `"Bản nháp đã lưu tạm lúc..."` | P2 | Mã |
| R2-MO-04 | Bấm chuyển từ **Mốc 1 → Mốc 2** trên stepper khi đang còn lỗi URL sai định dạng (`thiếu https://`) không nhắc | Validate URL ngay khi rời ô (`onBlur`) với viền đỏ + gợi ý `"Cần bắt đầu bằng https://"` | P2 | Mã |
| R2-MO-05 | **2 nơi cùng sửa Slide & Video (`Mốc 4` và `Bước 3 · Slide & Video`)** nhưng không giải thích rõ 2 nơi này là **1 dữ liệu đồng bộ** → học viên sợ phải nộp 2 lần | Gắn dòng chú thích rõ: `"Đồng bộ tự động 2 chiều với Mốc 4 · Phiên bản hiện tại: vN"` | P2 | Mã |
| R2-MO-06 | Trong `renderLeaderCheckpoints`, tất cả `<textarea>` đều `rows: 2` cố định → đoạn mô tả bài toán dài phải cuộn chật chội bên trong ô bé | Bật tự giãn chiều cao (`auto-grow` theo `scrollHeight`, min 2 dòng, max 10 dòng) + đếm số ký tự/từ | P2 | Mã |
| R2-MO-07 | Ô `Mô tả bài toán thực tế (không dùng từ AI)` **chưa tự kiểm tra cảnh báo khi thí sinh gõ chữ `"AI"` / `"trí tuệ nhân tạo"`!** | Hiện gợi ý vàng dịu ngay dưới ô nếu phát hiện `/\bAI\b|trí tuệ nhân tạo/i`: `"Thể lệ khuyến khích mô tả nỗi đau người dùng không nhắc tới AI"` | P2 | Mã |
| R2-MO-08 | Trên `Kho Slide & Video` (nhóm trưởng), không hiện **4 điều kiện xét giải** mà HLV đã tick đạt/chưa đạt | Hiện dải `Điều kiện xét giải: 4/4 đạt` ở đầu trang để đội yên tâm trước giờ thuyết trình | P2 | Mã |

## E. Tiến trình Thành viên (`13-view-as-member.png`, `20-mobile-member-progress.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-TV-01 | Ngăn kéo xem chi tiết Mốc (`openMilestoneDetailDrawer`) **in thẳng tên biến tiếng Anh (`repoUrl`, `backupVideoUrl`, `passCriteria`, `evalImprove`)** làm nhãn cho học viên! | Dùng chung từ điển `labelMap` tiếng Việt đã có ở `renderLeaderCheckpoints`! | P0 | Mã |
| R2-TV-02 | Thẻ `Thành viên Đội & Huấn luyện viên` (`13-view-as-member.png`) ở góc phải header chỉ ghi tên trần **`Đặng Trần Đạt`** — người dùng mới không biết là ai (tưởng thành viên thứ 5!) | Đổi thành **`HLV: Đặng Trần Đạt`** (hoặc `Huấn luyện viên: Đặng Trần Đạt`) kèm nút nhắn nhanh | P2 | Ảnh |
| R2-TV-03 | Bấm **`Gọi Huấn luyện viên tới bàn`** không cho chọn **lý do ngắn** (ví dụ: `Lỗi kỹ thuật`, `Hỏi thể lệ`, `Lỗi ổ cắm/Wi-Fi`, `Khẩn cấp`) và không hiện vị trí hàng đợi (`Đang gọi · 2 phút trước`) | Hiện popover chọn 1 trong 4 lý do + đếm thời gian chờ từ lúc bấm | P2 | Ảnh |
| R2-TV-04 | Trên Mobile `20-mobile-member-progress.png`, 2 nút `Gọi Huấn luyện viên tới bàn` và `Hỏi Huấn luyện viên cụm` xếp 2 hàng tách rời full-left, không kéo full-width hoặc nằm chung 1 hàng | Xếp 2 nút cân đối ngang nhau (`grid: 1fr 1fr`) gọn trong 1 dòng 44px | P2 | Ảnh |
| R2-TV-05 | Thành viên **không thấy điểm đóng góp khảo sát & số phiếu bình chọn còn lại** ngay trên màn `Tiến trình đội` (phải sang tab `Slide & Điểm cộng`) | Thêm 1 hàng 2 mini-stat gọn: `Điểm đóng góp: +3` · `Phiếu Yêu thích: Chưa bầu (1)` bấm nhảy thẳng | P2 | Ảnh |
| R2-TV-06 | Khi phòng đã chốt kết quả, thành viên không có mục **Xem nhận xét của Ban Giám Khảo & Tải chứng nhận tham gia** | Thêm thẻ `Kết quả & Nhận xét từ Ban Giám Khảo` (hiện sau Chặng 6) | P3 | Mã |

## F. Quỹ Đầu Tư 100 điểm — Vòng Cụm (`18-leader-vote.png`, `23-mobile-leader-vote.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-PV-01 | **Không lưu nháp trên `localStorage`:** Nhóm trưởng đang nghe từng đội thuyết trình và chấm dần 3/5 đội trong cụm — **khóa màn hình điện thoại / tải lại trang là mất sạch về `0 / 100`!** | Tự lưu `allocations` nháp vào `localStorage` theo `teamId` + hiện `"Bản nháp đã lưu trên máy"` | P0 | Mã |
| R2-PV-02 | Chỉ có bước **`−5 / +5`** — khi muốn cho đội yêu thích `35` điểm phải bấm `+5` **7 lần**; muốn cho `12` điểm phải mở bàn phím số | Giữ `−5 / +5`, thêm nút nhanh **`Đặt lại 0`** và khi đang còn `rem > 0`, thêm nút nhỏ **`+Còn lại (+15)`** trên từng đội (hoặc chọn nhanh `+10 / +20`) | P2 | Ảnh |
| R2-PV-03 | Thiếu ô **Ghi chú nhanh riêng của Nhóm trưởng** dưới mỗi đội cùng cụm (trong lúc nghe 5 đội pitch liên tiếp rất dễ quên đội #1 làm gì!) | Thêm `<details>Ghi chú nhanh</details>` lưu cục bộ `localStorage` để nhớ ấn tượng từng đội trước khi chia điểm | P2 | Mã |
| R2-PV-04 | Trên Desktop `18-leader-vote.png`, phiếu nằm gọn trong cột hẹp `560px` giữa màn hình trắng rộng 1180px (`mobile-frame`) — lãng phí không gian | Trên Desktop nới lên `720px` (hoặc 2 cột: trái danh sách đội + ghi chú, phải bảng tổng kết tròn/thanh phân bổ 100 điểm trực quan!) | P2 | Ảnh |
| R2-PV-05 | Bấm `−5` khi ô đang `0` vẫn cho bấm (không `disabled`); bấm `+5` khi tổng đã `100` vẫn cho tăng lên `105, 110` gây báo đỏ `Vượt quá` | `disabled` nút `−5` khi `val === 0`; khi `rem === 0`, giữ nút `+5` mờ hoặc tự giới hạn/báo rung nhẹ để không vượt quá 100 vô ý | P2 | Ảnh |
| R2-PV-06 | 5 thẻ đội (`NoName`, `LoiChoi`, `4people`, `RubyInTheRock`, `Ricons`) trong `18-leader-vote.png` **thiếu toàn bộ link `Xem Slide` / `Xem Video` và dùng mô tả chung chung lặp nhau** (`"Ứng dụng hỗ trợ học tập..."` lặp 2 đội!) | Đồng bộ tagline & link M4 cho từng đội cụm; thêm **biểu đồ thanh tỷ trọng mini** trên mỗi dòng (`25%` quỹ của bạn) | P2 | Ảnh |
| R2-PV-07 | Không thể **gửi phiếu một lần nữa mà thấy giờ nộp trước đó** (chỉ ghi chung `"Đã nộp phiếu hợp lệ"`) | Hiển thị rõ `"Đã nộp lúc 16:12 · Có thể chỉnh sửa đến 16:30"` kèm đếm ngược tới giờ khóa sổ | P2 | Mã |
| R2-PV-08 | Trên `18-leader-vote.png`, nút `Cần chia thêm 100 điểm nữa` bị disable dùng màu xanh lá nhạt trông giống nút phụ đang bấm được hơn là trạng thái chưa sẵn sàng | Đổi màu nút disable sang xám trung tính (`--bg-inset`, chữ `--ink-muted`) để phân biệt rõ với nút `Nộp phiếu` xanh đậm khi đủ 100 điểm | P3 | Ảnh |
