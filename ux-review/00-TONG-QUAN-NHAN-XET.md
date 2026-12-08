# Nhận xét UX/UI HackOS 4.0 — Bản thẳng thắn

> Phạm vi: 26 ảnh chụp thật từ Chrome (Desktop 1440×1080 và Mobile 390×844) trong `scratch/qc-shots-v2/` + đọc mã `public/app.js`, `public/styles.css`.
> Cách đọc: file này là nhận định tổng thể và lộ trình ưu tiên. Danh sách chỉnh sửa chi tiết nằm ở các file `01` → `07`.

## 1. Kết luận một câu

HackOS **đúng nghiệp vụ, sạch về mặt thị giác, nhưng chưa phải công cụ vận hành**. Nó giống một bản trình diễn tính năng hơn là bảng điều khiển mà Ban Tổ Chức mở lúc 9 giờ sáng Thứ Bảy, khi 672 học viên đang hỏi "phòng nào, mấy giờ nộp". Mọi thứ đều có mặt, nhưng không có gì nói với người dùng **việc cần làm ngay bây giờ**.

## 2. Điểm đã làm tốt (giữ nguyên)

- Bảng màu kiềm chế (teal + cam + xám ấm), không gradient, không emoji, không hiệu ứng thừa. Nhìn đã khác hẳn một app sinh bằng AI thông thường.
- Ngôn ngữ tiếng Việt đầy đủ, gần như không còn viết tắt khó hiểu.
- Một số ý tưởng nghiệp vụ thực sự có giá trị và hiếm thấy: Bảng theo dõi xác nhận đọc kèm "Gửi nhắc lại", Checklist theo vai trò có "Việc sắp tới gần nhất", Khóa trường Chuẩn đạt sau Mốc 2, Xem thử góc nhìn của từng vai trò, Kiểm toán phiếu 60/40.
- Trang Trực quan Chất lượng có cấu trúc kể chuyện tốt: KPI → trụ cột → so sánh phòng → phân bổ sao → hành động cải thiện.

## 3. Bảy vấn đề gốc (nguyên nhân của phần lớn lỗi nhỏ)

| # | Vấn đề gốc | Biểu hiện thấy trên ảnh |
|---|---|---|
| 1 | **Không có "trục thời gian sự kiện"** | Không trang nào cho biết bây giờ là chặng nào, còn bao lâu tới hạn Mốc kế tiếp. Ngày chỉ ghi "Thứ Sáu/Thứ Bảy", không có ngày tháng, không đếm ngược. |
| 2 | **Trang nào cũng nặng như nhau** | Tiêu đề dài 8–12 từ có dấu "&", mô tả 2 dòng, thẻ viền, huy hiệu. Mắt không biết nhìn vào đâu trước. |
| 3 | **Nói chuyện kỹ thuật với người dùng cuối** | "lưu trực tiếp vào SQLite", "gọi API xác thực thật", ô "Hệ thống đang chạy: Cơ sở dữ liệu SQLite" cuối sidebar, "Web + Email + Zalo" trong khi thực tế chỉ có web. |
| 4 | **Không được thiết kế cho quy mô thật** | Bảng tài khoản chỉ có 15 dòng mà đã dài 1 màn hình; với 690 tài khoản sẽ không dùng được. Danh sách đội 169 dòng nhưng mỗi dòng cao ~45px với chữ lặp lại "Hợp lệ · Đồng bộ từ danh sách Mini Hackathon Khóa 5". Chọn đội ở Giám sát 4 Mốc là một dropdown 169 mục. |
| 5 | **Huy hiệu bị lạm dụng thành nhiễu** | "Hợp lệ" xanh trên 160 dòng, "Đủ 4 điều kiện xét giải" trên mọi thẻ bình chọn, "Ghim quan trọng" trên 3/6 câu FAQ, "Ổn định" trông như nút trong cột Thao tác nhưng không bấm được. |
| 6 | **Thiết kế khuyến khích thiên lệch khi chấm/bầu** | Bàn chấm Giảng viên điền sẵn 20/24/19/16 (neo điểm). Phiếu 100 điểm chia sẵn đều 25/25/25/25 (bầu lười). Bảng xếp hạng Đội được yêu thích hiện số phiếu trực tiếp khi đang bầu (hiệu ứng đám đông). |
| 7 | **Rò rỉ thông tin nội bộ và mật khẩu** | Màn hình Máy chiếu hiện "Hòa Nhất Cụm 4 (125 điểm)" — ghi chú chẩn đoán nội bộ lên sân khấu. Mật khẩu tạm hiện rõ trong bảng Tài khoản và trang Đăng ký đội, kèm nút "Sao chép gửi nhóm chat" — khuyến khích dán mật khẩu vào nhóm Zalo. |

