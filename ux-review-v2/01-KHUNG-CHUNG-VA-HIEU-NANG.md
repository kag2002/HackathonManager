# 01 · Khung chung, điện thoại, trợ năng, hiệu năng

Nguồn: **[Đo]** đã chạy thử · **[Ảnh]** thấy trên ảnh · **[Mã]** đọc mã. Mức: P0 → P3.

## A. Thanh bên và thương hiệu

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-HT-01 | Ô tìm kiếm trong trang (Sơ đồ phòng, Đội thi, FAQ…) dựng lại cả trang mỗi ký tự: ô nhập mất focus, gõ được đúng 1 ký tự | Tách vùng danh sách ra khỏi `renderApp()`; chỉ vẽ lại vùng kết quả (đã có mẫu `drawFaqs()`/`drawTeamsTable()`). Riêng `roomTeamSearch` còn gọi `renderApp()` | P0 | Đo |
| R2-HT-02 | Chữ "HackOS" trên cùng thanh bên bị cắt mép trên (y≈8px), tên sự kiện xuống dòng làm số "5" đứng riêng một dòng | Đặt `line-height`, padding trên 14px; rút còn "Hackathon AI · K5" hoặc cho phép 2 dòng đều | P2 | Ảnh |
| R2-HT-03 | Nhãn "Hỏi đáp (FAQ)" còn viết tắt tiếng Anh dù đã cấm viết tắt khó hiểu | Đổi thành "Câu hỏi thường gặp" (thanh bên rộng đủ), "Hỏi đáp" trên thanh đáy điện thoại | P2 | Ảnh |
| R2-HT-04 | Nhóm "Lịch trình & Giao tiếp" trộn Việc cần làm, Liên lạc, Bình chọn, Khảo sát, FAQ: năm mục khác bản chất chung một tiêu đề | Tách "Việc của tôi" (Việc cần làm) khỏi "Cộng đồng" (Liên lạc, Bình chọn, Khảo sát, FAQ) | P3 | Ảnh |
| R2-HT-05 | Nút thu gọn thanh bên (mũi tên `<`) nằm cạnh logo, không có nhãn hiển thị, người dùng mới không biết là nút | Thêm tooltip "Thu gọn menu" và phím tắt `[` | P3 | Ảnh |
| R2-HT-06 | Thanh bên không nhớ trạng thái thu gọn sau khi tải lại | Lưu vào `localStorage` | P3 | Mã |
| R2-HT-07 | Chân thanh bên có 2 nút to ngang nhau: "Cần hỗ trợ? Nhắn Ban Tổ Chức" và "Đăng xuất" — dễ bấm nhầm đăng xuất | Đăng xuất đổi sang dạng chữ nhỏ (liên kết), có xác nhận nếu đang có bản nháp chưa nộp | P2 | Ảnh |
| R2-HT-08 | Huy hiệu đỏ "3" ở "Đội thi" không giải thích là 3 gì | Tooltip "3 đội cần xử lý"; màu đỏ chỉ dùng khi quá hạn, còn lại dùng cam | P2 | Ảnh |

## B. Thanh chặng sự kiện (dưới thanh đỉnh)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-HT-09 | "Chặng 4" xuất hiện **hai lần** trong cùng một dòng: nhãn xanh "Chặng 4" rồi "28–29/11/2026 · Chặng 4 · Theo dõi 4 Mốc…" | Bỏ chữ "Chặng 4" thứ hai; còn "Chặng 4/6 · Theo dõi 4 Mốc & Chuẩn bị Vòng 2" | P1 | Ảnh |
| R2-HT-10 | Dòng "Kế tiếp: Mốc 4 · Khóa sổ Slide & Video (Thứ Bảy 29/11 · 14:30)" in đậm cùng cỡ với nhãn chặng → không biết đâu là thông tin chính | Biến thành "Còn 04:12:30 đến hạn Mốc 4" đếm ngược sống, đổi sang cam khi dưới 1 giờ, đỏ khi dưới 15 phút | P1 | Ảnh |
| R2-HT-11 | "Cập nhật 01:46" ở góc phải không có nút làm mới; dữ liệu có cũ hay không là điều người điều phối cần biết | Biến thành nút "Làm mới · 01:46"; tự làm mới 60 giây ở trang vận hành | P1 | Ảnh |
| R2-HT-12 | Thanh chặng chỉ hiện cho vai trò nào cũng như nhau; học viên không cần "Theo dõi 4 Mốc & Chuẩn bị Vòng 2" | Mỗi vai trò một câu: học viên "Việc bạn cần làm trước 14:30", HLV "Còn 5 đội chưa nộp Mốc 4" | P2 | Ảnh |
| R2-HT-13 | Ngày giờ viết kiểu "Thứ Bảy 29/11 · 14:30" ở chỗ này nhưng "T6 28/11" ở thông báo và "29/11 · 08:18" ở bảng tài khoản: 3 kiểu cho cùng một thứ | Chuẩn hoá một hàm `formatTime()`: "Hôm nay 14:30", "Mai 09:00", "T7 29/11 14:30" | P1 | Ảnh |

