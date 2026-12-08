# 01 · Hệ thống chung (áp dụng cho mọi trang)

Định dạng: `[Mức] Mã · Vấn đề → Đề xuất`

## A. Khung trang & điều hướng

- [P1] **CH-01 · Không biết sự kiện đang ở đâu** — Không có ngày giờ, chặng hiện tại, đếm ngược ở bất kỳ đâu → Thêm dải "Trục thời gian sự kiện" cao 36px dưới topbar: `Thứ Bảy 29/11 · Chặng 4: Theo dõi Mốc · Còn 01:42 tới hạn Mốc 3 (10:00)`.
- [P1] **CH-02 · Một trang có 4 nhãn trùng nhau** — Sidebar "Danh sách Đội & Gỡ Xung đột", breadcrumb "Danh sách Đội & Gỡ Xung đột", H1 "Danh sách Đội thi & Xử lý Xung đột đăng ký (169 đội)", mô tả 2 dòng → Bỏ breadcrumb ở trang cấp 1; H1 ngắn ≤ 4 từ ("Đội thi"); số lượng đưa thành chip cạnh H1.
- [P1] **CH-03 · Tiêu đề nhồi chữ "&"** — Gần như mọi tiêu đề có "&" nối 2–3 ý ("Kênh Liên lạc, Hỗ trợ & Chống Bỏ sót Thông tin") → Một trang một việc chính. Tiêu đề là danh từ ngắn: "Liên lạc", "Bình chọn", "Khảo sát".
- [P1] **CH-04 · Sidebar 12 mục của Ban Tổ Chức, nhiều nhãn xuống 2 dòng** → Rút nhãn còn 1–3 từ: Tổng quan, Tài khoản, Phòng, Đội, Mốc nộp bài, Kết quả, Chất lượng, Checklist, Liên lạc, Bình chọn, Khảo sát, FAQ.
- [P2] **CH-05 · Đánh số 1–6 gợi ý quy trình tuyến tính nhưng không có trạng thái** → Thêm chấm trạng thái hoặc số đếm cạnh mục: "Đội  ●3" (3 xung đột), "Mốc nộp bài  12 trễ".
- [P2] **CH-06 · Hai kiểu mục trong sidebar (có số và có biểu tượng) trộn nhau** → Thống nhất một kiểu: biểu tượng cho tất cả, số chỉ dùng cho huy hiệu cần xử lý.
- [P2] **CH-07 · Ô "Hệ thống đang chạy: Cơ sở dữ liệu SQLite" cuối sidebar vô nghĩa với người dùng** → Xóa. Thay bằng "Cần trợ giúp? Nhắn Ban Tổ Chức" hoặc phiên bản + trạng thái kết nối dạng chấm nhỏ.
- [P2] **CH-08 · Thẻ hồ sơ đầu sidebar chiếm 90px** → Chuyển vào menu avatar ở góc phải topbar; sidebar giữ logo + điều hướng.
- [P2] **CH-09 · Nút "Đăng xuất" nằm ở sidebar, dễ bấm nhầm** → Đưa vào menu avatar.
- [P2] **CH-10 · Nút "Xem thử góc nhìn" xuất hiện cả ở topbar và trong header trang Tổng quan, trong từng dòng Tài khoản, trong bảng xác nhận đọc** → Giữ ở topbar và trong dòng Tài khoản. Bỏ ở các chỗ khác hoặc thu thành biểu tượng.
- [P2] **CH-11 · Không có sidebar thu gọn** → Cho phép thu sidebar còn 64px biểu tượng; nhớ lựa chọn theo người dùng.
- [P3] **CH-12 · Logo "H" vuông xanh chung chung** → Logo chữ "HackOS" + tên sự kiện "Mini Hackathon K5" để chụp màn hình gửi đi vẫn nhận ra.
- [P2] **CH-13 · Không có đường quay lại khi vào trang con (ví dụ chọn đội ở Giám sát Mốc)** → URL có tham số (`#admin-checkpoints?team=T1`), nút Quay lại trình duyệt hoạt động đúng.
- [P2] **CH-14 · Đường dẫn dùng hash và không chia sẻ được ngữ cảnh lọc** → Mọi bộ lọc, tìm kiếm, tab đều ghi lên URL để gửi link cho đồng nghiệp.
- [P3] **CH-15 · Không có phím tắt ngoài ⌘K** → `g t` tới Tổng quan, `g d` tới Đội, `?` mở bảng phím tắt.