## 4. Chấm điểm từng màn hình (thang 10, chấm khắt khe)

| Màn hình | Điểm | Nhận xét ngắn |
|---|---|---|
| Đăng nhập | 5 | Đủ dùng cho demo. Trống trải, không có nhận diện sự kiện, lộ toàn bộ tài khoản demo, điền sẵn mật khẩu. |
| Tổng quan (Ban Tổ Chức) | 4 | 60% màn hình trống. 6 thẻ chặng không cho biết chặng nào đang diễn ra. KPI gộp hai chỉ số vào một ô. Thiếu danh sách "việc cần xử lý ngay". |
| Quản lý Tài khoản | 4 | Hiện mật khẩu dạng chữ thường. Nút "Khóa" cùng cân nặng với "Xem góc nhìn". Không phân trang, không nhập/xuất, không thao tác hàng loạt. |
| Sơ đồ Phòng | 6 | Ý tưởng hình dạng phòng tốt. Không kéo-thả đội, không có hình minh họa cho từng kiểu phòng, cảnh báo quá tải không gợi ý cách xử lý, không in được để dán cửa. |
| Danh sách Đội | 4 | Nhiễu cao, dòng cao, đội có xung đột được ghim lên đầu là điểm cộng duy nhất. "Xử lý ngay" không rõ sẽ làm gì. |
| Giám sát 4 Mốc | 5 | Xem từng đội thì ổn, nhưng thiếu ma trận 169 đội × 4 Mốc — thứ Ban Tổ Chức cần nhất. |
| Kiểm toán Vòng 2 | 5 | Bảng rõ ràng nhưng cứng một phòng D305. Cột số lẫn chữ "Đã ẩn tự bầu". Không có nút "Chốt kết quả". |
| Trực quan Chất lượng | 7 | Trang tốt nhất. Quá dài, vạch chuẩn mảnh khó thấy, nhãn trụ cột bị xuống dòng, thẻ cải thiện thiếu người phụ trách và hạn. |
| Checklist Mốc thời gian | 7 | Rõ việc kế tiếp. Gạch ngang làm việc đã xong khó đọc, không có trạng thái "quá hạn", không tự tick khi việc đã làm trong hệ thống. |
| Kênh Liên lạc | 6 | Bảng xác nhận đọc là tính năng đáng giá nhất. Ô soạn thông báo bị đẩy xuống cuối trang, kênh chat không có luồng trả lời, tìm kiếm hay đính kèm. |
| Trung tâm Bình chọn | 5 | Lặp thông tin giữa bảng xếp hạng và thẻ đội, thứ tự thẻ khác thứ tự bảng xếp hạng, hiện số phiếu khi đang bầu. |
| Khảo sát | 6 | Bố cục 2 cột hợp lý. Thang 1–5 không có nhãn ý nghĩa. Ban Tổ Chức vào lại thấy tab "Điền khảo sát" thay vì kết quả. |
| Hỏi đáp FAQ | 6 | Gọn. Nút Sửa/Xóa trên từng câu làm rối khi đọc. Không có "Câu trả lời có giúp ích không", không có lối sang kênh hỏi Huấn luyện viên. |
| Tìm nhanh ⌘K | 5 | Xếp hạng kết quả kém (gõ "H209" ra khảo sát đầu tiên), không nhóm theo loại, không có mục gần đây. |
| Hộp thông báo (chuông) | 6 | Có "Việc sắp tới" là điểm hay. Thông báo đã xác nhận vẫn chiếm chỗ như chưa đọc. |
| Điều hành Ngày thi (Huấn luyện viên trưởng phòng) | 4 | Chỉ có một đồng hồ và 3 nút radio. Không có hàng đợi đội trình bày, không có danh sách đội hòa điểm, tiêu đề hứa "Nhắc chấm" nhưng không có. |
| Màn hình Máy chiếu | 6 | Tối, sạch, đúng ngữ cảnh. Rò ghi chú nội bộ, nút điều khiển vẫn hiện khi chiếu. |
| Bàn chấm Giảng viên | 5 | Điểm điền sẵn gây neo, không có ô ghi nhận xét, không mô tả mức điểm cho từng tiêu chí, không có nút "Đội tiếp theo". |
| Đăng ký đội (Nhóm trưởng) | 5 | Form rõ ràng. Mật khẩu hiện rõ, khuyến khích chia sẻ qua chat, form vẫn cho sửa sau khi đã cấp tài khoản mà không cảnh báo. |
| Cập nhật Mốc (Nhóm trưởng) | 6 | Khóa trường rõ ràng. Mọi thẻ Mốc đều viền xanh như "đã xong", ô URL là textarea, không có tự lưu nháp, không so sánh phiên bản. |
| Phiếu 100 điểm (Nhóm trưởng) | 4 | Nút +/− 28px, chia sẵn đều 25, hai đội cùng ghi "Đội #1", không có mô tả sản phẩm để quyết định. |
| Tiến trình (Thành viên) | 6 | Dễ hiểu. Không tô đậm chip đội mình trong cụm, trạng thái Mốc chỉ ghi "Phiên bản 1", thiếu nút liên hệ Huấn luyện viên. |
| Mobile chung | 5 | Không tràn ngang là tốt, nhưng chỉ là bản desktop xếp dọc: trang Chất lượng dài 5.000px, tab phân đoạn xuống 2 dòng, không có thanh điều hướng dưới. |

