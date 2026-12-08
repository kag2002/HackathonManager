# 02 · Ban Tổ Chức (Điều phối tổng)

Định dạng: `[Mức] Mã · Vấn đề → Đề xuất`. Ảnh tham chiếu trong `scratch/qc-shots-v2/`.

---

## 1. Đăng nhập (`01-login.png`) — 5/10

**Nhận xét thẳng:** Trang đăng nhập trông như bảng kiểm thử nội bộ. Hai thẻ trôi giữa nền trắng, nửa dưới màn hình trống. Không có gì cho biết đây là Mini Hackathon K5 của VinUni. Bảng "Đăng nhập nhanh" lộ toàn bộ email, Mã học viên và vai trò của người thật.

- [P0] **DN-01 · Bảng đăng nhập nhanh lộ danh tính thật** → Chỉ bật khi `DEMO_MODE=1`; môi trường thật ẩn hoàn toàn.
- [P0] **DN-02 · Mật khẩu điền sẵn trong ô** → Ô trống; demo thì điền khi bấm thẻ vai trò.
- [P1] **DN-03 · Không có "Quên mật khẩu"** → Liên kết "Quên mật khẩu? Liên hệ HLV phòng của bạn" hoặc luồng đặt lại qua email.
- [P1] **DN-04 · Không có nút hiện mật khẩu** → Biểu tượng mắt trong ô.
- [P1] **DN-05 · Không có nhận diện sự kiện** → Bên trái: tên sự kiện, ngày, địa điểm, đếm ngược tới giờ khai mạc; bên phải: form.
- [P2] **DN-06 · Breadcrumb "Cổng Đăng nhập / Đăng nhập Hệ thống Hackathon" thừa** → Bỏ topbar trên trang đăng nhập.
- [P2] **DN-07 · Nhãn "Tên đăng nhập (Email hoặc Mã học viên)" dài** → Nhãn "Email hoặc Mã học viên"; ví dụ ở chữ gợi ý.
- [P2] **DN-08 · Không hướng dẫn Học viên lấy tài khoản ở đâu** → Dòng nhỏ: "Học viên: Nhóm trưởng sẽ gửi tài khoản sau khi đăng ký đội."
- [P2] **DN-09 · Lỗi sai mật khẩu chỉ hiện chung chung** → Giữ chung chung (bảo mật) nhưng thêm "Còn 4 lần thử trước khi tạm khóa 5 phút".
- [P2] **DN-10 · Không ghi nhớ tên đăng nhập** → Tùy chọn "Ghi nhớ trên máy này".
- [P2] **DN-11 · Thẻ vai trò giống hệt nhau, chỉ khác chữ** → Biểu tượng riêng cho 6 vai trò, nhóm "Ban Tổ Chức" và "Học viên".
- [P3] **DN-12 · Không đăng nhập bằng mã QR/đường dẫn một lần** → Đường dẫn đăng nhập một lần gửi qua email cho Học viên, đỡ phải gõ mật khẩu.
- [P3] **DN-13 · Không có chọn ngôn ngữ** → Không cần ngay, nhưng sinh viên quốc tế sẽ cần tiếng Anh.
- [P3] **DN-14 · Sau đăng nhập không chào theo vai trò** → Màn hình chào lần đầu: "Bạn là Nhóm trưởng. Việc đầu tiên: đăng ký đủ 4 thành viên."

---

## 2. Tổng quan (`02-admin-overview.png`) — 4/10

**Nhận xét thẳng:** Trang quan trọng nhất của Ban Tổ Chức nhưng nghèo thông tin nhất. Hơn nửa màn hình trống. 6 thẻ chặng trông giống nhau, chỉ chặng 1 có dấu tích, không biết đang ở chặng nào. 4 thẻ KPI chọn sai chỉ số: "568 phiếu bình chọn" và "6 FAQ" không giúp ra quyết định. Câu hỏi "có gì cần tôi xử lý ngay?" không có câu trả lời.