## B. Mật độ thông tin & bố cục

- [P1] **CH-16 · Khoảng trống lớn ở 1440px** — Tổng quan, Điều hành Ngày thi, Phiếu 100 điểm, Kiểm toán bỏ trống 40–60% màn hình → Lưới 12 cột, nội dung lấp đầy hoặc giới hạn `max-width: 1200px` và căn giữa có chủ ý.
- [P1] **CH-17 · Dòng bảng quá cao (≈64px)** — 15 tài khoản đã dài hơn một màn hình → Chế độ mật độ: Gọn (36px) / Vừa (48px), mặc định Gọn cho bảng quản trị.
- [P2] **CH-18 · Mô tả trang 2 dòng xuất hiện ở mọi trang, mỗi lần đọc lại** → Rút còn 1 câu ≤ 15 từ, hoặc ẩn sau biểu tượng (i). Người dùng quay lại lần thứ hai không cần đọc nữa.
- [P2] **CH-19 · Viền thẻ lồng viền thẻ** (thẻ trong thẻ, ví dụ sơ đồ phòng, xác nhận đọc) → Tối đa 1 cấp viền; cấp trong dùng nền xám nhạt hoặc đường kẻ.
- [P2] **CH-20 · Thanh tiêu đề thẻ (card-header) lặp lại nội dung đã có trên H1** → Bỏ header thẻ khi trang chỉ có một thẻ chính.
- [P2] **CH-21 · Thứ tự nút chính không nhất quán** (lúc ở phải header, lúc cuối thẻ, lúc cuối trang) → Quy tắc: hành động chính của trang ở góc phải header; hành động của thẻ ở góc phải header thẻ; nút gửi form ở cuối form, căn trái theo nhãn.
- [P3] **CH-22 · Đường kẻ ngang dưới header trang trùng với viền thẻ ngay dưới** → Bỏ một trong hai.

## C. Chữ & kiểu chữ

- [P1] **CH-23 · Font mono dùng cho chữ tiếng Việt** ("Thứ Bảy", "Phiên bản 1", "mốc", "phiếu") — dấu tiếng Việt trong mono xấu và khó đọc → Chỉ dùng mono cho mã (Mã học viên, URL, mật khẩu). Số dùng `font-variant-numeric: tabular-nums` của font chính.
- [P2] **CH-24 · Quá nhiều cỡ chữ (11, 12, 12.5, 13, 14, 15, 18, 22, 26, 32)** → Thang 6 cỡ: 12 / 14 / 16 / 20 / 24 / 32.
- [P2] **CH-25 · Chữ phụ 12px màu xám nhạt độ tương phản thấp** (ví dụ "Khối L3B · Phòng C401 · Cụm 7") → Tối thiểu 13px và màu đạt 4.5:1 trên nền.
- [P2] **CH-26 · Tiêu đề in đậm ở mọi cấp** (H1, tiêu đề thẻ, tên dòng, nhãn trường đều đậm) → Chỉ H1, tiêu đề thẻ và tên thực thể chính đậm; nhãn trường dùng 500.
- [P3] **CH-27 · Không có chữ in hoa nhỏ nhất quán cho nhãn nhóm** (sidebar dùng thường, hộp thông báo dùng in hoa) → Chọn một kiểu cho nhãn nhóm.
- [P3] **CH-28 · Độ dài dòng mô tả >100 ký tự** → Giới hạn 70 ký tự cho đoạn văn.

## D. Màu & huy hiệu

