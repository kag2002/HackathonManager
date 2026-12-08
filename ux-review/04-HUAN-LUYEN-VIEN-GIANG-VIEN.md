# 04 · Huấn luyện viên & Giảng viên

Định dạng: `[Mức] Mã · Vấn đề → Đề xuất`

---

## 1. Sơ đồ chỗ ngồi & Danh sách Cụm (HLV trưởng phòng / HLV cụm) — 5/10

**Nhận xét thẳng:** HLV nhìn thấy đúng sơ đồ của Admin nhưng ở chế độ chỉ đọc, nên trang chỉ để "nhìn". HLV cần biết trong phòng mình đội nào đang gặp vấn đề, chưa nộp, đang hỏi — chứ không phải ngắm sơ đồ. HLV cụm (A5) thấy cả 6 cụm thay vì tập trung 2 cụm mình phụ trách.

- [P1] **HL-01 · HLV cụm thấy cả phòng thay vì cụm mình** → Mặc định lọc "Cụm của tôi (3 & 4)", có công tắc "Cả phòng".
- [P1] **HL-02 · Chip đội không thể hiện tình trạng** → Chấm màu trên chip: xanh (đúng tiến độ), cam (trễ Mốc), đỏ (có câu hỏi chưa trả lời > 10 phút).
- [P1] **HL-03 · Không có danh sách đội dạng bảng song song với sơ đồ** → Tab "Sơ đồ / Danh sách"; danh sách có cột M1–M4, câu hỏi mở, ghi chú.
- [P2] **HL-04 · Nút chọn kiểu phòng bị vô hiệu nhưng vẫn hiện đầy đủ** → Ẩn hoàn toàn phần cấu hình với vai trò chỉ đọc.
- [P2] **HL-05 · Không điểm danh được** → Bấm chip đội đánh dấu "Đã có mặt 4/4"; tổng hợp điểm danh theo phòng cho Ban Tổ Chức.
- [P2] **HL-06 · Không ghi chú nhanh cho đội** → Ghi chú nội bộ ("Đội cần hỗ trợ API key").
- [P2] **HL-07 · Không biết đội nào đang cần gặp HLV** → Học viên bấm "Gọi HLV" từ app; chip nhấp nháy viền (không dùng animate-pulse, dùng viền đậm tĩnh + huy hiệu "Đang gọi").
- [P3] **HL-08 · Không đặt chế độ dọc cho máy tính bảng** → HLV cầm iPad đi vòng phòng; bố cục 1 cột lớn.

## 2. Duyệt 4 Mốc & Điều kiện xét giải (HLV) — 5/10

- [P1] **HL-09 · Duyệt từng đội một, không có hàng đợi** → Hàng đợi "Cần duyệt (8)": đội vừa nộp lên đầu, nút "Duyệt & sang đội tiếp".
- [P1] **HL-10 · Không có nhận xét trả về đội** → Ô nhận xét + lựa chọn "Đạt / Cần sửa"; đội nhận thông báo.
- [P2] **HL-11 · Điều kiện xét giải tick không rõ tiêu chí** → Mỗi điều kiện có mô tả cách kiểm tra ("Mở link Slide ở chế độ ẩn danh, phải xem được").
- [P2] **HL-12 · Không lọc theo Mốc** → Chip M1–M4.
- [P2] **HL-13 · Không thấy thời điểm nộp so với hạn** → "Nộp 09:42 · sớm 18 phút" hoặc "trễ 12 phút".
- [P3] **HL-14 · Không có phím tắt duyệt** → `A` đạt, `R` cần sửa, `J/K` đội tiếp/trước.

## 3. Điều hành Ngày thi (`14-rl-warroom-ack.png`) — 4/10

**Nhận xét thẳng:** Tiêu đề hứa 3 thứ "Đồng hồ, Hòa điểm & Nhắc chấm" nhưng trang chỉ có một đồng hồ đơn và 3 nút radio. Không biết đội nào đang trình bày, đội nào tiếp theo. Phần hòa điểm là 3 lựa chọn chung chung, không hiện đội nào đang hòa, chọn xong không có nút áp dụng. "Nhắc chấm" không tồn tại. Hơn nửa màn hình trống — trong khi đây là màn hình HLV mở suốt buổi chiều.