- [P1] **TQ-01 · Không có danh sách việc cần xử lý** → Khối "Cần xử lý ngay" đầu trang: "3 đội xung đột đăng ký", "12 đội chưa nộp Mốc 3 (còn 40 phút)", "Phòng H201 quá tải 1 đội", "3 người chưa đọc thông báo bắt buộc". Mỗi dòng có nút đi thẳng tới chỗ xử lý.
- [P1] **TQ-02 · Không biết chặng hiện tại** → Chặng hiện tại tô nền đậm, các chặng trước có dấu tích, chặng sau mờ; kèm giờ bắt đầu/kết thúc mỗi chặng.
- [P1] **TQ-03 · Thiếu ma trận phòng × Mốc** → Bảng 7 dòng phòng × 4 cột Mốc, mỗi ô là tỷ lệ đã nộp (ví dụ "31/33") tô màu theo mức độ; bấm ô mở danh sách đội chưa nộp.
- [P1] **TQ-04 · KPI gộp 2 chỉ số "4,3 / 5,0 · NPS +64"** → Mỗi thẻ 1 con số; NPS là thẻ riêng hoặc dòng phụ.
- [P1] **TQ-05 · KPI "Điểm chất lượng sau cuộc thi" xuất hiện khi cuộc thi chưa kết thúc** → KPI thay đổi theo chặng: trước sự kiện = tài khoản đã kích hoạt; trong sự kiện = tỷ lệ nộp Mốc, câu hỏi chưa trả lời; sau sự kiện = chất lượng.
- [P2] **TQ-06 · "4 / 7 người" không rõ là gì** → "4/7 đã đọc thông báo 'Nhắc khóa phiếu...'" với tên thông báo.
- [P2] **TQ-07 · Thẻ "169 đội · 6 FAQ" ghép 2 thứ không liên quan** → Tách hoặc bỏ FAQ.
- [P2] **TQ-08 · Ba nút header (Checklist, Xem thử, Chất lượng) lặp sidebar** → Bỏ; thay bằng 1 nút "Phát thông báo" — hành động thường dùng nhất.
- [P2] **TQ-09 · Thẻ chặng có mũi tên → gợi ý bấm được nhưng nội dung mơ hồ** ("Chống sót tin · Bình chọn") → Mỗi thẻ chặng hiện 1 chỉ số tiến độ (ví dụ "15/15 tài khoản đã kích hoạt").
- [P2] **TQ-10 · Không có dòng thời gian trong ngày** → Cột phải: lịch hôm nay theo giờ, mục đang diễn ra tô đậm.
- [P2] **TQ-11 · Không có hoạt động gần đây** → Luồng "Vừa xảy ra": "Đội Spiritup nộp Mốc 3 (09:41)", "HLV Hà xác nhận đọc".
- [P2] **TQ-12 · Không có lối tắt "Phát thông báo khẩn"** → Nút cố định, mở hộp soạn nhanh.
- [P3] **TQ-13 · Không có số liệu so với khóa trước** → "So với K4: +12% đội nộp đúng hạn".
- [P3] **TQ-14 · Không tùy chỉnh được khối trên Tổng quan** → Cho phép ẩn/hiện khối.
- [P3] **TQ-15 · Không có chế độ "màn hình lớn" cho phòng điều hành** → Chế độ chiếu Tổng quan lên TV, chữ to, tự làm mới.

---

## 3. Quản lý Tài khoản (`03-admin-accounts.png`) — 4/10

**Nhận xét thẳng:** Cột "Mật khẩu tạm" hiện mật khẩu dạng chữ thường cho mọi người đứng sau lưng đọc được. Nút "Khóa" màu và cỡ giống "Xem góc nhìn", đứng sát nhau — bấm nhầm rất dễ. 15 tài khoản đã cần cuộn, trong khi thực tế có ~690. Thiếu các cột người vận hành cần: đã đăng nhập lần nào chưa, lần cuối khi nào.