**Trung bình: 5,3 / 10.** Về độ sạch giao diện thì đã ở mức 7–8. Điểm thấp nằm ở **luồng làm việc, mật độ thông tin và độ an toàn khi ra quyết định**.

## 5. Lộ trình ưu tiên đề xuất

### Đợt 1 — Sửa ngay trước khi dùng thật (1–2 ngày)
1. Bỏ ghi chú nội bộ khỏi Màn hình Máy chiếu; ẩn nút điều khiển khi bật toàn màn hình.
2. Che mật khẩu tạm (dạng `••••` kèm nút Hiện/Sao chép), bỏ nút "Sao chép gửi nhóm chat", bắt buộc đổi mật khẩu ở lần đăng nhập đầu.
3. Bỏ điểm điền sẵn ở Bàn chấm và phiếu chia sẵn 25/25/25/25; bắt buộc người chấm tự nhập.
4. Ẩn số phiếu Đội được yêu thích trong lúc đang bầu (chỉ hiện sau giờ chốt, hoặc chỉ Ban Tổ Chức thấy).
5. Xóa toàn bộ chữ kỹ thuật (SQLite, API, máy chủ) khỏi giao diện người dùng.
6. Hộp xác nhận cho các thao tác "Khóa tài khoản", "Xóa FAQ", "Bỏ tính điểm phiếu".
7. Toast tự tắt sau 4 giây và tắt ngay khi chuyển trang.

