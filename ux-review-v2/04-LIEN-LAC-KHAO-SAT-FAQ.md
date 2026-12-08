# 04 · Liên lạc, Khảo sát, Câu hỏi thường gặp (FAQ) & Việc cần làm

Nguồn: **[Đo]** đã chạy thử · **[Ảnh]** thấy trên ảnh (`09-comm-hub.png`, `11-faq-hub.png`, `21-mobile-checklist.png`, `22-mobile-survey.png`) · **[Mã]** đọc mã. Mức: **P0 → P3**.

## A. Kênh Liên lạc & Chống sót tin (`09-comm-hub.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-LL-01 | **Mâu thuẫn huy hiệu chưa đọc:** Trên `09-comm-hub.png`, 2 kênh có `1 chờ` + `1 chờ` = 2 câu hỏi chờ, nhưng mục `Liên lạc` trên thanh bên trái **không hiện số `2` cho Điều phối tổng** (trong khi Trưởng phòng ở `14-rl-warroom.png` lại hiện `2`!) | Đồng bộ công thức đếm badge `Liên lạc` (thông báo bắt buộc chưa đọc + câu hỏi `Chờ tiếp nhận` trong phạm vi vai trò) cho cả Admin | P1 | Ảnh |
| R2-LL-02 | Ô tìm kiếm trong kênh **bắt bấm nút `Tìm` hoặc `Enter`**, trong khi mọi ô tìm kiếm khác (Tài khoản, Đội thi, FAQ, Khảo sát) đều lọc trực tiếp khi gõ | Thêm debounce 250ms tự gọi API lọc khi gõ + nút `×` xóa nhanh từ khóa (giữ nguyên focus ô nhập!) | P1 | Ảnh |
| R2-LL-03 | Mỗi luồng tin lặp tới **4 điều khiển cùng lúc** (`Trả lời`, dropdown `Chờ tiếp nhận`, `Chuyển lên Giảng viên`, `Đưa vào FAQ`) — kể cả luồng **`Đã giải đáp`** vẫn hiện đủ 4 nút! | Luồng `Đã giải đáp` thu gọn còn `Trả lời` + menu `⋯` (`Mở lại`, `Đưa vào FAQ`); hiển thị nhãn `"Đã đưa vào FAQ ✓"` nếu `promotedToFaq === true` | P1 | Ảnh |
| R2-LL-04 | Trả lời tin nhắn phải mở **modal rời** (`openReplyModal`) che mất các câu trả lời trước đó trong luồng | Cho phép khung **trả lời nhanh inline** mở ngay dưới luồng (nhấn `Enter` hoặc `Cmd+Enter` gửi) | P1 | Mã |
| R2-LL-05 | Kênh `Học viên ↔ Huấn luyện viên` **không lọc được theo Phòng thi / Cụm thi** — khi 169 đội cùng nhắn, HLV phòng H209 phải đọc lẫn tin của C401 và D305! | Thêm chip/dropdown `Phòng của tôi / Tất cả phòng` + chip lọc theo `Chủ đề` (`tag`) | P1 | Mã |
| R2-LL-06 | Khi đang ở `Thông báo Ban Tổ Chức`, phần **danh sách tin cũ** phía dưới lặp lại chính nội dung của khối **Theo dõi Xác nhận Đọc** phía trên! | Tách rành mạch: trên là `Thông báo bắt buộc xác nhận đọc`, dưới chỉ hiện `Thông báo thường (không bắt buộc đọc)` hoặc gộp thành 1 danh sách thống nhất có chip lọc | P2 | Mã |
| R2-LL-07 | Modal **`Phát thông báo`** chưa cho nhắm mục tiêu theo **1 phòng cụ thể** (ví dụ chỉ báo riêng phòng `C401` đổi giờ nghỉ trưa) | Thêm lựa chọn `Chỉ 1 phòng...` (`H209..D305`) bên cạnh Toàn sự kiện / Nhân sự / Học viên | P1 | Mã |
| R2-LL-08 | Chưa có nút **Thu hồi / Chỉnh sửa / Xóa** thông báo bắt buộc vừa phát nhầm (ví dụ gõ nhầm `14:30` thành `13:40`) | Thêm `Sửa thông báo` (ghi nhãn `Đã chỉnh sửa · HH:mm`) và `Thu hồi` (có confirm modal) cho Admin | P1 | Mã |
| R2-LL-09 | Nút `Nhắc tất cả chưa đọc (N)` ở bảng Unread Radar **bắn ngay không xác nhận và không có giới hạn tần suất (spam)** | Thêm confirm + hiện thời điểm nhắc gần nhất (`Đã nhắc 12 phút trước`) | P2 | Mã |
| R2-LL-10 | Dữ liệu Unread Radar ở Backend cắt ở **40 người** (`slice(0, 40)`), nhưng giao diện **không hiển thị dòng cảnh báo `unreadTruncated` (`Đang hiện 40 / 120 người chưa đọc`)** | Hiện dòng thông báo + ô tìm tên + nút `Xuất CSV người chưa đọc` để HLV gọi tên tại phòng | P1 | Mã |
| R2-LL-11 | `Đưa vào FAQ` đẩy thẳng câu hỏi thô của sinh viên lên FAQ công khai mà **không cho Admin sửa lại câu chữ cho gọn, lịch sự** | Mở sẵn `openFaqModal` điền trước câu hỏi + câu trả lời để Admin biên tập 5 giây rồi mới đăng | P2 | Mã |
| R2-LL-12 | Trên Mobile (`390×844`), danh sách 4 kênh xếp dọc phía trên đẩy nội dung chat tuột xuống dưới 380px | Đổi danh sách 4 kênh thành **tab cuộn ngang 1 dòng** trên màn hình `≤ 820px` | P1 | Mã |
| R2-LL-13 | Không có chức năng **Ghim câu hỏi thường gặp trong kênh** hoặc **Đính kèm liên kết ảnh chụp lỗi** | Thêm nút ghim cho HLV và nhận diện tự động URL `https://` bấm được trong nội dung tin nhắn | P3 | Mã |

