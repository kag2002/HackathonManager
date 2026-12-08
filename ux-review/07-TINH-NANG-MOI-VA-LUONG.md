# 07 · Tính năng còn thiếu, luồng làm việc mới & đo lường

Định dạng: `[Mức] Mã · Vấn đề → Đề xuất`. File này tập trung vào thứ **chưa tồn tại**, không phải sửa giao diện có sẵn.

## A. Năm luồng làm việc cần thiết kế lại từ đầu

### Luồng 1 — "Sáng ngày thi của Ban Tổ Chức" (07:30–09:00)
Hiện tại: mở 5 trang khác nhau (Tổng quan → Phòng → Đội → Liên lạc → Checklist).
- [P1] **LU-01** → Một màn "Sẵn sàng khai mạc": điểm danh theo phòng (đã có mặt / vắng), máy chiếu từng phòng (HLV tick), thông báo sáng đã phát và tỷ lệ đọc, sự cố mở. Đèn tổng: Xanh/Vàng/Đỏ.
- [P2] **LU-02** → Nút "Phát thông báo khai mạc" dùng mẫu soạn sẵn.

### Luồng 2 — "Đội bị trễ Mốc"
Hiện tại: Ban Tổ Chức phải tự phát hiện ở trang Giám sát Mốc, sau đó sang Liên lạc để nhắn.
- [P1] **LU-03** → 30 phút trước hạn: hệ thống tự gửi nhắc đội chưa nộp. 0 phút: tự gắn cờ "Trễ" và báo HLV cụm phụ trách. HLV thấy danh sách trong hộp việc.
- [P2] **LU-04** → Ban Tổ Chức cấu hình luật nhắc (30/10/0 phút) một lần.

### Luồng 3 — "Học viên có câu hỏi"
Hiện tại: Học viên tự tìm FAQ, không thấy thì vào kênh chat chung.
- [P1] **LU-05** → Nút "Tôi cần giúp" nổi trên mọi trang Học viên: gõ câu hỏi → gợi ý FAQ khớp ngay → nếu không ổn thì gửi tới HLV cụm phụ trách (định tuyến tự động theo cụm) → theo dõi trạng thái → đánh giá câu trả lời.
- [P2] **LU-06** → HLV trả lời xong có nút "Đưa vào FAQ".

### Luồng 4 — "Chung kết phòng"
Hiện tại: Đồng hồ ở trang Điều hành, chấm ở Bàn chấm, kết quả ở Kiểm toán, chiếu ở Máy chiếu — không nối nhau.
- [P1] **LU-07** → Chuỗi liền mạch: Hàng đợi trình bày → (Giảng viên chấm song song, thấy đội đang trình bày tự động) → Tổng hợp điểm trực tiếp cho HLV → Kiểm toán & chốt → Mở khóa Màn chiếu vinh danh.
- [P2] **LU-08** → Trạng thái phòng hiện trên Tổng quan Ban Tổ Chức: "H209: đang trình bày đội 2/3".

### Luồng 5 — "Sau sự kiện"
Hiện tại: Có trang Chất lượng nhưng không có quy trình đóng sự kiện.
- [P1] **LU-09** → Màn "Đóng sự kiện": khảo sát cuối đã gửi? Tỷ lệ phản hồi? Kết quả đã chốt 7/7 phòng? Báo cáo đã xuất? Chứng nhận đã gửi?
- [P2] **LU-10** → Lưu trữ sự kiện thành chỉ đọc, sao chép cấu hình sang Khóa 6.

## B. Tính năng còn thiếu

### Vận hành
- [P1] **TM-01 · Điểm danh** theo đội/thành viên bằng mã QR tại cửa phòng.
- [P1] **TM-02 · Nhật ký sự cố** (mất điện, Wi-Fi, máy chiếu, sức khỏe) có mức độ và người xử lý.
- [P1] **TM-03 · Nhắc hạn tự động** theo luật cấu hình.
- [P2] **TM-04 · Lịch trực HLV** theo khung giờ và cụm.
- [P2] **TM-05 · Quản lý nhiều sự kiện** (K5, K6) với chuyển đổi sự kiện ở topbar.
- [P2] **TM-06 · Phân quyền chi tiết** (ví dụ HLV phòng được chuyển đội trong phòng mình).
- [P2] **TM-07 · Nhật ký kiểm toán toàn hệ thống** (ai sửa gì lúc nào), lọc theo người/thực thể.
- [P3] **TM-08 · Quản lý hậu cần**: đồ ăn, ổ cắm, dây HDMI theo phòng.
- [P3] **TM-09 · Quản lý tài trợ / giải thưởng** và người nhận.

### Học viên
- [P1] **TM-10 · Trang "Hôm nay của tôi"** cho Học viên: việc tiếp theo, phòng & cụm, HLV phụ trách, thông báo chưa đọc.
- [P2] **TM-11 · Ghép đội cho Học viên lẻ** (đăng ký kỹ năng, chủ đề quan tâm → gợi ý ghép).
- [P2] **TM-12 · Chứng nhận tham gia** tự sinh PDF sau sự kiện.
- [P2] **TM-13 · Hồ sơ dự án công khai** sau sự kiện (trang trưng bày sản phẩm các đội).
- [P3] **TM-14 · Hỏi đáp mentor theo lịch đặt trước** (đặt slot 10 phút với chuyên gia).