## C. Thông báo bắt buộc (khung vàng đầu trang)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-HT-14 | Khung vàng chiếm 150px (desktop) và **~260px (điện thoại)** ở **mọi trang**, kể cả khi người dùng đang ở đúng trang Liên lạc | Chỉ hiện bản đầy đủ ở Tổng quan/Liên lạc; các trang khác thu thành 1 dòng 40px "1 thông báo chưa đọc · Xem" | P0 | Đo |
| R2-HT-15 | Hai nút "Xem mốc kế tiếp" và "Tôi đã đọc & nắm rõ" ngang hàng; nút đầu không liên quan đến thông báo đang đọc | Chỉ để một nút "Tôi đã đọc"; "Xem mốc kế tiếp" đã có ở thanh chặng | P1 | Ảnh |
| R2-HT-16 | Bấm "Tôi đã đọc" xong không có hoàn tác; bấm nhầm là mất thông báo vĩnh viễn | Toast "Đã xác nhận · Hoàn tác" 6 giây | P2 | Mã |
| R2-HT-17 | Nội dung thông báo dài hiện đủ, không cắt | Cắt 3 dòng + "Xem thêm" | P2 | Ảnh |
| R2-HT-18 | Dấu thời gian "22:15 · T6 28/11" ở font đơn cách (mono) tạo cảm giác như mã lệnh | Dùng font thường, màu phụ | P3 | Ảnh |
| R2-HT-19 | Với thông báo khẩn (`urgency: urgent`) chưa có kiểu hiển thị riêng khác thông báo thường | Viền đỏ, biểu tượng khác, ghim trên cùng | P2 | Mã |

## D. Điện thoại 390×844

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-MB-01 | Chồng đầu trang: đỉnh 52 + thanh chặng **115** + thông báo ~260 → tiêu đề trang ở y=451/844 (**53%**) | Thanh chặng thu 1 dòng 32px, cuộn đi khi kéo xuống; thông báo thu gọn (R2-HT-14) | P0 | Đo |
| R2-MB-02 | Thanh đáy 65px: nhãn xuống dòng không đều ("Hỏi đáp (FAQ)" 2 dòng, "Nộp Mốc 1 → 4" 2 dòng, "Tiến trình đội" 1 dòng) → các biểu tượng lệch hàng | Nhãn ≤ 9 ký tự một dòng ("Tiến độ", "Việc", "Bình chọn", "Hỏi đáp", "Thêm") | P1 | Ảnh |
| R2-MB-03 | Mục "Thêm" dùng cùng biểu tượng lưới với "Tiến trình đội" | Đổi sang biểu tượng ba chấm; mở ngăn kéo từ dưới lên | P1 | Ảnh |
| R2-MB-04 | Thanh đáy che nội dung cuối trang; `padding-bottom: 78px` đủ cho 65px nhưng thanh dính "Đã chia / Còn lại" của phiếu 100 điểm chưa kiểm tra có nằm trên thanh đáy | Đặt `bottom: calc(65px + env(safe-area-inset-bottom))` cho thanh dính | P1 | Mã |
| R2-MB-05 | Các chip bước "1. Đăng ký đội … 4. Quỹ 100 điểm" xuống 2 hàng tốn 130px, lại lặp với menu | Thanh tiến độ 4 chấm 1 hàng ("Bước 4/4 · Quỹ 100 điểm") | P1 | Ảnh |
| R2-MB-06 | Phiếu 100 điểm: bộ `−5 [0] +5` chiếm 55% chiều ngang nên mô tả sản phẩm bị ép 3–4 dòng hẹp | Xếp dọc: mô tả đủ rộng, bộ tăng giảm full-width bên dưới | P1 | Ảnh |
| R2-MB-07 | Nút "Xuất lịch (.ics)" đứng riêng một hàng dưới tiêu đề, lẻ loi | Đưa vào menu "⋯" cạnh tiêu đề | P3 | Ảnh |
| R2-MB-08 | Tiêu đề "Việc cần làm · Thành viên đội" xuống 1 dòng to 28px, trong khi mô tả bị ẩn hoàn toàn trên điện thoại | Giảm cỡ tiêu đề 22px; cho phép 1 dòng mô tả ngắn thay vì ẩn | P2 | Ảnh |
| R2-MB-09 | Không có kéo-để-làm-mới | Pull-to-refresh hoặc nút làm mới cố định | P2 | Mã |
| R2-MB-10 | Chưa thử xoay ngang (landscape) và chữ cỡ lớn của hệ điều hành | Kiểm tra 844×390 và `font-size` hệ thống 130% | P2 | Mã |