- [P0] **TK-01 · Mật khẩu tạm hiện rõ** → Hiện `••••••`; nút Hiện (ghi nhật ký) và Sao chép.
- [P0] **TK-02 · "Khóa" không có xác nhận và quá dễ bấm** → Đưa vào menu "⋯"; hộp xác nhận nêu "Người này sẽ bị đăng xuất ngay".
- [P1] **TK-03 · Không có cột "Đăng nhập lần cuối" / "Chưa từng đăng nhập"** → Thêm; lọc nhanh "Chưa kích hoạt" để nhắc.
- [P1] **TK-04 · Không có "Đặt lại mật khẩu" / "Gửi lại thông tin đăng nhập"** → Trong menu dòng.
- [P1] **TK-05 · Không nhập hàng loạt từ CSV/Google Sheet** → Nút "Nhập danh sách" có bước xem trước và báo dòng lỗi.
- [P1] **TK-06 · Không phân trang/cuộn ảo** → Bắt buộc với ~690 dòng.
- [P1] **TK-07 · Không có chip lọc theo vai trò** → Chip: Tất cả · Ban Tổ Chức · HLV · Giảng viên · Nhóm trưởng · Thành viên (kèm số).
- [P2] **TK-08 · Dòng cao 64px vì vai trò + phạm vi xếp 2 tầng** → Vai trò 1 dòng; phạm vi vào cột riêng.
- [P2] **TK-09 · Huy hiệu "Đang hoạt động" xanh trên mọi dòng** → Chỉ hiện huy hiệu khi "Đã khóa" hoặc "Chưa kích hoạt".
- [P2] **TK-10 · Huy hiệu vai trò màu không theo quy tắc** (Giảng viên teal, Điều phối tổng teal, còn lại xám) → Mỗi vai trò một màu nhạt cố định, dùng nhất quán toàn hệ thống.
- [P2] **TK-11 · Không sửa được thông tin tài khoản** (đổi phòng, đổi cụm) → Ngăn kéo phải để sửa.
- [P2] **TK-12 · Không xem được tài khoản thuộc đội nào bằng liên kết** → Tên đội là liên kết sang trang đội.
- [P2] **TK-13 · Không có nhật ký hoạt động của tài khoản** → Tab "Hoạt động" trong ngăn kéo.
- [P2] **TK-14 · "Cấp tài khoản mới" mở form gì không rõ** → Form ngắn: họ tên, email, vai trò, phòng; tạo xong hiện mật khẩu 1 lần.
- [P2] **TK-15 · Tên đăng nhập font mono to hơn chữ thường, gây nặng** → Mono 13px màu xám đậm.
- [P3] **TK-16 · Không xuất danh sách tài khoản để in thẻ tên** → "Xuất thẻ tên PDF" theo phòng.
- [P3] **TK-17 · Gom nhóm mặc định "Theo nhóm đối tượng" đặt Học viên lên trước Ban Tổ Chức** → Ban Tổ Chức lên trước (ít, quan trọng), Học viên sau.
- [P3] **TK-18 · Không có ảnh/biểu tượng vai trò cạnh tên** → Chữ cái đầu có màu theo vai trò.

---

## 4. Sơ đồ Phòng (`04-admin-rooms.png`, `04b`, `04c`) — 6/10

**Nhận xét thẳng:** Đây là trang có nhiều tiềm năng nhất nhưng đang dừng ở mức "hiển thị". Không kéo đội giữa các cụm được, không bấm vào đội được, không in được. Bốn kiểu phòng là chữ mô tả chứ không có hình. Cảnh báo quá tải H201 đỏ chói nhưng không gợi ý giải pháp. Tab phòng xếp C401 đầu tiên trong khi mặc định mở H209.

