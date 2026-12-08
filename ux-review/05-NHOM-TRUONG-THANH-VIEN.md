# 05 · Nhóm trưởng & Thành viên đội

Định dạng: `[Mức] Mã · Vấn đề → Đề xuất`

---

## 1. Bước 1 · Đăng ký đội & Cấp tài khoản (`17-leader-register.png`) — 5/10

**Nhận xét thẳng:** Form đơn giản, rõ ràng. Nhưng sau khi đã đăng ký, trang vẫn giữ nguyên form có thể sửa và nút "Lưu đăng ký" — không phân biệt "đang đăng ký" và "đã đăng ký". Mật khẩu của cả 4 người hiện rõ ở cột phải kèm nút "Sao chép gửi nhóm chat" — dạy người dùng dán mật khẩu vào Zalo. Không có email/số điện thoại, nên không có kênh nào khác để gửi tài khoản.

- [P0] **NT-01 · Khuyến khích chia sẻ mật khẩu qua chat** → Bỏ nút "Sao chép gửi nhóm chat". Mỗi thành viên nhận đường dẫn kích hoạt riêng (email hoặc mã QR quét tại chỗ), tự đặt mật khẩu.
- [P0] **NT-02 · Mật khẩu 3 thành viên khác hiện cho Nhóm trưởng** → Nhóm trưởng chỉ thấy "Đã kích hoạt / Chưa kích hoạt" của từng người + nút "Gửi lại liên kết".
- [P1] **NT-03 · Form vẫn sửa được sau khi đăng ký** → Sau đăng ký hiện thẻ đội ở chế độ xem; nút "Đề nghị sửa" (đổi thành viên cần HLV duyệt sau hạn).
- [P1] **NT-04 · Không kiểm tra Mã học viên ngay khi gõ** → Kiểm tra trực tiếp: định dạng, trùng đội khác, khác khối; hiện tên Học viên tìm được từ danh sách gốc để xác nhận đúng người.
- [P1] **NT-05 · Không có email/số điện thoại** → Thêm email trường (bắt buộc) để gửi tài khoản và nhắc hạn.
- [P2] **NT-06 · Ô Mã học viên cao như ô họ tên nhưng mono** → Đúng mono; thêm chữ gợi ý định dạng "2A2026xxxxx".
- [P2] **NT-07 · "Khối lớp" chọn tay dễ sai** → Tự suy từ Mã học viên/danh sách gốc; chỉ hiển thị.
- [P2] **NT-08 · Chủ đề đề bài chỉ có 3 lựa chọn ngắn gọn** → Mỗi chủ đề có mô tả 1 dòng + liên kết đề bài.
- [P2] **NT-09 · Không có bước xác nhận trước khi tạo 4 tài khoản** → Màn tóm tắt "Kiểm tra lại 4 thành viên" trước khi gửi.
- [P2] **NT-10 · Cột phải trống trước khi đăng ký** → Trạng thái trống: "Sau khi lưu, mỗi thành viên sẽ nhận liên kết kích hoạt."
- [P2] **NT-11 · Tiêu đề "Bước 1" nhưng không có thanh tiến trình các bước** → Thanh 4 bước đầu trang (Đăng ký → Mốc → Slide/Video → Chấm điểm) với trạng thái.
- [P3] **NT-12 · Không đặt tên đội có kiểm tra trùng** → Cảnh báo tên trùng đội khác.
- [P3] **NT-13 · Không có ảnh/logo đội** → Tùy chọn tải logo dùng trên sơ đồ và màn chiếu.
- [P3] **NT-14 · Không có mô tả ngắn sản phẩm** → Trường "Sản phẩm của đội trong 1 câu" dùng cho bình chọn và màn chiếu.

## 2. Bước 2 · Cập nhật nội dung Mốc 1 → 4 (`18-leader-m2-lock.png`, `26-mobile-leader-checkpoints.png`) — 6/10

**Nhận xét thẳng:** Ý tưởng phiên bản + khóa trường Chuẩn đạt được thể hiện rõ. Nhưng 4 thẻ Mốc đều viền xanh như đã hoàn thành, không biết Mốc nào đang mở, Mốc nào quá hạn, Mốc nào chưa tới. Ô URL là textarea nhiều dòng. Không có tự lưu nháp — mất điện/đóng tab là mất. Không thấy HLV nhận xét gì về bản đã nộp.