## E. Trợ năng và bàn phím

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-TN-01 | Các chip dùng chuyển tab (Quality: "Tổng quan / Theo 7 phòng / Hành động") giống hệt chip lọc, chỉ dùng `aria-pressed` | Dùng `role="tablist"`/`tab`/`tabpanel`, mũi tên trái phải chuyển tab; giữ chip cho bộ lọc | P1 | Mã |
| R2-TN-02 | Ô cụm trong sơ đồ là `div role="button"` chứa các chip `span` có `onClick` → nút lồng nút, đọc màn hình đọc sai | Ô cụm là `section` có tiêu đề; chỉ chip là nút | P1 | Mã |
| R2-TN-03 | Kéo-thả chip đội chỉ dùng chuột; đường thay thế (ngăn kéo "Chuyển cụm") phải gõ tay tên cụm | Ô chọn cụm là danh sách thả xuống; thêm phím `M` để mở chuyển cụm cho chip đang focus | P1 | Mã |
| R2-TN-04 | Chấm màu trạng thái ở bảng Đội thi (Mốc 1–4) chỉ phân biệt bằng màu; người mù màu không đọc được | Thêm hình khác nhau (✓ tròn đặc / vòng rỗng / khóa) và `title` "Mốc 2: đã khóa" | P1 | Ảnh |
| R2-TN-05 | Thông báo `toast` biến mất sau 4 giây, kể cả lỗi | Lỗi giữ tới khi bấm đóng (WCAG 2.2.1); vùng `aria-live="assertive"` cho lỗi | P1 | Mã |
| R2-TN-06 | Chữ "Chuẩn" trên biểu đồ trụ cột bị đè dưới thanh đầu tiên | Đặt nhãn phía trên vạch, nền trắng | P2 | Ảnh |
| R2-TN-07 | Màu cam đất `#9A3412` trên nền cam nhạt: chưa đo tỷ lệ tương phản cho huy hiệu "Chờ tiếp nhận", "Chưa kích hoạt" | Đo bằng công cụ; mục tiêu ≥ 4,5:1 | P2 | Ảnh |
| R2-TN-08 | Vòng focus của nút trong nền tối (thanh Xem thử) chưa kiểm tra | Viền focus trắng 2px trong `#preview-banner` | P2 | Mã |
| R2-TN-09 | Mọi hộp thoại `<dialog>` chưa trả focus về nút đã mở sau khi đóng | Lưu `document.activeElement` trước `showModal()` và khôi phục khi `close` | P2 | Mã |
| R2-TN-10 | Bảng 169 hàng không có `<caption>` và tiêu đề cột `scope="col"` | Thêm `caption` ẩn và `scope` | P3 | Mã |
| R2-TN-11 | Liên kết "bỏ qua tới nội dung" đã có nhưng chưa thấy trên điện thoại bàn phím ngoài | Kiểm tra bằng Tab | P3 | Mã |
| R2-TN-12 | Hỗ trợ `prefers-reduced-motion` có, nhưng chưa có `prefers-contrast: more` | Thêm biến màu tương phản cao | P3 | Mã |

## F. Hiệu năng và độ ổn định

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-HN-01 | `renderApp()` xoá và dựng lại toàn bộ `#main-content` cho mọi thao tác nhỏ (bấm +5, đổi chip, gõ tìm) | Thay bằng cập nhật cục bộ (đã làm ở Bàn chấm); hoặc diff đơn giản theo khối | P1 | Đo |
| R2-HN-02 | Bảng Đội thi vẽ 36 → 169 hàng bằng DOM thuần mỗi lần gõ tìm | Gom nhóm theo phòng có thể thu gọn; cửa sổ ảo hoá (virtualization) khi > 80 hàng | P2 | Mã |
| R2-HN-03 | Ma trận Mốc nộp bài chỉ cắt 60 hàng đầu, không báo "còn 109 đội" | Phân trang hoặc nút "Xem thêm 60" kèm tổng | P1 | Mã |
| R2-HN-04 | Mỗi lần đổi trang gọi lại API dù dữ liệu vừa tải | Bộ nhớ đệm 15 giây theo trang + làm mới nền | P2 | Mã |
| R2-HN-05 | Không có trạng thái đang tải; trang cũ đứng im tới khi API trả (có lúc hiện "Đang tải…" trống) | Khung xương (skeleton) giữ đúng chiều cao | P2 | Mã |
| R2-HN-06 | Mất mạng chỉ hiện biểu ngữ ngoại tuyến, thao tác ghi thất bại không xếp hàng thử lại | Hàng đợi thử lại cho điểm danh, ghi nhật ký sự cố | P2 | Mã |
| R2-HN-07 | Phiên hết hạn trả `401` → quay về đăng nhập mất cả bản nháp mốc | Giữ bản nháp trong `localStorage` (đã có cho mốc), thêm cho phiếu 100 điểm và Bàn chấm | P1 | Mã |
| R2-HN-08 | Hai người cùng sửa một cấu hình phòng: người sau ghi đè không cảnh báo | Gửi `updated_at` cũ kèm `PATCH`, trả `409` nếu lệch | P2 | Mã |
| R2-HN-09 | CSS 1.900 dòng một tệp, chưa tách | Giữ nguyên (không có bước build) nhưng thêm mục lục đầu tệp | P3 | Mã |
| R2-HN-10 | `index.html` nạp phông web; chưa thấy `font-display: swap` | Kiểm tra để chữ không chớp | P3 | Mã |
