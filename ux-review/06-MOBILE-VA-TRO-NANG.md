# 06 · Mobile, máy tính bảng & trợ năng

Định dạng: `[Mức] Mã · Vấn đề → Đề xuất`

**Nhận xét thẳng:** Bản mobile đạt "không tràn ngang" — đó là mức tối thiểu, chưa phải thiết kế mobile. Mọi trang chỉ là bản desktop xếp dọc: trang Chất lượng dài 5.000px, Kênh liên lạc phải cuộn qua 4 thẻ kênh mới tới nội dung, tab phân đoạn xuống 2–3 dòng. Trong khi đó 672 Học viên chủ yếu dùng điện thoại, và HLV đi vòng phòng cầm điện thoại/iPad.

## A. Điều hướng mobile

- [P1] **MB-01 · Chỉ có menu hamburger** → Thanh điều hướng dưới 4–5 mục theo vai trò. Học viên: Hôm nay · Đội · Hỏi đáp · Bình chọn · Thêm.
- [P1] **MB-02 · Tiêu đề topbar mobile lặp với H1 ngay dưới** → Topbar chỉ có tên trang ngắn; bỏ H1 hoặc bỏ tiêu đề topbar.
- [P2] **MB-03 · Nút "Xem thử" (con mắt) hiện ở topbar mobile cho Admin** → Đưa vào menu; tiết kiệm chỗ.
- [P2] **MB-04 · Dải Xem thử chiếm 150px trên mobile (3 dòng chữ + 2 nút)** → 1 dòng "Đang xem như Việt" + nút "Thoát".
- [P2] **MB-05 · Ngăn kéo menu không hiện huy hiệu việc cần làm** → Số đếm cạnh mục.
- [P3] **MB-06 · Không vuốt để quay lại** → Hỗ trợ cử chỉ vuốt mép trái.

## B. Bố cục & nội dung

- [P1] **MB-07 · Trang Chất lượng dài 5.000px** → Tab nội bộ; thu gọn thẻ cải thiện thành 1 dòng mở rộng.
- [P1] **MB-08 · Kênh liên lạc: danh sách kênh chiếm màn hình đầu** → Mobile chia 2 màn: danh sách kênh → bấm vào mới mở nội dung (kiểu ứng dụng chat).
- [P1] **MB-09 · Bảng dữ liệu (Tài khoản, Đội) chưa có dạng thẻ** → Dưới 640px: mỗi dòng thành thẻ 2–3 dòng.
- [P2] **MB-10 · Tab phân đoạn xuống nhiều dòng** (Bình chọn, FAQ, Khảo sát) → Cuộn ngang 1 dòng có bóng mờ hai đầu.
- [P2] **MB-11 · KPI "124 phiếu" xuống dòng trong thẻ bình chọn** → Số và đơn vị không ngắt dòng (`white-space: nowrap`).
- [P2] **MB-12 · Nhãn bảng xếp hạng xuống 2 dòng** → Tên đội lên dòng riêng trên thanh tỷ lệ.
- [P2] **MB-13 · Sơ đồ phòng trên mobile hiển thị cả 6 cụm** → Chỉ cụm của người dùng + nút "Cả phòng".
- [P2] **MB-14 · Mô tả trang 3–4 dòng trên mobile** → Ẩn mô tả trên mobile.
- [P2] **MB-15 · Toast che nút ở đáy** → Toast đặt trên thanh điều hướng dưới; không che nút chính.
- [P2] **MB-16 · Form Mốc trên mobile: textarea URL cuộn ngang bên trong** → Input một dòng, chữ cắt "…".
- [P3] **MB-17 · Không có kéo để làm mới** → Kéo xuống làm mới dữ liệu.

## C. Hành động & nhập liệu

- [P1] **MB-18 · Nút chính không cố định** → Nút Gửi/Lưu dính đáy màn hình trên form dài (Mốc, Khảo sát, Phiếu 100 điểm).
- [P1] **MB-19 · Vùng bấm < 44px** (nút +/−, chip đội, "Gửi nhắc lại") → Tối thiểu 44×44.
- [P2] **MB-20 · Bàn phím số không bật cho ô Mã học viên/điểm** → `inputmode="numeric"` cho điểm; `autocapitalize="characters"` cho Mã học viên.
- [P2] **MB-21 · Ô URL không bật bàn phím URL** → `type="url"`.
- [P2] **MB-22 · Hộp thoại ⌘K vô nghĩa trên mobile** → Biểu tượng tìm kiếm mở trang tìm toàn màn hình.
- [P3] **MB-23 · Không quét QR để đăng nhập/kích hoạt** → Mở camera quét mã từ HLV.

## D. Máy tính bảng (HLV, Giảng viên)