### Đợt 2 — Biến nó thành công cụ vận hành (3–5 ngày)
1. Thanh **Trục thời gian sự kiện** cố định trên topbar: chặng hiện tại, đếm ngược tới hạn kế tiếp, ngày tháng thật.
2. Trang Tổng quan làm lại thành **"Hộp việc cần xử lý"** + **ma trận 7 phòng × 4 Mốc**.
3. Trang Giám sát 4 Mốc có chế độ **ma trận 169 đội × 4 Mốc** với lọc "chưa nộp / nộp muộn / thiếu điều kiện".
4. Bảng Tài khoản và Đội: phân trang ảo, bộ lọc dạng chip, thao tác hàng loạt, nhập/xuất CSV, dòng gọn 40px.
5. Điều hành Ngày thi: hàng đợi đội trình bày, đồng hồ cho từng đội, danh sách đội hòa điểm thật.

### Đợt 3 — Hoàn thiện trải nghiệm (1–2 tuần)
1. Bộ thiết kế (design tokens, component chuẩn), giảm 50% huy hiệu.
2. Mobile riêng cho Học viên: thanh điều hướng dưới, thẻ "Việc của bạn hôm nay".
3. Cập nhật trực tiếp (SSE) cho bảng xác nhận đọc, bảng bình chọn, tiến độ nộp Mốc.
4. Hướng dẫn lần đầu theo vai trò, trợ giúp theo ngữ cảnh.

## 6. Danh mục file chi tiết

| File | Nội dung | Số ý |
|---|---|---|
| [01-HE-THONG-CHUNG.md](./01-HE-THONG-CHUNG.md) | Điều hướng, bộ thiết kế, chữ, màu, ngôn từ, phản hồi, trợ năng, hiệu năng | 95 (3 P0) |
| [02-BAN-TO-CHUC.md](./02-BAN-TO-CHUC.md) | Đăng nhập, Tổng quan, Tài khoản, Phòng, Đội, Giám sát Mốc, Kiểm toán, Chất lượng, Checklist | 137 (5 P0) |
| [03-GIAO-TIEP-BINH-CHON-KHAO-SAT.md](./03-GIAO-TIEP-BINH-CHON-KHAO-SAT.md) | Kênh liên lạc, Bình chọn, Khảo sát, FAQ, Tìm nhanh, Chuông thông báo | 105 (1 P0) |
| [04-HUAN-LUYEN-VIEN-GIANG-VIEN.md](./04-HUAN-LUYEN-VIEN-GIANG-VIEN.md) | Sơ đồ chỗ ngồi, Duyệt Mốc, Điều hành Ngày thi, Máy chiếu, Bàn chấm | 60 (4 P0) |
| [05-NHOM-TRUONG-THANH-VIEN.md](./05-NHOM-TRUONG-THANH-VIEN.md) | Đăng ký đội, Cập nhật Mốc, Slide/Video, Phiếu 100 điểm, Tiến trình Thành viên | 64 (3 P0) |
| [06-MOBILE-VA-TRO-NANG.md](./06-MOBILE-VA-TRO-NANG.md) | Mobile 390px, máy tính bảng, bàn phím, đọc màn hình | 55 |
| [07-TINH-NANG-MOI-VA-LUONG.md](./07-TINH-NANG-MOI-VA-LUONG.md) | Luồng làm việc mới, tính năng còn thiếu, đo lường | 59 |
| **Tổng** | | **575 ý (16 P0)** |

Mỗi ý ghi theo dạng: `[Mức] Mã · Vấn đề → Đề xuất`.
- **P0**: Sai, rủi ro bảo mật hoặc gây quyết định sai. Sửa trước khi dùng thật.
- **P1**: Cản trở công việc chính, người dùng sẽ phàn nàn.
- **P2**: Khó chịu, chậm, thiếu chuyên nghiệp.
- **P3**: Đánh bóng, làm đẹp thêm.