- [P1] **PH-01 · Không kéo-thả đội giữa các cụm/phòng** → Kéo chip đội sang cụm khác; hộp xác nhận "Chuyển 4Changlinhngựlâm từ Cụm 4 sang Cụm 5?" và tự thông báo cho đội.
- [P1] **PH-02 · Cảnh báo quá tải không có hành động** → Nút "Gợi ý cân bằng": "Chuyển 1 đội từ H201 sang D303 (còn 3 chỗ)".
- [P1] **PH-03 · Tab phòng không có tín hiệu trạng thái** → Chấm đỏ cạnh H201 (quá tải), số đội cạnh mỗi tab: "H209 · 33".
- [P1] **PH-04 · Không in/xuất được sơ đồ để dán cửa phòng** (chính là đề xuất cải thiện số 5 trong trang Chất lượng!) → "In sơ đồ A4" khổ ngang, chữ to, có mã QR dẫn tới trang đội.
- [P2] **PH-05 · Bốn kiểu phòng chỉ là chữ** → Hình minh họa nhỏ (SVG đơn giản) cho từng kiểu.
- [P2] **PH-06 · Thứ tự tab theo bảng chữ cái** → Theo khối: L3A (H209, H210, H201) rồi L3B (C401, D303, D304, D305).
- [P2] **PH-07 · Không có nút Lưu, không rõ đã lưu chưa** → Tự lưu kèm chỉ báo "Đã lưu 10:42" hoặc nút Lưu rõ ràng.
- [P2] **PH-08 · Ô số không có đơn vị và giới hạn** → "152 ghế", "20 ghế dự phòng", "4 người/đội", "6 cụm".
- [P2] **PH-09 · Đổi số cụm không xem trước được kết quả** → Xem trước sơ đồ mới trước khi áp dụng, báo số đội phải chia lại.
- [P2] **PH-10 · Chip đội không bấm được** → Bấm mở thẻ nhanh: thành viên, trạng thái Mốc, liên hệ nhóm trưởng.
- [P2] **PH-11 · Khung "Khu vực Trình diễn trung tâm (Chữ U)" chiếm 1/3 chiều rộng mà trống** → Thu nhỏ còn đường viền mảnh, dành chỗ cho cụm.
- [P2] **PH-12 · Không hiện đội nào cần chú ý trong sơ đồ** → Chip đội có xung đột/chưa nộp Mốc viền cam.
- [P2] **PH-13 · "+1 đội khác" ẩn đội cuối** → Cho phép mở rộng cụm, hoặc giảm cỡ chip để hiện đủ.
- [P2] **PH-14 · Không có tìm đội trong sơ đồ** → Ô tìm, tô sáng chip tương ứng.
- [P2] **PH-15 · Dải "BỤC THUYẾT TRÌNH · MÁY CHIẾU" đen nặng nề** → Dải mảnh xám đậm, chữ nhỏ.
- [P2] **PH-16 · Không thấy HLV cụm phụ trách mấy đội, có quá tải người không** → "Phụ trách: Đông Hưng (12 đội · 2 cụm)", cảnh báo khi > 12 đội/người.
- [P3] **PH-17 · Không đánh dấu ổ cắm điện, cửa ra vào, lối thoát hiểm** → Biểu tượng tùy chọn trên sơ đồ (đề xuất từ phản hồi C401).
- [P3] **PH-18 · Không có lịch sử thay đổi sơ đồ** → "Sơ đồ đã đổi 3 lần · Xem lịch sử".
- [P3] **PH-19 · Không so sánh được phòng cạnh nhau** → Chế độ xem "Tất cả 7 phòng" dạng thu nhỏ.
- [P3] **PH-20 · Không sắp chỗ ngồi tự động theo tiêu chí** (tách đội cùng chủ đề, cân bằng khối) → Nút "Tự xếp" với tiêu chí chọn được.

---

## 5. Danh sách Đội (`05-admin-teams.png`) — 4/10

**Nhận xét thẳng:** Trang có 169 dòng, mỗi dòng nhắc lại "Hợp lệ" và "Đồng bộ từ danh sách Mini Hackathon Khóa 5" — chữ thừa chiếm ~40% bảng. Cột Đội thi xếp "Khối L3B · Phòng C401 · Cụm 7" thành 3 dòng. Cột Nhóm trưởng hiện "Nhóm trưởng 3 miền" — tên giả từ dữ liệu import, nhìn như lỗi. Nút "Xử lý ngay" không cho biết sẽ làm gì.

