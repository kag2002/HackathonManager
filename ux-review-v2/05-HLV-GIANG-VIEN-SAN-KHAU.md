# 05 · Huấn luyện viên, Giảng viên chấm thi & Màn chiếu sân khấu

Nguồn: **[Đo]** đã chạy thử · **[Ảnh]** thấy trên ảnh (`14-rl-warroom.png`, `15-rl-stage.png`, `16-judge-desk.png`) · **[Mã]** đọc mã. Mức: **P0 → P3**.

## A. Điều hành Ngày thi — Warroom (`14-rl-warroom.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-DH-01 | **Phím tắt `Space`** (`window.keydown` cuối `app.js`) chỉ lật `STATE.timerRunning` cục bộ — **KHÔNG gọi `PATCH /api/warroom` đồng bộ lên server** như nút bấm `Bắt đầu / Tạm dừng`! | Gọi chung hàm `syncTimer()` để cả Spacebar và nút bấm đều đồng bộ trạng thái đồng hồ lên DB | P0 | Mã |
| R2-DH-02 | Đồng hồ lưu `timer_seconds` tĩnh thay vì `started_at` timestamp → **nếu Trưởng phòng tải lại trang giữa lúc đang chạy, đồng hồ đứng im hoặc nhảy lùi về lúc bấm Bắt đầu!** | Lưu `timer_started_at` (epoch ms) + `timer_base_seconds` trong DB để mọi máy (Trưởng phòng, Giảng viên, Máy chiếu phụ) tính chính xác từng giây kể cả sau khi F5 | P0 | Mã |
| R2-DH-03 | Bấm **`Đội tiếp theo`** hoặc đổi **`Chặng 1/2/3`** trong lúc đồng hồ đang chạy **đặt lại đồng hồ ngay lập tức không hỏi xác nhận** | Nếu `timerRunning === true`, hỏi xác nhận ngắn (hoặc ghi nhận `durationSec` thực tế của đội vừa trình bày trước khi chuyển!) | P1 | Mã |
| R2-DH-04 | **Hàng đợi trình bày (`queue`) bị cố định thứ tự:** không thể **đổi thứ tự đội** (ví dụ đội #2 bị lỗi máy chiếu, cho đội #3 lên trước!), không thể **thêm đội đặc cách** hay **quay lại đội trước** | Thêm nút `↑ / ↓`, `Cho lên ngay`, `Bỏ qua tạm`, và tự động **thêm đội `Codebusters` / đội hòa** vào hàng đợi khi áp dụng suất đặc cách! | P1 | Ảnh |
| R2-DH-05 | Bật **`Phóng to` (Fullscreen)** cho thẻ đồng hồ trên `14-rl-warroom.png` hiện đúng kích thước chữ nhỏ của card 1 cột, không đổi sang **màn hình đếm giờ sân khấu nền tối chữ 160px + tên đội đang trình bày!** | Thêm CSS `:fullscreen` riêng cho thẻ đồng hồ: nền tối `#0F172A`, chữ số `clamp(96px, 20vw, 220px)`, hiện to tên đội đang trình bày + đội kế tiếp + thanh đổi màu vàng/đỏ khi ≤ 60s / ≤ 30s | P1 | Mã |
| R2-DH-06 | Thiếu **âm thanh chuông báo nhẹ (Web Audio API)** ở mốc `1:00`, `0:30` và `0:00` (có công tắc bật/tắt âm) | Sinh tiếng ping/chuông sạch bằng `AudioContext` (zero file MP3), mặc định bật công tắc `Âm báo` | P2 | Mã |
| R2-DH-07 | Thiếu nút **`-30 giây`** và nhập nhanh số phút tùy chỉnh (khi phòng bị trễ giờ cần rút phần Hỏi đáp từ 3 phút xuống 2 phút) | Thêm `-30s` cạnh `+30s` và click-vào-giờ để nhập số giây/phút tùy chỉnh | P2 | Ảnh |
| R2-DH-08 | Khối `Tiến độ Chấm & Phiếu Phòng H209` hiện **`0 / 33 đội`** và **`1 / 3 đội`** nhưng **không có nút `Nhắc nộp phiếu` / `Xem chi tiết`** để hành động ngay | Thêm nút `Mở bảng phiếu` / `Nhắc cụm thiếu` và `Nhắn Giảng viên` ngay trên từng dòng | P1 | Ảnh |
| R2-DH-09 | `Xử lý Hòa điểm Vòng Cụm`: radio chọn dùng biến cục bộ `let selectedTieMode` → **mỗi lần `renderApp()` chạy (ví dụ bấm nút đồng hồ!), lựa chọn radio chưa bấm `Áp dụng` bị reset về giá trị cũ!** | Lưu `STATE.warroomTieDraft` trong `STATE` thay vì biến cục bộ trong hàm render | P1 | Mã |
| R2-DH-10 | Dữ liệu hòa điểm ở `coreRoutes.js` **hardcode riêng cho `H209`** — 6 phòng khác không hiện nếu phát sinh hòa điểm thật, và cũng không có nút `Ghi nhận ca hòa điểm mới` | Tính hòa điểm trực tiếp từ `cluster_ballots` (nếu có) + cho Trưởng phòng ghi nhận tay ca hòa điểm | P2 | Mã |
| R2-DH-11 | **Nhật ký Sự cố** chỉ cho **thêm mới**, không cho **đánh dấu `Đã xử lý`**, lọc theo mức độ, hay **báo khẩn lên Điều phối tổng**! | Thêm nút `Đã xử lý` + tích `Gửi cảnh báo khẩn lên Tổng quan Admin` cho sự cố mức `Cao` | P1 | Ảnh |
| R2-DH-12 | Ô nhập mô tả sự cố cũng dùng biến cục bộ `let incNote = ''` → **đang gõ dở sự cố mà đồng hồ đổi chặng là mất sạch câu đang gõ!** | Lưu vào `STATE.warroomIncidentDraft` | P1 | Mã |
| R2-DH-13 | Trong `14-rl-warroom.png`, thẻ `Đồng hồ 3 chặng` có nút `Phóng to` rớt xuống dòng dưới phụ đề hơi chật vì header hẹp trong lưới 3 cột | Đặt nút `Phóng to` dạng biểu tượng gọn ngang hàng với tiêu đề `Đồng hồ 3 chặng` | P3 | Ảnh |

## B. Bàn chấm Giảng viên (`16-judge-desk.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-BG-01 | **Đồng hồ phòng ở góc trên (`Đồng hồ phòng: Chặng 2 · 04:32`) không tự đếm và không tự đồng bộ** — đóng băng ở đúng giây lúc Giảng viên mở trang! | Poll nhẹ `/api/warroom?room=...` mỗi 10 giây (kết hợp `timer_started_at` ở `R2-DH-02`) để tự chạy mượt trên màn hình Giảng viên | P1 | Mã |
| R2-BG-02 | **Không lưu nháp cục bộ (`localStorage`):** Giảng viên đang chấm dở 3/4 tiêu chí + viết nhận xét dài, lỡ **F5 hoặc mất Wi-Fi giảng đường → mất trắng toàn bộ!** | Tự lưu bản nháp vào `localStorage` mỗi lần kéo thanh trượt / gõ chữ (`Có bản nháp chưa lưu`) và cảnh báo `beforeunload` nếu còn đội chưa lưu | P0 | Mã |
| R2-BG-03 | **Chuyển tab sang đội khác** (ví dụ từ `Sunshine` sang `NhungAnhChang3Chan`) khi **vừa nhập điểm chưa bấm Lưu** không hiện dấu chấm cảnh báo rõ ở nút tab đội | Hiện chấm cam `•` trên tên đội có thay đổi chưa lưu + tự động lưu nháp trên client (hoặc hỏi xác nhận khi rời trang) | P1 | Ảnh |
| R2-BG-04 | Trên `16-judge-desk.png`, bấm **`+1`** khi tiêu chí đang trống (`null`) **nhảy vọt thẳng lên `70%` (`18/25`, `21/30`, `14/20`)!** — hành vi bất ngờ và **tạo lại thiên lệch neo điểm (anchor bias)**! | Khi `null`, bấm `+1` đi từ `1` (hoặc đặt 3 nút mốc rubric trung tính `Thấp / Đạt / Xuất sắc` ghi rõ nhãn) thay vì nhảy ngầm lên 70% | P1 | Mã |
| R2-BG-05 | **Thanh trượt `<input type="range">` khi đang `null` (chưa chấm) vẫn vẽ nút tròn ở vị trí `0`** — dễ khiến Giảng viên nhầm là đã cho `0 điểm` | Làm mờ nút thumb (`.is-unset`) cho tới khi Giảng viên chạm/chọn giá trị, kèm dòng `"Kéo hoặc nhập số để chấm"` | P2 | Ảnh |
| R2-BG-06 | Phòng **`C401`** trong dữ liệu mẫu đang **đã chốt khóa (`finalsLocked = true`)**, nhưng **toàn bộ 3 đội của Tiến sĩ Phạm Lan Anh đều `— / 100 (Chưa chấm)`** (`16-judge-desk.png`) — mâu thuẫn nghiệp vụ! | Seed sẵn điểm đã chấm của `anh.pl@vinuni.edu.vn` cho C401 (vì phòng đã chốt khóa!), giữ `duc.nm@vinuni.edu.vn` ở H209 (chưa khóa) có đội chưa chấm trống để demo `—/100` | P1 | Ảnh |
| R2-BG-07 | Bảng đối chiếu nhanh chỉ ghi tiêu đề cột **`TC1`, `TC2`, `TC3`, `TC4`** — hơi tắt, Giảng viên phải liếc sang phải mới nhớ TC3 là gì | Ghi ngắn dễ hiểu: `Bài toán`, `AI thật`, `Kiểm thử`, `Pitch` (vừa đủ 1 dòng) + hiện điểm trung bình phòng | P2 | Ảnh |
| R2-BG-08 | **Danh sách đội Chung kết bị cắt cứng `LIMIT 3`** ở `evalRoutes.js` line 309 — phòng H209 có 6 cụm (+1 suất đặc cách hòa = **7 đội Chung kết phòng**) sẽ bị **mất 4 đội không chấm được!** | Đánh dấu cờ `is_finalist` trên bảng `teams` (hoặc cho Trưởng phòng chọn danh sách đội Chung kết phòng từ 2–8 đội) thay vì `LIMIT 3` | P0 | Mã |
| R2-BG-09 | Chưa có chế độ **xem trước tự động (1 khung PDF/Slide nhúng lớn)** mà bắt bấm `Bật xem trước trực tiếp` rồi nếu đổi link toàn app đều chung 1 biến `STATE.livePreviewEnabled` | Tách trạng thái bật khung nhúng theo từng URL; thêm nút `Phóng to Slide` ra modal 90% màn hình | P2 | Ảnh |
| R2-BG-10 | Thanh **Rubric 4 tiêu chí** hiện 1 dòng chữ xám `11.5px` khá nhỏ (`0–10: Mơ hồ · 11–18: Có nhu cầu rõ · 19–25: ...`) — khó đọc khi phòng tắt đèn chiếu máy chiếu | Đổi thành 3 mức thẻ bấm nhẹ (sáng mức tương ứng với số điểm Giảng viên đang kéo!) để đối chiếu rubric tức thì | P2 | Ảnh |
| R2-BG-11 | Thiếu **Nút gửi phản hồi nhận xét (Điểm mạnh / Góp ý)** cho đội thi sau khi khóa sổ Vòng 2 | Khi phòng đã chốt khóa, cho thành viên đội xem phần `Điểm mạnh` & `Góp ý` (ẩn tuyệt đối `Ghi chú riêng`!) trên màn Tiến trình đội | P2 | Mã |
| R2-BG-12 | Trên `16-judge-desk.png`, 3 ô nhận xét bị đẩy sát mép dưới 1080px, nút `Lưu phiếu` nằm ngoài màn hình đầu | Thu gọn padding tiêu chí nhẹ lại hoặc làm thanh **`Tổng: 84/100 · [Lưu phiếu] [Lưu & sang đội tiếp]`** dính ở đáy thẻ chấm điểm | P2 | Ảnh |
| R2-BG-13 | Thiếu bộ đếm tổng thể **`Đã chấm xong 1 / 3 đội`** và nút **`Xác nhận hoàn tất toàn phòng`** gửi tín hiệu cho Trưởng phòng ở Warroom | Thêm progress pill trên header + nút `Báo đã chấm xong phòng` | P2 | Ảnh |
| R2-BG-14 | **Chế độ nền tối (Dark Mode)** riêng cho Bàn chấm (vì lúc Chung kết phòng thường tắt đèn để chiếu Slide, màn trắng rất chói mắt Giảng viên!) | Thêm nút `Chế độ phòng tối` trên header Bàn chấm (lưu vào `localStorage`) | P3 | Mã |

## C. Màn chiếu Sân khấu 16:9 (`15-rl-stage.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-MC-01 | Phím `ArrowRight` / `Space` hé lộ giải tiếp theo, nhưng **KHÔNG có phím `ArrowLeft` để lùi lại** nếu MC lỡ tay bấm đúp làm lộ luôn Giải Nhất! | Thêm `ArrowLeft` lùi 1 bậc (`rev - 1`), phím `0` ẩn tất cả, phím `B` bật/tắt `Màn chờ giữa giờ`, phím `F` bật toàn màn hình | P1 | Mã |
| R2-MC-02 | Nền `.stage-canvas` chưa có **chỉ báo phím tắt nhỏ ở chế độ cửa sổ** (chỉ ghi `→` ở nút cuối) | Thêm dòng gợi ý phím tắt tinh tế (ẩn khi fullscreen): `→ Hé lộ · ← Lùi · B Màn chờ · F Toàn màn hình` | P3 | Ảnh |
| R2-MC-03 | Khi phòng **chưa chốt khóa (`!finalsLocked`)**, cảnh báo vàng hiện ở trên — nhưng vẫn cho bấm `Hé lộ` tới Giải Nhất rất dễ chiếu nhầm kết quả nháp! | Khi `!finalsLocked` và bấm `Hé lộ`, yêu cầu xác nhận 1 lần `"Kết quả Phòng H209 chưa chốt khóa — bạn chắc chắn muốn chiếu thử?"` | P1 | Ảnh |
| R2-MC-04 | Trên `15-rl-stage.png`, **3 hạng có chiều cao và cỡ chữ giống nhau (`23px`)** — khi công bố `#1 Giải Nhất`, thiếu điểm nhấn thị giác xứng đáng cho đội vô địch! | Khi `#1` được hé lộ: tăng cỡ tên đội (`32–36px`), viền vàng đồng tinh tế (không dùng gradient text / emoji / pulse!), huy hiệu nổi bật hơn `#2` và `#3` | P2 | Ảnh |
| R2-MC-05 | Thứ tự đang xếp `#1` trên cùng, `#3` dưới cùng — khi ở fullscreen trên máy chiếu lớn, thêm chế độ **Tiêu điểm 1 giải (Spotlight card full 16:9)** rồi mới gom về bảng 3 giải! | Thêm công tắc `Chế độ Tiêu điểm / Bảng 3 giải` để chụp ảnh trao thưởng cực đẹp | P2 | Ảnh |
| R2-MC-06 | Thiếu chế độ **Chiếu giải Đội Được Yêu Thích Nhất** (từ Bình chọn) và **Chiếu đồng hồ đếm ngược / QR bình chọn** ngay trên Màn chiếu! | Thêm 3 tab màn chiếu: `Trao giải Phòng` · `Đội Yêu Thích Nhất` · `Màn chờ & Đồng hồ` | P2 | Mã |
| R2-MC-07 | Thiếu **logo VinUni / tên chương trình & ngày sự kiện** đẹp, cân đối tỷ lệ `aspect-ratio: 16/9` thực sự (hiện trên `15-rl-stage.png` chiều cao hơi dẹt `~420px`) | Đặt `min-height: 520px; justify-content: space-between` và khi `:fullscreen` căn giữa đẹp cho cả máy chiếu 16:9 lẫn 16:10 | P2 | Ảnh |
| R2-MC-08 | Nguồn `winners` lấy từ `diagnostic_note LIKE 'Giải Nhất%'` thay vì **điểm đã chốt thực tế của Vòng 2 (`finals_audit_ballots` / `judge_scores`)!** | Ưu tiên tính top 3 từ bảng điểm Vòng 2 thật khi đã có phiếu chấm (fallback về dữ liệu seed nếu phòng chưa chấm) | P1 | Mã |

## D. Duyệt 4 Mốc — Góc nhìn Huấn luyện viên cụm (`rl-gates`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-HL-01 | `Huấn luyện viên hỗ trợ cụm` (ví dụ Đặng Trần Đạt phụ trách `Cụm 3 & 4` phòng `H209`) vào `Duyệt 4 Mốc` **thấy toàn bộ 33 đội cả phòng** thay vì mặc định lọc riêng 11 đội thuộc cụm mình phụ trách | Mặc định bật công tắc **`Chỉ Cụm của tôi (11)`** giống màn `Sơ đồ chỗ ngồi` (`zoneCoachMyOnly`) | P1 | Mã |
| R2-HL-02 | Khi HLV chọn **tín hiệu đội đang gọi hỗ trợ (`callingCoach`)**, không có **thanh báo động nổi ở đầu trang** hay âm báo nhẹ — HLV phải tự mở `Sơ đồ phòng` mới biết có đội giơ tay! | Hiển thị strip gọn trên đầu màn hình cho HLV cụm: `"Đội 4Changlinhngựlâm (Cụm 4) đang gọi hỗ trợ · [Xem vị trí] [Đã tới]"` | P1 | Mã |
| R2-HL-03 | Đánh giá `Cần sửa` ở `Mốc 1–4` không tự gửi tin nhắn/thông báo cho Nhóm trưởng → đội phải tự vào lại màn nộp bài mới biết bị trả về | Tự động tạo 1 tin nhắn/thông báo ghim tới 4 thành viên đội khi HLV bấm `Cần sửa` | P1 | Mã |
| R2-HL-04 | Chưa có nút **duyệt nhanh "Đạt tất cả 4 điều kiện"** khi HLV đã kiểm tra đủ 4 link (phải tick 4 lần liên tiếp) | Thêm 1 nút `Đánh dấu đủ 4/4` (kèm confirm nếu thiếu link Slide/Video) | P3 | Mã |