### Đồng hồ & hàng đợi trình bày
- [P0] **DH-01 · Không có hàng đợi đội trình bày** → Danh sách đội theo thứ tự trình bày: Đang trình bày · Tiếp theo · Chuẩn bị · Đã xong. Nút "Đội tiếp theo" chuyển và đặt lại đồng hồ.
- [P1] **DH-02 · Đồng hồ không có cảnh báo** → Đổi màu ở 1 phút cuối, âm báo khi hết giờ (tắt được), hiện "Quá giờ +00:23".
- [P1] **DH-03 · Không chiếu đồng hồ lên máy chiếu được** → Nút "Chiếu đồng hồ" mở cửa sổ toàn màn hình chữ cực lớn.
- [P1] **DH-04 · Không có nút Tạm dừng rõ ràng** (chỉ "Bắt đầu" và "Đặt lại") → Bắt đầu/Tạm dừng một nút đổi trạng thái; phím Space.
- [P2] **DH-05 · Thời lượng 3 chặng cố định** → Cho chỉnh thời lượng (preset 3/5/7 phút).
- [P2] **DH-06 · Không ghi lại thời gian thực tế mỗi đội** → Lưu "Đội X trình bày 5:12" để phát hiện quá giờ.
- [P2] **DH-07 · Đồng hồ không đồng bộ giữa các máy** → Đồng hồ lưu trên máy chủ, HLV và màn chiếu thấy cùng số.
- [P3] **DH-08 · Không có tín hiệu "Còn 1 phút" gửi tới nhóm đang trình bày** → Hiện trên máy chiếu dải nhắc nhỏ.

### Hòa điểm
- [P1] **DH-09 · Không hiện đội nào đang hòa** → Bảng "Đang hòa ở Cụm 4: Codebusters 125 – 4Changlinhngựlâm 125".
- [P1] **DH-10 · Chọn cách xử lý không có nút xác nhận và nhật ký** → Nút "Áp dụng" + xác nhận + ghi ai quyết định lúc nào.
- [P2] **DH-11 · Ba lựa chọn không giải thích hậu quả** → Dưới mỗi lựa chọn ghi kết quả dự kiến ("Cả 2 đội vào Chung kết, phòng có 7 đội chung kết").
- [P2] **DH-12 · Không có phương án do Ban Tổ Chức cấu hình** → Ban Tổ Chức chọn trước luật hòa mặc định, HLV chỉ thực hiện.

### Nhắc chấm
- [P1] **DH-13 · Không có tính năng nhắc chấm dù tiêu đề có** → Bảng Giảng viên trong phòng: đã chấm X/Y đội, nút nhắc từng người.
- [P2] **DH-14 · Không theo dõi phiếu Vòng 1 ngay tại đây** → Khối "Phiếu 100 điểm: 28/33 đội đã nộp" + nhắc.

### Bố cục
- [P2] **DH-15 · Khối thông báo chưa đọc đỏ cam chiếm 110px đầu trang** → Thu gọn thành dải 1 dòng; mở rộng khi bấm.
- [P2] **DH-16 · Trang trống 50%** → Bố cục 3 cột: Hàng đợi · Đồng hồ lớn · Hòa điểm & Nhắc chấm.
- [P3] **DH-17 · Không có nhật ký sự cố phòng** → Ô "Ghi sự cố" (mất điện, máy chiếu lỗi) gửi Ban Tổ Chức, phục vụ báo cáo chất lượng.

## 4. Màn hình Máy chiếu & Vinh danh (`15-rl-stage.png`) — 6/10

**Nhận xét thẳng:** Nền tối, chữ lớn, trình tự Giải Ba → Nhất là đúng tinh thần sân khấu. Nhưng có lỗi nghiêm trọng: dòng mô tả giải Ba hiện "Hòa Nhất Cụm 4 (125 điểm) · Giải Ba Phòng H209" — ghi chú chẩn đoán nội bộ lên màn hình trước 150 người. Ba nút điều khiển vẫn hiện trên khung chiếu. Ô "Chưa công bố" hiện số thứ hạng ngay từ đầu — khán giả đếm được còn mấy giải.

- [P0] **MC-01 · Rò ghi chú nội bộ lên sân khấu** → Chỉ hiện tên đội + tên sản phẩm + chủ đề, lấy từ trường công khai riêng, không dùng `diagnostic_note`.
- [P0] **MC-02 · Nút điều khiển hiện trong khung chiếu** → Tách 2 cửa sổ: cửa sổ chiếu sạch (toàn màn hình) và bảng điều khiển trên laptop; hoặc ẩn nút khi toàn màn hình, điều khiển bằng phím → / Space.
- [P1] **MC-03 · Không xem trước trước khi hé lộ** → Bảng điều khiển hiện "Tiếp theo: Giải Nhì — Spiritup" chỉ người điều khiển thấy.
- [P1] **MC-04 · Kết quả chưa chốt vẫn chiếu được** → Chỉ cho chiếu khi Kiểm toán đã "Chốt kết quả".
- [P2] **MC-05 · Thẻ "Chưa công bố" lộ cấu trúc** → Màn chờ chỉ có tên sự kiện + "Giải Ba"; mỗi lần hé lộ chiếm toàn màn hình rồi mới xếp lại.
- [P2] **MC-06 · Chữ tên đội 26px trên khung 1440** → Tên đội ≥ 64px khi chiếu, đọc được từ hàng cuối hội trường C401.
- [P2] **MC-07 · Thiếu tên thành viên đội** → Dòng tên 4 thành viên để MC đọc và ảnh chụp có đủ tên.
- [P2] **MC-08 · Nhãn "VINH DANH TRAO GIẢI · PHÒNG H209" font mono xanh** → Font chính, chữ thường hoa đầu, màu trắng 70%.
- [P2] **MC-09 · Màu ô số "#1" cam nâu, "#2" xám, "#3" đỏ nâu tùy ý** → Màu kim loại nhất quán, kín đáo (vàng nhạt, bạc, đồng) hoặc cùng một màu.
- [P3] **MC-10 · Không có màn chờ giữa giờ** → Chế độ "Màn chờ": logo, lịch kế tiếp, mã QR khảo sát.
- [P3] **MC-11 · Không có mã QR bình chọn trên màn chiếu** → QR mở trang bình chọn Đội được yêu thích.
- [P3] **MC-12 · Không xuất ảnh vinh danh để đăng mạng xã hội** → "Tải ảnh 1080×1080" cho từng giải.