- [P1] **MB-24 · Bàn chấm trên iPad dọc sẽ xếp dọc slide và phiếu** → Bố cục chia đôi ngang trên iPad ngang; dọc thì tab Xem bài / Chấm.
- [P2] **MB-25 · Thanh trượt điểm khó kéo chính xác bằng ngón tay** → Nút bước ±1 hai bên + ô số.
- [P2] **MB-26 · Sidebar chiếm 270px trên màn 1024px** → Tự thu gọn còn biểu tượng dưới 1200px.
- [P3] **MB-27 · Không có chế độ màn hình luôn sáng khi đồng hồ chạy** → Wake Lock API trên trang Điều hành Ngày thi.

## E. Mạng yếu & ngoại tuyến

- [P1] **MB-28 · Wi-Fi hội trường C401 yếu (theo phản hồi K5), app không chịu lỗi mạng** → Hàng đợi gửi lại, lưu nháp cục bộ, chỉ báo ngoại tuyến.
- [P2] **MB-29 · Không có bản lưu đệm (PWA)** → Service worker giữ sơ đồ phòng, lịch, FAQ để xem khi mất mạng.
- [P2] **MB-30 · Không cài được lên màn hình chính** → Manifest PWA, biểu tượng app.
- [P3] **MB-31 · Ảnh/khung nhúng tải nặng trên 4G** → Không tự tải khung xem trước trên mobile, bấm mới tải.

## F. Trợ năng (WCAG 2.2 AA)

- [P1] **TN-01 · Độ tương phản chữ phụ** (#8a8f98 trên trắng ≈ 3.3:1) → Tối thiểu #5f6670 (≈ 5.7:1).
- [P1] **TN-02 · Chữ cam trên nền kem** (cảnh báo thông báo chưa đọc) ≈ 3.8:1 → Cam đậm hơn #9a3412.
- [P1] **TN-03 · Thanh trượt điểm thiếu `aria-valuetext`** → "23 trên 25 điểm, Bài toán và bằng chứng".
- [P1] **TN-04 · Đồng hồ đếm ngược không thông báo cho trình đọc màn hình** → `aria-live="polite"` mỗi phút, `assertive` khi còn 30 giây.
- [P2] **TN-05 · Ô tick điều kiện xét giải không có nhãn liên kết đầy đủ** → `<label>` bao cả dòng.
- [P2] **TN-06 · Bảng không có `scope`, `caption`** → Thêm cho mọi bảng dữ liệu.
- [P2] **TN-07 · Chip đội trong sơ đồ không đọc được thứ tự cụm** → `aria-label="Cụm 4, đội số 3: 4Changlinhngựlâm"`.
- [P2] **TN-08 · Biểu đồ cột không có bảng dữ liệu thay thế** → Bảng ẩn cho trình đọc hoặc nút "Xem dạng bảng".
- [P2] **TN-09 · Hộp thoại không trả focus về nút mở sau khi đóng** → Lưu và trả focus.
- [P2] **TN-10 · Chuyển trang không thông báo** → Đặt focus vào H1 và cập nhật `document.title` theo trang.
- [P2] **TN-11 · Trạng thái chỉ báo bằng màu** (thanh cam/xanh) → Kèm chữ "Dưới chuẩn".
- [P2] **TN-12 · Dải xem thử không được thông báo** → `role="status"` khi bật.
- [P2] **TN-13 · Thứ tự đọc của thẻ KPI đặt nút trước số liệu** → Số liệu trước, nút sau.
- [P3] **TN-14 · Không hỗ trợ phóng to chữ 200%** → Kiểm tra bố cục với zoom 200%, không cắt chữ.
- [P3] **TN-15 · Chưa kiểm tra với VoiceOver/TalkBack** → Chạy kiểm thử thật trên iPhone và Android.
- [P3] **TN-16 · Không có chế độ giảm chuyển động cho thanh tiến độ** → Đã có `prefers-reduced-motion` cho CSS, áp dụng thêm cho đồng hồ nhảy số.
- [P3] **TN-17 · Màn chiếu không có chế độ tương phản cao** → Tùy chọn chữ trắng tinh trên nền đen tuyền cho phòng sáng.

## G. Kiểm thử thiết bị đề xuất

- [P2] **KT-01** iPhone SE (375×667) — màn nhỏ nhất phổ biến.
- [P2] **KT-02** Android tầm trung Chrome (360×800) — học viên dùng nhiều.
- [P2] **KT-03** iPad 10.9" ngang và dọc — HLV, Giảng viên.
- [P2] **KT-04** Laptop 1366×768 — máy trường, máy chiếu cũ.
- [P2] **KT-05** Máy chiếu 1024×768 — phòng D303–D305.
- [P3] **KT-06** Zalo in-app browser — học viên mở link từ Zalo.
- [P3] **KT-07** Mạng 3G mô phỏng (Chrome DevTools) cho trang đăng nhập và Mốc.