- [P1] **CH-29 · Cam vừa là "cảnh báo" vừa là "hành động chính"** ("Nhắc toàn bộ người chưa đọc" cam đặc, "Thoát về Ban Tổ Chức" cam đặc, thanh trụ cột dưới chuẩn cũng cam) → Cam chỉ cho cảnh báo. Hành động chính luôn teal. Nút thoát chế độ xem thử dùng viền.
- [P1] **CH-30 · Teal và xanh lá cùng nghĩa "tốt"** (bảng xếp hạng: hạng 1 teal, các hạng khác xanh lá) → Teal = thương hiệu/hành động; xanh lá = thành công; dữ liệu biểu đồ dùng một màu với độ đậm khác nhau.
- [P1] **CH-31 · Huy hiệu nhiễu** — "Hợp lệ" trên 160 dòng, "Đủ 4 điều kiện" trên mọi thẻ → Quy tắc: **chỉ gắn huy hiệu cho trạng thái bất thường**. Trạng thái bình thường để trống.
- [P1] **CH-32 · "Ổn định" trong cột Thao tác trông như nút nhưng không bấm được** → Bỏ, hoặc thay bằng nút "Chi tiết" thật.
- [P2] **CH-33 · Quá nhiều biến thể huy hiệu (teal, xanh lá, cam, đỏ, xám, vàng nhạt) với viền** → 4 biến thể: trung tính, thành công, cảnh báo, nguy hiểm. Không viền, chỉ nền nhạt.
- [P2] **CH-34 · Dòng nền đỏ/vàng cho đội xung đột + huy hiệu đỏ + nút đậm** = 3 tín hiệu cho cùng một ý → Chỉ giữ thanh màu 3px bên trái dòng + huy hiệu.
- [P2] **CH-35 · Dải "Chế độ Xem thử" nền vàng kem lẫn với khối cảnh báo thông báo chưa đọc cũng vàng kem ngay bên dưới** → Dải xem thử dùng nền tối (xám than) chữ trắng để không lẫn với nội dung.
- [P3] **CH-36 · Thiếu màu cho trạng thái "đang diễn ra"** → Dùng xanh dương nhạt riêng cho "đang tới hạn", tách khỏi teal hành động.

## E. Ngôn từ

- [P0] **CH-37 · Chữ kỹ thuật lộ ra giao diện**: "SQLite", "API", "máy chủ", "đồng bộ phiên theo tài khoản", "lưu bền vững", "gọi API xác thực thật" → Xóa toàn bộ. Người dùng chỉ cần biết "Đã lưu".
- [P0] **CH-38 · Lời hứa không đúng sự thật**: "nhắc đích danh đa kênh (Web + Email + Zalo)", "Đã gửi nhắc đa kênh" trong khi chỉ có thông báo trong web → Ghi đúng kênh đang có, hoặc làm thật email.
- [P1] **CH-39 · Câu mô tả dạng quảng cáo tính năng** ("Mọi con số được tổng hợp trực tiếp...", "Tách rành mạch 4 kênh theo đúng vai trò...") → Viết theo việc người dùng: "Xem ai chưa đọc thông báo và nhắc họ."
- [P2] **CH-40 · Thuật ngữ không nhất quán**: "Mốc kiểm tra" / "Mốc" / "Checkpoint"; "Huấn luyện viên trưởng phòng" / "Trưởng phòng"; "Ban Giám Khảo" / "Giảng viên chấm thi" → Lập bảng thuật ngữ, áp dụng toàn hệ thống.
- [P2] **CH-41 · Tên vai trò quá dài làm vỡ bố cục** ("Huấn luyện viên trưởng phòng", "Huấn luyện viên hỗ trợ cụm") → Tên đầy đủ trong hồ sơ; ở bảng và huy hiệu dùng "HLV phòng", "HLV cụm" kèm tooltip đầy đủ (định nghĩa một lần trong FAQ).
- [P2] **CH-42 · Chữ "Checklist" duy nhất tiếng Anh còn sót** → "Danh sách việc" hoặc "Việc cần làm".
- [P2] **CH-43 · Ngày chỉ ghi "Thứ Sáu/Thứ Bảy"** → Luôn kèm ngày: "Thứ Bảy 29/11, 10:00".
- [P3] **CH-44 · Nhãn nút dài** ("Gửi khảo sát & Nhận +2 điểm đóng góp", "Lưu đăng ký & Cấp tài khoản cho 4 thành viên") → Nút ≤ 3 từ ("Gửi khảo sát", "Lưu và cấp tài khoản"); phần thưởng ghi ở phụ chú.
- [P3] **CH-45 · Dấu "·" dùng để nối mọi thứ** → Dùng xuống dòng hoặc cột cho thông tin khác loại.

## F. Phản hồi, trạng thái, lỗi