- [P1] **MO-01 · Không phân biệt trạng thái Mốc** → 4 trạng thái rõ: Đã nộp (dấu tích) · Đang mở (viền đậm + đếm ngược) · Quá hạn (đỏ) · Chưa mở (mờ, có giờ mở).
- [P1] **MO-02 · Không có đếm ngược hạn nộp** → "Còn 42 phút" ngay trên thẻ Mốc đang mở và trên nút Lưu.
- [P1] **MO-03 · Không tự lưu nháp** → Lưu nháp cục bộ mỗi 5 giây, chỉ báo "Bản nháp chưa nộp"; "Nộp phiên bản" là hành động riêng.
- [P1] **MO-04 · Không thấy nhận xét HLV** → Khối "Nhận xét của HLV" ngay trên form.
- [P1] **MO-05 · Không kiểm tra liên kết công khai** → Khi dán link: kiểm tra mở được không (Google Drive yêu cầu quyền → cảnh báo đỏ kèm hướng dẫn "Chia sẻ: Bất kỳ ai có đường liên kết").
- [P2] **MO-06 · Ô URL là textarea** → Input một dòng; hiển thị tên miền đã nhận dạng ("GitHub · spec.md").
- [P2] **MO-07 · Không biết trường nào bắt buộc** → Dấu sao + "Còn thiếu 2 trường để nộp".
- [P2] **MO-08 · Không có hướng dẫn mỗi trường** → Chữ gợi ý ngắn + liên kết "Xem ví dụ tốt".
- [P2] **MO-09 · Nút "Lưu bản cập nhật mới (Phiên bản 2)" dài** → "Nộp phiên bản 2".
- [P2] **MO-10 · Lịch sử phiên bản không so sánh được** → "Xem thay đổi" giữa 2 phiên bản.
- [P2] **MO-11 · Nộp sau hạn không cảnh báo trước** → Hộp xác nhận "Bạn đang nộp sau hạn 12 phút, phiên bản này sẽ gắn nhãn Trễ".
- [P2] **MO-12 · Thẻ Mốc ghi "Bản 1" màu khác nhau không rõ nghĩa** (Mốc 2 cam, các Mốc khác xanh) → Màu theo trạng thái nộp, số phiên bản dạng chữ xám.
- [P2] **MO-13 · Trên mobile, 4 thẻ Mốc xếp dọc chiếm cả màn hình đầu** → Thanh Mốc cuộn ngang dạng tab ngắn "M1 ✓ M2 ✓ M3 • M4".
- [P3] **MO-14 · Không xem điểm Mốc** → Sau khi HLV chấm: "Mốc 1: 3/3 điểm".
- [P3] **MO-15 · Không có danh sách kiểm tra trước khi nộp** → Checklist mini: "Repo công khai? Có README? Có .env trong .gitignore?".
- [P3] **MO-16 · Không ai trong đội biết ai đã sửa** → Phiên bản ghi người sửa (nếu cho Thành viên đề xuất nội dung).

## 3. Bước 3 · Tải liên kết Slide & Video — 6/10

- [P1] **SV-01 · Xem trước GitHub không được nhưng không hướng dẫn cách sửa** → "Slide trên GitHub không xem trước được. Hãy tải PDF lên Google Drive và chia sẻ công khai" + liên kết hướng dẫn.
- [P1] **SV-02 · Không kiểm tra quyền truy cập trước giờ chiếu** → Trạng thái "Đã kiểm tra công khai lúc 14:02 ✓".
- [P2] **SV-03 · Không tải tệp trực tiếp** → Cho tải PDF ≤ 20MB lên hệ thống, khỏi lo quyền Drive.
- [P2] **SV-04 · Không ghi thời lượng video** → Hiện thời lượng, cảnh báo nếu video 30 giây dài quá 45 giây.
- [P2] **SV-05 · Trùng với trường slideUrl ở Mốc 4** → Một nơi duy nhất; trang này là chế độ xem, sửa tại Mốc 4 (hoặc ngược lại) để tránh lệch dữ liệu.
- [P3] **SV-06 · Không có ảnh bìa sản phẩm** → Ảnh dùng cho bình chọn và màn chiếu.

## 4. Bước 4 · Phiếu Quỹ Đầu tư 100 điểm (`19-leader-vote.png`) — 4/10

**Nhận xét thẳng:** Phiếu chia sẵn đều 25/25/25/25 — Nhóm trưởng lười chỉ cần bấm Gửi, làm mất ý nghĩa bỏ phiếu. Hai đội cùng ghi "Đội #1" (Codebusters và V88) là lỗi dữ liệu hiển thị. Không có thông tin sản phẩm của từng đội để quyết định. Nút +/− 28px, phải bấm 25 lần để dồn điểm. Tổng "100 / 100 điểm" nằm góc phải nhỏ mono.