## 5. Bàn chấm Giảng viên (`16-judge-desk.png`) — 5/10

**Nhận xét thẳng:** Bố cục 2 cột (xem bài – chấm) đúng. Nhưng điểm khởi tạo 20/24/19/16 điền sẵn là lỗi nghiệp vụ: Giảng viên sẽ nhích quanh mức đó (neo điểm) thay vì chấm độc lập. Thanh trượt không có mô tả mức điểm, không có ô nhập số, không có ô nhận xét. Ba đội chung kết là tab nhỏ góc phải trên, không có "Đội tiếp theo". Khung Slide GitHub không xem trước được nên Giảng viên phải mở tab khác — mất ngữ cảnh.

### Chấm điểm
- [P0] **BG-01 · Điểm điền sẵn gây neo** → Bắt đầu rỗng; tổng hiện "— / 100"; không cho lưu khi còn tiêu chí trống.
- [P1] **BG-02 · Không mô tả mức điểm** → Dưới mỗi tiêu chí: thang mô tả (0–10 "chưa có bằng chứng", 11–18 "có dữ liệu nhỏ", 19–25 "có số liệu thật từ ≥ 20 người").
- [P1] **BG-03 · Không có ô nhập số cạnh thanh trượt** → Ô số 56px cạnh mỗi thanh, đồng bộ hai chiều.
- [P1] **BG-04 · Không có nhận xét** → Ô "Điểm mạnh" và "Cần cải thiện" (gửi cho đội sau khi công bố); ô "Ghi chú riêng".
- [P1] **BG-05 · Không có "Lưu & sang đội tiếp theo"** → Nút chính đổi thành vậy; tab đội hiện trạng thái đã chấm/chưa chấm.
- [P2] **BG-06 · Huy hiệu "Đã lưu trên máy chủ"** → "Đã lưu 14:32"; chữ "máy chủ" thừa.
- [P2] **BG-07 · Sửa điểm đã lưu không có cảnh báo** → Sau khi Ban Tổ Chức chốt thì khóa; trước đó ghi lịch sử sửa.
- [P2] **BG-08 · Không so sánh các đội đã chấm** → Bảng tóm tắt 3 đội × 4 tiêu chí ở cuối để Giảng viên tự hiệu chỉnh.
- [P2] **BG-09 · Không có đồng hồ trình bày đồng bộ** → Hiện đồng hồ của HLV phòng ở góc để Giảng viên biết thời gian.
- [P2] **BG-10 · Tổng điểm "90 / 100" mono xanh to** → Font chính tabular; màu trung tính (màu xanh ám chỉ "tốt").
- [P3] **BG-11 · Không chấm được câu hỏi Q&A riêng** → Ô ghi câu hỏi đã hỏi và chất lượng trả lời.
- [P3] **BG-12 · Không có chế độ không bị phân tâm** → Ẩn sidebar khi chấm.

### Xem bài
- [P1] **BG-13 · Slide GitHub không xem trước được** → Yêu cầu đội nộp PDF/Google Slides; máy chủ tạo bản xem trước PDF; hoặc nhúng trình xem PDF.
- [P2] **BG-14 · Thông tin đội chỉ có 1 dòng mô tả + chỉ số đánh giá xanh** → Thêm: bài toán, người dùng mục tiêu, demo link, repo, thành viên.
- [P2] **BG-15 · Hai khung Slide và Video xếp dọc, phải cuộn** → Tab "Slide / Video / Bằng chứng" trong một khung lớn.
- [P2] **BG-16 · Tab đội nhỏ góc phải trên** → Thanh đội lớn ở đầu trang với tiến độ chấm "2/3".
- [P3] **BG-17 · Không xem Mốc 1–3 của đội** → Tab "Lịch sử Mốc" để Giảng viên thấy quá trình.