- [P1] **CH-46 · Toast còn nguyên khi chuyển trang** ("Đăng nhập thành công" trên trang Tài khoản; "Đã gửi nhắc" trên trang Bình chọn) → Tự tắt sau 4 giây, xóa khi đổi route, có nút đóng.
- [P1] **CH-47 · Không có trạng thái đang tải** (trang hiện "Đang tải 4 Mốc kiểm tra..." dạng chữ trơn) → Khung xương (skeleton) theo đúng bố cục.
- [P1] **CH-48 · Không có trạng thái trống được thiết kế** → Mỗi danh sách có trạng thái trống: câu giải thích + hành động ("Chưa có khảo sát. Tạo khảo sát đầu tiên").
- [P1] **CH-49 · Không có trạng thái lỗi mạng** → Dải trên cùng "Mất kết nối, đang thử lại..." và khóa nút gửi.
- [P0] **CH-50 · Thao tác phá hủy không có xác nhận hoặc hoàn tác** (Khóa tài khoản, Xóa FAQ, bỏ tick phiếu kiểm toán) → Hộp xác nhận nêu hậu quả, hoặc toast có "Hoàn tác" trong 8 giây.
- [P2] **CH-51 · Không phân biệt "đã lưu" và "chưa lưu"** ở form (Phòng, Mốc) → Chỉ báo "Có thay đổi chưa lưu" + cảnh báo khi rời trang.
- [P2] **CH-52 · Nút không có trạng thái đang gửi** → Khóa nút, hiện vòng quay nhỏ, đổi nhãn "Đang lưu...".
- [P2] **CH-53 · Thông báo lỗi chỉ ở toast** → Lỗi trường hiển thị ngay dưới trường; toast chỉ cho lỗi chung.
- [P2] **CH-54 · Không có "lần cập nhật cuối"** cho dữ liệu trực tiếp → "Cập nhật 12 giây trước · Làm mới".
- [P3] **CH-55 · Toast luôn màu đen kể cả lỗi** → Biến thể lỗi có viền đỏ trái và biểu tượng.

## G. Form & điều khiển

- [P1] **CH-56 · Ô số (tổng ghế, số cụm) là input thô không có đơn vị, không có giới hạn hiển thị** → Ô số có đơn vị ("ghế", "cụm"), nút tăng giảm 40px, hiện giới hạn min–max.
- [P1] **CH-57 · Ô URL dùng textarea nhiều dòng** → `input type="url"` một dòng, có nút "Kiểm tra liên kết" và hiển thị tên miền đã nhận dạng.
- [P2] **CH-58 · Select gốc của trình duyệt cho danh sách dài (169 đội)** → Combobox có tìm kiếm.
- [P2] **CH-59 · Checkbox mặc định 16px** → 20px, vùng bấm cả dòng.
- [P2] **CH-60 · Tab phân đoạn (segmented) chứa nhãn dài làm vỡ dòng trên mobile** → Nhãn ≤ 2 từ hoặc chuyển thành tab gạch chân cuộn ngang.
- [P2] **CH-61 · Không có trạng thái `:disabled` rõ ràng** (ô Chuẩn đạt bị khóa chỉ hơi xám) → Nền gạch chéo nhạt + biểu tượng khóa trong ô.
- [P2] **CH-62 · Nhãn trường in đậm, placeholder dùng làm ví dụ dài** → Nhãn 500, ví dụ đặt ở chữ gợi ý dưới trường.
- [P3] **CH-63 · Không có tự hoàn thành (autocomplete) cho tên, email** → Đặt `autocomplete` đúng chuẩn.

## H. Bảng dữ liệu

- [P1] **CH-64 · Không có phân trang hay cuộn ảo** → Cuộn ảo hoặc phân trang 50 dòng, giữ header cố định.
- [P1] **CH-65 · Không chọn nhiều dòng, không thao tác hàng loạt** → Checkbox đầu dòng + thanh hành động nổi ("Khóa 12 tài khoản", "Chuyển 5 đội sang D303").
- [P1] **CH-66 · Sắp xếp và gom nhóm bằng 2 select** → Bấm tiêu đề cột để sắp xếp; gom nhóm là menu phụ.
- [P2] **CH-67 · Bộ lọc chỉ có ô tìm kiếm** → Chip lọc nhanh theo trạng thái/vai trò/phòng, có số đếm trên chip.
- [P2] **CH-68 · Không ẩn/hiện cột được** → Menu "Cột".
- [P2] **CH-69 · Không xuất được dữ liệu đang lọc** → "Xuất CSV (36 dòng đang lọc)".
- [P2] **CH-70 · Không có bảng chi tiết bên phải (side panel)** khi bấm dòng → Bấm dòng mở ngăn kéo phải xem/sửa, không rời trang.
- [P3] **CH-71 · Nhóm dòng ghi "12 / 49 đang hiện" khó hiểu** → "Hiện 12 trên 49 · Xem tất cả".

## I. Trợ năng