## B. Khảo sát & Trình tạo Khảo sát (`22-mobile-survey.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-KS-01 | **Không thể xem thống kê từng khảo sát cụ thể:** tab `Theo dõi Đóng góp` **khóa cứng chỉ vẽ biểu đồ của khảo sát `S1`** (`surveys.find(s => s.id === 'S1')`) và chỉ vẽ **đúng 1 câu hỏi `single` đầu tiên**! | Thêm `<select>` chọn khảo sát (kể cả khảo sát Nhóm trưởng tự tạo!) và vẽ biểu đồ **tất cả các câu** (`rating` = trung bình + cột 1–5, `single/multi` = thanh ngang %, `text` = danh sách câu trả lời tự do) | P0 | Mã |
| R2-KS-02 | Sau khi điền khảo sát `S1` xong, học viên **không xem lại được đáp án mình đã gửi** (mọi ô quay về trống và bị disable khi tải lại trang vì `STATE.surveyAnswers` chỉ nằm trên RAM!) | Trả `myAnswers` từ `GET /api/surveys` để điền lại đúng lựa chọn đã gửi ở chế độ chỉ xem | P1 | Mã |
| R2-KS-03 | Bấm nút thang điểm `1..5` hoặc radio trong khảo sát gọi `renderApp()` — nếu đang gõ dở câu text phía trên rồi bấm radio, cảm giác bị giật nhẹ | Cập nhật trạng thái `aria-pressed` và thanh tiến độ cục bộ thay vì dựng lại cả trang | P2 | Mã |
| R2-KS-04 | Trình **Tạo Khảo sát mới** thiếu: **đổi thứ tự câu hỏi (`↑ / ↓`)**, **nhân bản câu hỏi**, **xem trước (Preview)**, và **đóng/xóa khảo sát** sau khi xuất bản | Thêm nút `↑`, `↓`, `Nhân bản` trên mỗi câu hỏi, nút `Xem trước` modal, và nút `Đóng khảo sát` cho chủ khảo sát/Admin | P1 | Mã |
| R2-KS-05 | Bấm `Thêm câu hỏi mới` tạo câu có `text: ''` nhưng bấm `Xuất bản khảo sát` ở Backend vẫn tự đặt thành `"Câu hỏi 3"` thay vì báo lỗi quên nhập nội dung | Validate phía client & server bắt buộc mỗi câu hỏi phải có nội dung tối thiểu 3 ký tự | P2 | Mã |
| R2-KS-06 | Trên Mobile `22-mobile-survey.png`, thanh tab cuộn ngang bị **cắt lửng chữ `Đánh giá Ch`** không có vệt mờ (fade hint) báo hiệu có thể vuốt sang phải | Thêm `mask-image` hoặc vệt mờ nhẹ ở mép phải khi còn nội dung cuộn + nút rút gọn tên tab (`Điền (3)` · `Đóng góp` · `Chất lượng`) | P2 | Ảnh |
| R2-KS-07 | Khi thành viên đội tạo khảo sát (nhóm trưởng tạo `S3`), Backend chặn tự điền (tốt!), nhưng **giao diện vẫn để nút `Gửi khảo sát` sáng** — điền xong hết bấm mới báo lỗi `400`! | Kiểm tra `curSurvey.isCreatedByMe && !curSurvey.isBtc` để khóa form từ đầu kèm nhãn `"Khảo sát do bạn tạo — chia sẻ link cho đội khác điền"` + nút `Chép liên kết` | P1 | Mã |
| R2-KS-08 | Thiếu **chia sẻ liên kết trực tiếp tới 1 khảo sát** (ví dụ `#survey-hub?id=S2`) để đội gửi vào kênh `Kết nối giữa Học viên` mời phỏng vấn chéo | Hỗ trợ tham số khảo sát trong hash + nút `Đăng mời điền vào kênh Học viên` 1-click | P2 | Mã |
| R2-KS-09 | `Theo dõi Đóng góp` chỉ thống kê từng cá nhân, chưa có **tổng hợp theo Đội thi / theo Phòng** (ví dụ đội nào chưa đủ 100% thành viên làm khảo sát cuối buổi) | Thêm tùy chọn gom nhóm `Theo Đội thi` và hiển thị `4/4 đã điền` | P2 | Mã |
| R2-KS-10 | Thiếu ước lượng thời gian điền (`~1 phút · 4 câu`) trên thẻ danh sách khảo sát | Tự tính `Math.max(1, Math.ceil(s.questions.length * 0.4)) + ' phút'` hiện cạnh số phản hồi | P3 | Ảnh |