### Chấm & bình chọn
- [P1] **TM-15 · Chấm điểm Mốc bởi HLV** có thang và nhận xét, đội nhìn thấy.
- [P1] **TM-16 · Phát hiện bất thường phiếu** (đổi điểm qua lại giữa 2 đội, toàn 0 cho đối thủ mạnh) cảnh báo cho Ban Tổ Chức.
- [P2] **TM-17 · Hiệu chỉnh Giảng viên**: so sánh mức chấm trung bình giữa Giảng viên các phòng, chuẩn hóa nếu cần.
- [P2] **TM-18 · Phản hồi của Giảng viên gửi cho đội** sau công bố.
- [P3] **TM-19 · Bình chọn của khán giả ngoài** (khách mời) bằng mã QR có giới hạn.

### Liên lạc
- [P1] **TM-20 · Email thật** cho tài khoản, nhắc hạn, thông báo khẩn (hiện chỉ có trên web nhưng giao diện ghi "Email + Zalo").
- [P2] **TM-21 · Tích hợp Zalo OA hoặc Telegram bot** để nhắc đích danh.
- [P2] **TM-22 · Thông báo đẩy trình duyệt/PWA.**
- [P3] **TM-23 · Bản tin tổng kết cuối ngày** tự gửi cho Ban Tổ Chức.

### Dữ liệu & tích hợp
- [P1] **TM-24 · Nhập/xuất Google Sheets** cho danh sách đội và tài khoản (đúng cách K5 đang làm).
- [P2] **TM-25 · Webhook GitHub** để biết repo đội có commit mới, phát hiện commit sau hạn.
- [P2] **TM-26 · Kiểm tra lộ khóa API trong repo** (quét `.env` bị đẩy lên) — đúng câu FAQ về trừ 10 điểm.
- [P3] **TM-27 · API công khai chỉ đọc** cho màn hình hiển thị bên ngoài.

### Trợ giúp & làm quen
- [P1] **TM-28 · Hướng dẫn lần đầu theo vai trò** (3–4 bước, bỏ qua được).
- [P2] **TM-29 · Trợ giúp theo ngữ cảnh** (biểu tượng ? cạnh tiêu đề mở giải thích ngắn).
- [P2] **TM-30 · Trang "Có gì mới"** khi cập nhật phiên bản.
- [P3] **TM-31 · Video hướng dẫn 60 giây** cho Nhóm trưởng.

## C. Đo lường UX (để biết sửa có hiệu quả không)

- [P1] **DL-01 · Tỷ lệ kích hoạt tài khoản** trong 24 giờ sau khi cấp. Mục tiêu ≥ 95%.
- [P1] **DL-02 · Thời gian đọc thông báo bắt buộc** (trung vị). Mục tiêu ≤ 15 phút.
- [P1] **DL-03 · Tỷ lệ đội nộp Mốc đúng hạn.** So với K5 thủ công.
- [P1] **DL-04 · Thời gian phản hồi câu hỏi học viên** (trung vị). Mục tiêu ≤ 5 phút.
- [P2] **DL-05 · Số câu hỏi lặp lại đã có trong FAQ** — đo hiệu quả FAQ.
- [P2] **DL-06 · Số lần Ban Tổ Chức phải nhắn ngoài hệ thống (Zalo)** — tự khai sau sự kiện.
- [P2] **DL-07 · Thời gian hoàn thành Đăng ký đội** từ lúc mở trang tới lúc lưu.
- [P2] **DL-08 · Tỷ lệ lỗi nhập Mã học viên** khi đăng ký.
- [P2] **DL-09 · Thời gian chấm mỗi đội của Giảng viên.**
- [P2] **DL-10 · SUS (System Usability Scale)** khảo sát cuối buổi cho từng vai trò. Mục tiêu ≥ 75.
- [P3] **DL-11 · Bản đồ nhấp chuột** cho trang Tổng quan và Đăng ký đội.
- [P3] **DL-12 · Tỷ lệ dùng ⌘K** — nếu thấp, bỏ khỏi topbar.

## D. Kiểm thử với người dùng thật (trước K6)

- [P1] **KN-01** 3 Nhóm trưởng K5 thực hiện: đăng ký đội → nộp Mốc 2 → nộp phiếu 100 điểm. Ghi lại chỗ dừng lại, hỏi.
- [P1] **KN-02** 2 HLV phòng điều hành một buổi trình bày giả lập 5 đội.
- [P1] **KN-03** 1 Giảng viên chấm 3 đội trên iPad.
- [P2] **KN-04** Ban Tổ Chức phát thông báo đổi phòng và đo thời gian tới khi 90% đọc.
- [P2] **KN-05** 5 Học viên dùng điện thoại tìm "phòng nào, cụm nào, HLV là ai" — đo thời gian.
- [P3] **KN-06** Kiểm thử 5 giây: cho xem trang Tổng quan 5 giây, hỏi "việc gì cần làm ngay?".
