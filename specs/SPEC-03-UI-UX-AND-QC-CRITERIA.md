# SPEC-03 · Tiêu chuẩn Giao diện (Anti-AI-Slop) & Tiêu chí Kiểm duyệt QC Khắt khe

## 1. Hợp đồng Thiết kế Anti-AI-Slop (10/10 Bắt buộc Đạt)
1. **Bảng màu:** Chủ đạo Xanh cổ vịt đậm (`#0F766E`, tương phản ≥ 5.5:1 trên nền trắng) + nền ngà ấm (`#FAFAF9`) + bề mặt trắng tinh (`#FFFFFF`) + màu ngữ nghĩa độc quyền (Hổ phách `#B45309`, Đỏ thẫm `#B91C1C`, Xanh lá `#15803D`). **Cấm tuyệt đối** tím / indigo / violet.
2. **Kiểu chữ:** `Bricolage Grotesque` (tiêu đề) + `Be Vietnam Pro` (nội dung) + `JetBrains Mono` (chỉ dùng cho mã học viên, đồng hồ, đường dẫn) + `tabular-nums` cho mọi bảng số.
3. **An toàn DOM:** **0 `innerHTML`**, **0 `dangerouslySetInnerHTML`** — dựng toàn bộ DOM bằng helper an toàn (`createElement` + `textContent`).
4. **Biểu tượng:** **0 emoji** trong giao diện — 100% SVG nét sắc nội tuyến (`stroke-width: 1.75`).
5. **Chuyển động tiết chế:** **0 `hover:scale-*`**, **0 `transition: all`**, **0 chữ gradient**, **0 chấm nhấp nháy `animate-pulse`** (chuông thông báo dùng huy hiệu số tĩnh).
6. **Truy cập (Accessibility):** `<dialog>` native cho mọi hộp thoại, thẻ ngữ nghĩa `<aside>`, `<header>`, `<nav>`, `<main>`, `lang="vi"`, `:focus-visible`, `@media (prefers-reduced-motion: reduce)`.
7. **Ngôn từ tiếng Việt rõ ràng:** Không viết tắt khó hiểu (`Mã học viên` thay cho `MSSV`, `Nhóm trưởng` thay cho `ĐT`, `Thành viên đội` thay cho `TV`, `Huấn luyện viên trưởng phòng` thay cho `Key Coach`, `Giảng viên chấm thi` thay cho `GV`, `Mốc 1–4` thay cho `CP1–4`, `4 điều kiện bắt buộc để xét giải` thay cho `4 ĐK cứng`).

---

## 2. Danh mục Kiểm duyệt QC Khắt khe Từng Trang (Strict Page-by-Page QC Rubric)

Agent QC khi kiểm định hệ thống chạy thật sẽ chấm điểm khắt khe trên **6 tiêu chí cho MỖI TRANG**:
1. **Kết nối dữ liệu thật & Lưu bền vững (Real Persistence):** Thao tác tạo/sửa/tick/bình chọn/xác nhận đọc → bấm tải lại trang (F5) → dữ liệu vẫn giữ nguyên từ SQLite, không có lỗi `4xx/5xx` ngoài dự kiến hay lỗi JS Console.
2. **Đúng phân quyền & Ranh giới Vai trò (RBAC):** Đăng nhập/Xem thử qua đủ 6 vai trò (`admin`, `room-lead`, `zone-coach`, `judge`, `leader`, `member`), xác minh không lộ kênh nội bộ hay nút sửa trái quyền.
3. **Đầy đủ luồng & Trạng thái biên (Edge Cases):** Kiểm tra trường hợp lỗi (mật khẩu sai, trùng Mã học viên, bầu cho đội nhà, tổng Quỹ 100 điểm ≠ 100, tìm kiếm không ra kết quả, gửi khảo sát lần 2).
4. **Bố cục trực quan & Responsive:** Kiểm tra desktop (`1440px`) và di động (`500px`), không tràn ngang (`scrollWidth <= clientWidth`), không đè chữ, không cắt nhãn biểu đồ, khoảng cách đều.
5. **Chuẩn tiếng Việt & Khả năng dễ dùng (UX Clarity):** Soát từng tiêu đề, nhãn nút, thông báo lỗi xem có chữ tắt khó hiểu, thuật ngữ Anh hóa thừa hoặc nút mồ côi không hoạt động hay không.
6. **Chuẩn Anti-AI-Slop (10/10):** Chạy kiểm toán tự động mã nguồn trên toàn bộ `public/`.

Mọi lỗi phát hiện phải phân loại mức độ (**P0 Nghiêm trọng · P1 Quan trọng · P2 Tinh chỉnh UX**), nêu rõ trang/API tái hiện, và **bắt buộc sửa dứt điểm + kiểm định lại** trước khi nghiệm thu!