- [P1] **DT-01 · "Xử lý ngay" mơ hồ** → Mở ngăn kéo hiển thị xung đột cụ thể (2 đội cùng Mã học viên X), các lựa chọn giải quyết (giữ ở đội A / chuyển sang đội B / liên hệ), và ghi chú.
- [P1] **DT-02 · Chữ lặp "Hợp lệ · Đồng bộ từ danh sách..."** → Đội hợp lệ để trống cột trạng thái. Chỉ đội có vấn đề mới có chữ.
- [P1] **DT-03 · Không có chip lọc** → Chip: Cần xử lý (3) · Chưa đủ 4 người · Thiếu Mốc · theo Phòng · theo Chủ đề.
- [P1] **DT-04 · Không xem thành viên đội mà không rời trang** → Bấm dòng mở ngăn kéo: 4 thành viên, Mốc 1–4, lịch sử, liên hệ.
- [P2] **DT-05 · Cột Đội thi xuống 3 dòng** → Tên đội dòng 1; "C401 · Cụm 7" dòng 2 (bỏ "Khối" vì phòng đã ngụ ý khối).
- [P2] **DT-06 · Tên Nhóm trưởng giả "Nhóm trưởng 3 miền"** → Hiện "Chưa có tên" mờ, hoặc lấy đúng tên từ CSV.
- [P2] **DT-07 · Cột Chủ đề dùng huy hiệu xám cho 169 dòng** → Chữ thường; huy hiệu chỉ khi lọc.
- [P2] **DT-08 · Nhóm dòng "Phòng C401 (12 / 49 đang hiện)"** → "C401 · 49 đội" + "Xem thêm 37" ở cuối nhóm.
- [P2] **DT-09 · Thứ tự nhóm phòng lộn xộn (C401, H209, D304, H201, D305, D303, H210)** → Theo khối và mã phòng.
- [P2] **DT-10 · Không có thao tác hàng loạt** (chuyển phòng, gửi nhắc) → Chọn nhiều + thanh hành động.
- [P2] **DT-11 · Không có cột tiến độ Mốc** → 4 chấm nhỏ M1–M4 tô màu theo trạng thái.
- [P2] **DT-12 · Không xuất danh sách** → Xuất CSV/Excel theo bộ lọc.
- [P2] **DT-13 · Không thêm đội thủ công cho trường hợp ghép đội tại chỗ** → "Thêm đội" với gợi ý Học viên chưa có đội.
- [P2] **DT-14 · Không có danh sách Học viên chưa có đội** → Tab "Học viên lẻ" để HLV ghép nhóm (đúng câu FAQ "nhóm 3 người").
- [P3] **DT-15 · Không đánh dấu đội đạt giải/chung kết** → Biểu tượng cúp nhỏ cạnh tên.
- [P3] **DT-16 · Không có lịch sử thay đổi đội** → Tab trong ngăn kéo.
- [P3] **DT-17 · Ba dòng xung đột tô nền đỏ/vàng cả dòng chói** → Thanh màu trái 3px.
- [P3] **DT-18 · "Hiển thị toàn bộ 169 đội" ở cuối trang** → Cuộn ảo thay vì nút.

---

## 6. Giám sát 4 Mốc (`06-admin-checkpoints.png`) — 5/10

**Nhận xét thẳng:** Trang được thiết kế để xem một đội. Nhưng Ban Tổ Chức không bao giờ hỏi "đội 4Changlinhngựlâm thế nào?" mà hỏi "đội nào chưa nộp Mốc 3?". Dropdown chọn 169 đội là điểm nghẽn. Bảng Mốc 1–4 không bấm vào xem nội dung được. Bốn ô điều kiện xét giải tick được nhưng không ghi ai tick.

- [P1] **GM-01 · Thiếu chế độ ma trận** → Mặc định: bảng 169 đội × 4 Mốc (ô = đúng hạn/trễ/chưa nộp), lọc theo phòng và trạng thái. Bấm ô mở chi tiết.
- [P1] **GM-02 · Dropdown 169 đội** → Combobox tìm kiếm + nút "Đội trước / Đội sau" + phím ←/→.
- [P1] **GM-03 · Không gửi nhắc cho đội chưa nộp** → "Nhắc 12 đội chưa nộp Mốc 3" một nút.
- [P1] **GM-04 · Điều kiện xét giải tick không có nhật ký** → Ghi "Đặng Trần Đạt xác nhận 10:42" dưới mỗi ô; bỏ tick phải nhập lý do.
- [P2] **GM-05 · Thẻ Mốc không mở được nội dung** → Bấm mở toàn bộ trường đã nộp + lịch sử phiên bản.
- [P2] **GM-06 · Nút "Mở cửa sổ mới · GitHub" trông như huy hiệu, cạnh nút "Mở tab mới" thật** → Một nút "Mở" + chữ nguồn "GitHub" mờ bên cạnh.
- [P2] **GM-07 · URL thô dài 2 dòng font mono** → Hiện tên miền + tên tệp; URL đầy đủ ở tooltip.
- [P2] **GM-08 · "Bật xem trước trực tiếp" phải bấm từng lần** → Ghi nhớ lựa chọn; xem trước tự bật với nguồn tin cậy.
- [P2] **GM-09 · Không thấy đội nào nộp trễ** → Huy hiệu "Trễ 12 phút" nổi bật trên thẻ Mốc.
- [P2] **GM-10 · Không có kiểm tra link chết tự động** → Máy chủ kiểm tra link Slide/Video công khai, cảnh báo "Link yêu cầu quyền truy cập".
- [P2] **GM-11 · Không so sánh phiên bản** → "So sánh bản 1 và bản 2" làm nổi chỗ thay đổi.
- [P3] **GM-12 · Không ghi nhận xét cho đội** → Ô nhận xét của HLV ở mỗi Mốc, đội nhìn thấy.
- [P3] **GM-13 · Không chấm điểm Mốc ngay tại đây** → Ô điểm 0–4 theo thang Mốc.
- [P3] **GM-14 · Không xuất báo cáo nộp bài** → "Xuất trạng thái 4 Mốc (CSV)".