## C. Câu hỏi thường gặp — FAQ (`11-faq-hub.png` / `13-view-as-member`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-FQ-01 | **3 câu hỏi được ghim bị LẶP LẠI 2 LẦN trên cùng 1 màn hình** — vừa hiện ở `Câu hỏi Quan trọng được ghim (3)`, vừa hiện y nguyên bên dưới trong từng chuyên mục! | Khi đã hiển thị khối `Được ghim` ở đầu trang, ẩn chúng khỏi danh sách chuyên mục bên dưới (hoặc chỉ giữ trong chuyên mục khi lọc riêng chuyên mục đó / đang tìm kiếm) | P1 | Ảnh |
| R2-FQ-02 | **Lệch tên chuyên mục:** Chip lọc ghi **`Kỹ thuật & Bảo mật khóa kết nối`**, nhưng tiêu đề dữ liệu thật ngay bên dưới vẫn ghi **`Kỹ thuật & Bảo mật khóa API (1)`** | Đồng bộ 1 nguồn tên chuyên mục duy nhất giữa `seed.js` và `app.js` (tốt nhất lấy danh sách chuyên mục động từ dữ liệu API) | P1 | Ảnh |
| R2-FQ-03 | Nút **`Chép liên kết`** chỉ sao chép `#faq-hub` chung chung — **không trỏ tới đúng câu hỏi và không tự bung `<details>`** khi người nhận mở! | Hỗ trợ `#faq-hub?q=F1` (tự cuộn tới và mở sẵn câu hỏi `F1` kèm viền sáng 2 giây) | P2 | Mã |
| R2-FQ-04 | Nội dung câu trả lời hiện là văn bản thuần 1 khối — **không hỗ trợ xuống dòng, danh sách gạch đầu dòng hay đường dẫn bấm được** | Tách đoạn theo `\n`, nhận diện dòng bắt đầu `- ` thành `<ul><li>`, nhận diện `https://` thành `<a>` (tạo DOM an toàn, không dùng `innerHTML`) | P2 | Mã |
| R2-FQ-05 | Bấm nút **`Có / Chưa rõ`** gọi `POST /feedback` rồi `renderApp()` → **đóng sập tất cả các câu hỏi `<details>` khác đang mở!** | Cập nhật cục bộ số đếm `(N)` và class nút mà không dựng lại toàn trang | P2 | Mã |
| R2-FQ-06 | Thiếu **số lượt xem & tỷ lệ hữu ích (`92% thấy có ích`)** dành riêng cho Admin ở `Chế độ chỉnh sửa` để biết câu nào cần viết lại | Khi `faqEditMode === true`, hiện badge `Có ích: 12 / 14` và cảnh báo câu có nhiều lượt `Chưa rõ` | P2 | Mã |
| R2-FQ-07 | Có thể ghim **quá 3 câu** nhưng đầu trang cắt `slice(0, 3)` mà không báo cho Admin khi ghim câu thứ 4 | Hiện cảnh báo nhẹ trong modal FAQ: `"Đã ghim 3/3 câu tối đa ở đầu trang — ghim thêm sẽ thay thế câu cũ nhất"` | P3 | Mã |
| R2-FQ-08 | Thiếu nút **`Mở tất cả / Thu gọn tất cả`** khi người dùng muốn đọc lướt nhanh thể lệ trước giờ thi | Thêm 1 nút chữ nhỏ ở góc phải danh sách | P3 | Ảnh |