- [P1] **CH-72 · Vòng focus đậm 3px chỉ xuất hiện trên một số nút** (nút "Đóng" của hộp thông báo rất nặng) → Focus ring 2px thống nhất, offset 2px.
- [P1] **CH-73 · Thanh trượt điểm không có ô nhập số đi kèm** → Người dùng bàn phím và trình đọc màn hình cần ô số.
- [P2] **CH-74 · Biểu đồ chỉ bằng màu** → Có nhãn số cạnh mỗi thanh (đã có) và mẫu hoa văn cho trạng thái dưới chuẩn.
- [P2] **CH-75 · Không có `aria-live` cho toast và bộ đếm** → Toast `role="status"`, đồng hồ đếm ngược thông báo mỗi phút.
- [P2] **CH-76 · Vùng bấm nhỏ hơn 40px** (nút +/−, chip đội, nút "Khóa") → Tối thiểu 40×40 trên desktop, 44×44 trên mobile.
- [P2] **CH-77 · Không có "Bỏ qua tới nội dung chính"** → Liên kết ẩn đầu trang.
- [P3] **CH-78 · Thứ tự tab đi qua sidebar 12 mục trước khi tới nội dung** → Liên kết bỏ qua + landmark.

## J. Hiệu năng & kỹ thuật ảnh hưởng UX

- [P1] **CH-79 · Mỗi thao tác gọi `renderApp()` vẽ lại toàn trang** → Mất vị trí cuộn, mất focus, nhấp nháy. Cập nhật cục bộ theo thành phần.
- [P1] **CH-80 · Dữ liệu không tự cập nhật** (bảng xác nhận đọc, bảng xếp hạng, tiến độ Mốc) → SSE hoặc thăm dò 15 giây với chỉ báo "Có 3 cập nhật mới".
- [P2] **CH-81 · Tải toàn bộ 169 đội mỗi lần mở trang** → Phân trang phía máy chủ khi vượt 500 bản ghi.
- [P2] **CH-82 · Không lưu vị trí cuộn và bộ lọc khi quay lại trang** → Ghi vào URL và `sessionStorage`.
- [P3] **CH-83 · Font tải từ ngoài, chữ nhảy khi tải** → `font-display: swap` + kích thước dự phòng gần giống.

## K. Chế độ Xem thử góc nhìn

- [P1] **CH-84 · Dải xem thử dài một dòng chữ đầy đủ chức danh, chiếm 44px** → "Đang xem như: Trần Hoàng Hà · HLV phòng H209" + 2 nút, cao 36px.
- [P1] **CH-85 · Khi xem thử, người dùng vẫn bấm được các nút ghi dữ liệu thay mặt người khác** → Chế độ chỉ đọc mặc định; muốn thao tác thay phải bật "Cho phép thao tác thay" có ghi nhật ký.
- [P2] **CH-86 · Toast "Đang xem thử góc nhìn..." trùng với dải xem thử** → Bỏ toast.
- [P2] **CH-87 · Không có lịch sử người đã xem thử gần đây** → Hộp chọn hiện 5 người gần nhất trên cùng.
- [P3] **CH-88 · Viền màn hình không đổi khi xem thử** → Viền 2px màu than quanh khung nội dung để không bao giờ quên đang xem thử.

## L. Nhất quán & bộ thiết kế

- [P2] **CH-89 · Bo góc không thống nhất (6, 8, 10, 12px)** → 2 giá trị: 6px cho điều khiển, 10px cho thẻ.
- [P2] **CH-90 · Bóng đổ chỉ ở toast và hộp thoại nhưng khác nhau** → 2 mức bóng.
- [P2] **CH-91 · Khoảng cách ngẫu nhiên (6, 10, 12, 14, 18px)** → Thang 4px: 4/8/12/16/24/32.
- [P2] **CH-92 · Biểu tượng nét mảnh và đậm lẫn lộn, cỡ 14/15/16** → Một bộ biểu tượng, cỡ 16 và 20.
- [P2] **CH-93 · Không có trang tài liệu thành phần** → Trang `/styleguide` nội bộ liệt kê nút, huy hiệu, bảng, form để giữ nhất quán khi mở rộng.
- [P3] **CH-94 · Không có chế độ tối** → Không bắt buộc, nhưng HLV làm việc phòng tối khi chiếu sẽ cần.
- [P3] **CH-95 · Không có ảnh đại diện thật, chỉ chữ cái** → Cho phép tải ảnh; chữ cái có màu theo vai trò.