---

## 7. Kiểm toán Vòng 2 (`07-admin-finals.png`) — 5/10

**Nhận xét thẳng:** Bảng đọc được, chẩn đoán rõ. Nhưng trang chỉ có D305 — 6 phòng còn lại không kiểm toán được. Cột "Vinyl" và "LE" lẫn số với chữ "Đã ẩn tự bầu". Ô "Tính điểm" không giải thích. Không có bước chốt và khóa kết quả, nghĩa là ai cũng có thể tick lại sau khi đã công bố.

- [P0] **KT-01 · Không có "Chốt kết quả"** → Nút chốt (cần xác nhận 2 người), sau đó khóa toàn bộ ô và ghi người chốt.
- [P1] **KT-02 · Chỉ có phòng D305** → Chọn phòng ở đầu trang; tổng quan 7 phòng với trạng thái "Đã chốt / Chưa chốt / Có cảnh báo".
- [P1] **KT-03 · Bỏ tick không hỏi lý do, không nhật ký** → Bắt buộc lý do; hiện "Đã loại bởi Lê Thiên Khang · Lệch thang".
- [P2] **KT-04 · Cột số chứa chữ "Đã ẩn tự bầu"** → Ô trống với dấu "—" và tooltip.
- [P2] **KT-05 · Công thức 60/40 không hiển thị** → Dòng tổng cuối bảng: "Giảng viên 60% × 20 + Đội 40% × 18 = 19,20".
- [P2] **KT-06 · Kết quả dẫn đầu là huy hiệu nhỏ góc phải** → Khối kết quả lớn đầu trang: hai đội, điểm, chênh lệch.
- [P2] **KT-07 · Hai nút xuất ở header không liên quan tới bảng D305** → Chuyển xuống mục "Xuất báo cáo" riêng hoặc trang riêng.
- [P2] **KT-08 · Không xem trước ảnh hưởng khi bỏ tick** → Rê chuột vào ô hiện "Nếu bỏ: LE 21,4 – Vinyl 19,0".
- [P2] **KT-09 · Tên cột "Tính điểm"** → "Tính vào kết quả".
- [P3] **KT-10 · Không có biểu đồ phân tán phiếu** → Biểu đồ chấm điểm mỗi người chấm để thấy ngoại lai.
- [P3] **KT-11 · Không xuất biên bản PDF có chữ ký** → Biên bản kiểm toán in được.

---

## 8. Trực quan Chất lượng (`08-quality-insights.png`) — 7/10

**Nhận xét thẳng:** Trang tốt nhất hệ thống, có lập luận dữ liệu rõ. Vấn đề: quá dài (gần 2.000px desktop, 5.000px mobile), vạch chuẩn 4,2 là một nét 1px gần như không thấy, nhãn trụ cột xuống 2 dòng. Bảng cải thiện thiếu người phụ trách, hạn hoàn thành — nên không thực sự là bảng hành động. Số liệu như "148 lượt nhắc đến" tạo cảm giác chính xác giả.