## D. Việc cần làm — Checklist Mốc Thời gian (`21-mobile-checklist.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-CK-01 | Lỗi định nghĩa **Quá hạn (`overdue`)** ở Backend (`engageRoutes.js` line 649): **cứng nhắc đánh mọi việc `Thứ Sáu` chưa tích là quá hạn**, kể cả khi sự kiện chưa tới Thứ Bảy hoặc khi đã có việc Thứ Bảy sáng quá giờ (`10:00`)! | So sánh `due_at` (ISO datetime thật) với đồng hồ hiện tại hoặc `event_config.current_stage` | P1 | Mã |
| R2-CK-02 | Chỉ mới có **2 việc (`mb1`, `ad2`) tự động đánh dấu hoàn thành** (`autoDoneMap`); hàng loạt việc thật như *"Nộp Mốc 1–4"*, *"Điền khảo sát"*, *"Nộp phiếu 100 điểm"*, *"Chấm đủ 3 đội"* vẫn bắt **tích tay**! | Nối tự động `autoDone` với DB thật (`team_milestones`, `survey_responses`, `cluster_ballots`, `judge_scores`, `finals_room_locks`) | P1 | Mã |
| R2-CK-03 | **Mất bộ lọc `Tất cả / Cần làm / Đã xong`** đã có ở bản cũ (hiện gom hết `Đã xong` vào `<details>` đóng ở đáy, không còn đếm riêng số việc `Quá hạn`) | Thêm chip đếm gọn `Quá hạn (N)` · `Hôm nay (M)` ngay trên thanh tiến độ | P2 | Ảnh |
| R2-CK-04 | Tệp xuất lịch **`.ics`** thiếu trường `DTEND` (30 phút mặc định), thiếu múi giờ `TZID=Asia/Ho_Chi_Minh`, và thiếu `VALARM` nhắc trước 15 phút | Bổ sung `DTEND`, `TZID=Asia/Ho_Chi_Minh` và `BEGIN:VALARM TRIGGER:-PT15M` để Google Calendar / Apple Calendar nhắc chuẩn giờ Việt Nam | P2 | Mã |
| R2-CK-05 | Người dùng **không thêm được việc ghi chú cá nhân** (ví dụ HLV tự ghi *"Mượn thêm 2 dây nối dài ổ cắm cho Cụm 5"*) | Thêm ô `+ Thêm việc cá nhân` lưu theo `user_id` | P2 | Mã |
| R2-CK-06 | Tab **`Toàn đội vận hành`** của Admin không có nút **Nhắc nhân sự chậm tiến độ** và không lọc được theo phòng | Thêm nút `Nhắc nhanh` trên mỗi dòng nhân sự chưa xong việc quá hạn + thanh `meter` % tiến độ | P2 | Mã |
| R2-CK-07 | Khối `Việc tiếp theo` trên `21-mobile-checklist.png` **lặp nguyên 100% nội dung** với dòng đầu tiên trong danh sách ngay dưới thanh tiến độ | Đánh dấu dòng đầu tiên gọn lại hoặc không lặp lại thẻ `nextItem` khi nó là việc duy nhất còn lại | P2 | Ảnh |
| R2-CK-08 | Trên `21-mobile-checklist.png`, nhãn `Thứ Bảy 29/11 · 10:00` dùng font mono to hơi chênh với chip `Việc tiếp theo` bên cạnh | Đổi sang font thường, cỡ 12px `tabular-nums`, căn giữa dọc với chip | P3 | Ảnh |
| R2-CK-09 | Khi tích xong việc **cuối cùng (100%)**, chỉ đổi sang alert xanh tĩnh — không cho biết bước tiếp theo của sự kiện là gì | Hiện thẻ tóm tắt `"Đã xong toàn bộ 6/6 việc · Sẵn sàng cho Lễ Vinh danh 17:30"` + link nhanh sang Bình chọn / Khảo sát | P3 | Mã |
| R2-CK-10 | Khối `<details>Đã hoàn thành (N việc)</details>` không có mũi tên rõ và thiếu nhãn thời điểm hoàn thành (`Xong lúc 09:42`) | Lưu & hiển thị `updated_at` trên từng mục đã hoàn thành | P3 | Mã |