- [P0] **PV-01 · Chia sẵn 25 đều** → Bắt đầu 0 cho tất cả; nút Gửi khóa cho tới khi đúng 100.
- [P1] **PV-02 · "Đội #1" trùng lặp** → Bỏ "Đội #n" (số thứ tự chỗ ngồi, không có nghĩa với người bầu) hoặc sửa đúng dữ liệu.
- [P1] **PV-03 · Không có thông tin sản phẩm** → Mỗi dòng: tên sản phẩm 1 câu + nút xem Slide/Video.
- [P1] **PV-04 · Tổng điểm khó thấy** → Thanh tiến độ lớn cố định ở dưới: "Đã chia 75/100 · Còn 25".
- [P1] **PV-05 · Không có hạn và trạng thái đã nộp** → "Hạn 16:30 · Chưa nộp" / "Đã nộp 16:12 · Có thể sửa tới 16:30".
- [P2] **PV-06 · Nút +/− nhỏ, bước 1 điểm** → Bước 5 điểm; ô số nhập trực tiếp; thanh trượt tùy chọn.
- [P2] **PV-07 · Không xác nhận trước khi gửi** → Màn tóm tắt "Codebusters 40 · V88 35 · ..." + "Xác nhận".
- [P2] **PV-08 · Dòng đội nhà chiếm chỗ và chữ xuống dòng** → Dòng mỏng ở cuối, "Đội của bạn — không được chấm".
- [P2] **PV-09 · Không giải thích luật** → Một câu: "Chia 100 điểm cho các đội cùng cụm theo mức bạn muốn đầu tư. Không chấm đội mình."
- [P3] **PV-10 · Không có gợi ý tiêu chí** → "Hãy cân nhắc: bài toán thật, demo chạy được, bằng chứng người dùng."
- [P3] **PV-11 · Không cho cả đội thảo luận** → Thành viên đề xuất phân bổ, Nhóm trưởng nộp chính thức.

## 5. Theo dõi Tiến trình (Thành viên) (`20-member-progress-ack.png`) — 6/10

**Nhận xét thẳng:** Trang dễ hiểu và đúng tinh thần "chỉ xem". Nhưng Thành viên vẫn không biết **mình cần làm gì bây giờ**. 4 Mốc đều ghi "Phiên bản 1" xanh — không biết nộp đúng hạn hay không, Mốc nào sắp tới. Sơ đồ phòng tô sáng Cụm 4 nhưng không tô sáng chip đội mình trong cụm. Không có nút liên hệ HLV hay danh sách đồng đội.

- [P1] **TV-01 · Không có "Việc của bạn bây giờ"** → Thẻ đầu trang: "Tiếp theo: Nộp Mốc 3 lúc 10:00 (Nhóm trưởng nộp). Bạn có thể: điền khảo sát kiểm chứng giúp đội bạn."
- [P1] **TV-02 · Trạng thái Mốc không rõ** → Đúng hạn / Trễ / Chưa tới + giờ nộp; Mốc kế tiếp nổi bật với đếm ngược.
- [P1] **TV-03 · Không tô sáng đội mình trong sơ đồ** → Chip đội mình nền teal đậm chữ trắng + "Bạn ở đây".
- [P2] **TV-04 · Không có danh sách đồng đội** → Khối "Đội của bạn": 4 người, vai trò, đã kích hoạt chưa.
- [P2] **TV-05 · Không có nút "Hỏi HLV cụm"** → Nút mở kênh hỏi đáp kèm tên HLV phụ trách cụm.
- [P2] **TV-06 · Sơ đồ cả phòng quá to trên trang Thành viên** → Thu gọn: chỉ cụm của đội + mũi tên hướng bục; "Xem cả phòng" mở rộng.
- [P2] **TV-07 · Thông báo bắt buộc chiếm 110px đầu trang** → Thu gọn 1 dòng sau khi người dùng đã nhìn thấy một lần.
- [P2] **TV-08 · Câu chào "Xin chào Hồ Quốc Toản (2A202603668) — Chế độ Thành viên chỉ xem..."** → Ngắn gọn: "Chào Toản. Đây là tiến độ của đội bạn." (bỏ Mã học viên và câu giải thích quyền).
- [P3] **TV-09 · Không xem được nội dung từng Mốc** → Bấm Mốc xem nội dung Nhóm trưởng đã nộp (chỉ đọc).
- [P3] **TV-10 · Không có lịch cá nhân đầy đủ** → Liên kết sang Checklist ngay trên trang.

## 6. Xem Slide, Video & Điểm thưởng (Thành viên) — 6/10

- [P2] **TV-11 · "Điểm thưởng" trong tiêu đề nhưng điểm đóng góp không giải thích** → Khối "Điểm đóng góp của bạn: 4 · Cách kiếm thêm".
- [P2] **TV-12 · Không có xếp hạng đóng góp trong đội** → Hiện điểm từng thành viên (khuyến khích nhẹ).
- [P3] **TV-13 · Không báo lỗi link được** → Nút "Báo link lỗi" gửi Nhóm trưởng.

## 7. Checklist Thành viên (`21-member-checklist.png`) — 7/10

- [P2] **TV-14 · Việc "Đăng nhập bằng Mã học viên" tick thủ công** → Tự tick khi đã đăng nhập.
- [P2] **TV-15 · Việc "Xem vị trí phòng" tick thủ công** → Tự tick khi đã mở trang sơ đồ.
- [P2] **TV-16 · Việc nào là của Nhóm trưởng, việc nào của mình không rõ** → Nhãn "Nhóm trưởng làm" / "Bạn làm".
- [P3] **TV-17 · Không có nhắc qua thông báo trình duyệt** → Bật nhắc trước 10 phút.