- [P1] **CL-01 · Thẻ cải thiện thiếu người phụ trách và hạn** → Thêm ô "Phụ trách" và "Hạn"; lọc "Của tôi".
- [P1] **CL-02 · Không ghi cỡ mẫu và nguồn cho từng chỉ số** → "4,7/5 · 412 phiếu · Khảo sát cuối buổi".
- [P2] **CL-03 · Vạch chuẩn 4,2 quá mảnh** → Vạch 2px nét đứt + nhãn "Chuẩn 4,2" phía trên.
- [P2] **CL-04 · Nhãn trụ cột xuống 2 dòng** → Cột nhãn rộng 280px hoặc nhãn ngắn hơn.
- [P2] **CL-05 · Trang dài** → Tab: Tổng quan · Theo phòng · Ý kiến · Hành động.
- [P2] **CL-06 · Không lọc theo vai trò người trả lời** → Chip: Học viên · HLV · Giảng viên.
- [P2] **CL-07 · Không so sánh với khóa trước** → Chấm mờ "K4" trên mỗi thanh.
- [P2] **CL-08 · Không xem được ý kiến gốc** → Bấm trụ cột mở danh sách câu trả lời tự do liên quan.
- [P2] **CL-09 · Chọn trạng thái bằng select nhỏ góc phải** → Bảng Kanban 4 cột (Chờ duyệt / Đang làm / Đã xử lý / Khóa sau) kéo thả.
- [P2] **CL-10 · Câu trích dẫn in nghiêng xám dài** → Rút 1 câu, "Xem thêm 12 ý kiến tương tự".
- [P2] **CL-11 · Thẻ KPI "+0,1 điểm" không nói so với gì** → "+0,1 so với K4".
- [P3] **CL-12 · Biểu đồ phân bổ sao dùng cam cho 1–2 sao** → Đúng ý nghĩa nhưng nên thêm giá trị tuyệt đối trên cột.
- [P3] **CL-13 · Không có phân tích từ khóa ý kiến tự do** → Danh sách cụm từ lặp lại nhiều nhất.
- [P3] **CL-14 · Không xuất được biểu đồ để làm slide báo cáo** → "Tải ảnh PNG" mỗi biểu đồ.
- [P3] **CL-15 · "Ghi nhận đề xuất mới" không rõ form gì** → Form: vấn đề, nguồn, mức ưu tiên, phụ trách.

---

## 9. Checklist Mốc thời gian (`09-admin-checklist.png`) — 7/10

**Nhận xét thẳng:** Ý tưởng tốt và thực thi khá. Nhưng việc đã xong bị gạch ngang và mờ khiến không đọc lại được; giờ dùng mono kèm "Thứ Sáu" không ngày; không có trạng thái "Quá hạn" (quan trọng nhất); việc tick bằng tay dù hệ thống đã biết việc đó xong chưa.

- [P1] **CK-01 · Không có trạng thái "Quá hạn"** → Đỏ, đưa lên đầu, kèm "Trễ 25 phút".
- [P1] **CK-02 · Tick thủ công cho việc hệ thống đã biết** (ví dụ "Xử lý xung đột" khi đã 0 xung đột) → Tự tick dựa trên dữ liệu, ghi "Tự hoàn thành".
- [P2] **CK-03 · Gạch ngang việc đã xong** → Bỏ gạch ngang; chữ xám đậm + dấu tích; thu gọn nhóm "Đã xong (2)".
- [P2] **CK-04 · Giờ mono + thứ, không ngày** → "10:00 · T7 29/11" font thường.
- [P2] **CK-05 · Khối "Việc sắp tới gần nhất" lặp lại đúng dòng đang tới hạn ngay bên dưới** → Bỏ khối, hoặc bỏ tô đậm dòng bên dưới.
- [P2] **CK-06 · Không có đếm ngược** → "Còn 1 giờ 18 phút".
- [P2] **CK-07 · Không bật nhắc trước** → Tùy chọn "Nhắc tôi trước 15 phút".
- [P2] **CK-08 · Ban Tổ Chức không xem được checklist của người khác** → Tab "Toàn đội vận hành": ai đang trễ việc gì.
- [P3] **CK-09 · Không thêm việc cá nhân** → "Thêm việc".
- [P3] **CK-10 · Không có chế độ xem lịch** → Chuyển đổi Danh sách / Lịch theo giờ.
- [P3] **CK-11 · Tiến độ "2/6 mốc (33%)" dùng chữ "mốc" nhầm với Mốc nộp bài** → "2/6 việc".
- [P3] **CK-12 · Không xuất lịch sang Google Calendar** → Tệp .ics.
