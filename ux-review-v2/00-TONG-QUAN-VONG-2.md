# Vòng 2 · Đánh giá UX/UI sau khi đã sửa 575 mục của vòng 1

> Phạm vi: 25 ảnh chụp Chrome thật trong `qc-v5-shots/` (Desktop 1440×1080, Mobile 390×844) + đọc mã `public/app.js`, `public/styles.css`, `src/routes/*` + một lần chạy thử trực tiếp (`scratch/cdp-r2-probe.mjs`).
> Nhãn nguồn của từng mục: **[Đo]** = đã đo/chạy thử trên trình duyệt thật · **[Ảnh]** = thấy trên ảnh chụp · **[Mã]** = suy ra từ đọc mã, chưa chạy thử.
> Mức ưu tiên: **P0** sai dữ liệu / hỏng luồng / không dùng được · **P1** gây nhầm hoặc chậm rõ rệt · **P2** làm mượt · **P3** tinh chỉnh.

## 1. Kết luận một câu

Vòng 1 đã sửa xong các lỗi **an toàn và thiên lệch** (lộ mật khẩu, bình chọn lộ số, phiếu điền sẵn). Vòng 2 cho thấy vấn đề đã chuyển sang **ba chỗ khác**: (a) trình thiết kế lưới phòng mới thêm có **lỗi toàn vẹn dữ liệu** (đánh số cụm theo thứ tự đọc nên chèn một ô là đẩy lệch toàn bộ đội), (b) **luồng kích hoạt tài khoản thành viên chưa thực sự tồn tại** (nút "Chép liên kết kích hoạt" chỉ điền sẵn ô đăng nhập), (c) **khung chung chiếm quá nhiều chỗ trên điện thoại** (tới 53% màn hình trước khi thấy tiêu đề trang).

## 2. Các phát hiện đã kiểm chứng bằng chạy thử (không phải phỏng đoán)

| # | Phát hiện | Kết quả đo | Mức |
|---|---|---|---|
| V1 | Gõ vào ô "Tìm đội trong sơ đồ phòng" | Sau mỗi ký tự toàn bộ trang dựng lại, ô nhập **mất focus** (`activeElement = BODY`). Không gõ liền được quá 1 ký tự | P0 |
| V2 | Khung đầu trang trên điện thoại (học viên) | Thanh đỉnh 52 + thanh chặng 115 + thông báo bắt buộc ~260 → **tiêu đề trang bắt đầu ở y = 451 / 844 (53%)**; thanh đáy 65px nữa | P0 |
| V3 | Kích thước vùng bấm ô chọn lưới | Ô chọn lưới **14×14 px**; chip lọc cao **30 px**; nút phân đoạn cao **31 px** (chuẩn chạm tối thiểu 24px theo WCAG 2.5.8, khuyến nghị 44px) | P1 |
| V4 | Giữ vị trí cuộn khi bấm `+5` ở phiếu 100 điểm trên điện thoại | Vị trí cuộn **giữ nguyên** (460 → 460). Lo ngại ban đầu là sai, không cần sửa | — |

## 3. Bảy vấn đề gốc của vòng 2

| # | Vấn đề gốc | Biểu hiện |
|---|---|---|
| G1 | **Số cụm được suy ra từ vị trí ô, không phải định danh cố định** | Vẽ thêm một ô cụm phía trên → "Cụm 3" cũ thành "Cụm 4"; đội đang lưu `zone_name = "Cụm 3"` bị chuyển sang ô vật lý khác mà không báo gì (xem `03-PHONG-VA-LUOI.md`) |
| G2 | **Chức năng "có nút" nhưng chưa có luồng thật phía sau** | Liên kết kích hoạt, nút "Nhắc đội chưa xong (165)" gửi hàng loạt không xem trước, "Xem thử" không rõ phạm vi |
| G3 | **Khung chung quá nặng** | Thanh chặng lặp "Chặng 4" hai lần, thông báo bắt buộc to ở mọi trang, đường dẫn breadcrumb lặp tiêu đề |
| G4 | **Mỗi dòng là một cụm nút** | Tài khoản: 2 nút × 15 dòng; Liên lạc: 4 nút × mỗi luồng; Mốc nộp bài: "Duyệt" × 169 |
| G5 | **Dữ liệu mẫu tạo ra mâu thuẫn trông như lỗi sản phẩm** | Đội 4/4 điều kiện nhưng Mốc 1 "Chờ nộp"; hoạt động gần đây toàn "Khởi tạo Mốc…" |
| G6 | **Dựng lại toàn trang cho mọi thao tác** (`renderApp()`) | Mất focus ô nhập, nhấp nháy, tốn pin điện thoại |
| G7 | **Hai kiểu "chip" dùng cho hai việc khác nhau** | Chip lọc và chip chuyển tab trông giống hệt (`aria-pressed`), người dùng không biết bấm sẽ lọc hay chuyển trang |

## 4. Lộ trình đề xuất (theo thứ tự làm)

1. **Đợt A – Toàn vẹn dữ liệu & luồng (làm ngay, ~1 ngày):** `R2-LUOI-01..06`, `R2-KH-01..04`, `R2-HT-01` (mất focus), `R2-MB-01..03` (khung điện thoại).
2. **Đợt B – Giảm nhiễu thao tác (~1–2 ngày):** dòng chỉ còn một hành động chính + menu "⋯", thanh chọn hàng loạt, xem trước khi gửi hàng loạt.
3. **Đợt C – Hoàn thiện trình thiết kế lưới:** gán tên cụm/HLV trực tiếp trên ô, chọn vùng chữ nhật, hoàn tác/làm lại, phòng tròn thật bằng SVG.
4. **Đợt D – Trợ năng & bàn phím:** thay `role=button` lồng nhau, kéo-thả có đường thay thế, `role=tab` đúng chỗ.

## 5. Danh mục tệp (đã đếm chính xác từng mục)

| Tệp | Nội dung | Tổng | P0 | P1 | P2 | P3 |
|---|---|---:|---:|---:|---:|---:|
| [01-KHUNG-CHUNG-VA-HIEU-NANG.md](01-KHUNG-CHUNG-VA-HIEU-NANG.md) | Thanh bên, thanh chặng, thông báo, điện thoại, trợ năng, hiệu năng | 51 | 3 | 18 | 20 | 10 |
| [02-BAN-TO-CHUC.md](02-BAN-TO-CHUC.md) | Tổng quan, Tài khoản, Đội thi, Mốc nộp bài, Kiểm toán, Chất lượng, Bình chọn, `⌘K`, Xem thử | 76 | 6 | 25 | 37 | 8 |
| [03-PHONG-VA-LUOI.md](03-PHONG-VA-LUOI.md) | Sơ đồ 7 phòng và trình thiết kế lưới 15×15 kiểu bảng Word | 44 | 8 | 16 | 15 | 5 |
| [04-LIEN-LAC-KHAO-SAT-FAQ.md](04-LIEN-LAC-KHAO-SAT-FAQ.md) | Liên lạc, Thông báo bắt buộc, Khảo sát, FAQ, Việc cần làm | 41 | 1 | 16 | 17 | 7 |
| [05-HLV-GIANG-VIEN-SAN-KHAU.md](05-HLV-GIANG-VIEN-SAN-KHAU.md) | Điều hành thi (Warroom), Bàn chấm 100 điểm, Màn chiếu 16:9, Duyệt 4 Mốc | 39 | 4 | 17 | 14 | 4 |
| [06-DOI-THI-VA-KICH-HOAT.md](06-DOI-THI-VA-KICH-HOAT.md) | Cổng đăng nhập, Đăng ký & kích hoạt tài khoản, Nộp 4 Mốc, Thành viên, Quỹ 100 điểm | 38 | 5 | 7 | 22 | 4 |
| **Tổng cộng** | | **289** | **27** | **99** | **125** | **38** |

## 6. Tóm tắt các P0 nổi bật phát hiện thêm khi đọc mã & ảnh thật

- **Toàn vẹn lưới phòng 15×15:** `R2-LUOI-01` (đánh lại `zoneIdx` làm trượt đội sang ô khác), `R2-LUOI-02` (xóa cụm đang có đội không cảnh báo), `R2-LUOI-03` (thu nhỏ lưới mất ô không Undo), `R2-LUOI-07` (thả chuột ngoài bảng 15×15 bị kẹt kéo), `R2-LUOI-13` (kéo vẽ gọi `renderApp()` 225 nút mỗi ô), `R2-LUOI-18` (đổi phòng mất bản nháp lưới chưa lưu), `R2-LUOI-25` (ô tìm đội mất focus sau 1 ký tự).
- **Ban Tổ Chức:** `R2-TK-01` (mật khẩu cấp 1 lần biến mất sau 4 giây trong toast), `R2-MN-01` (`Nhắc đội chưa xong (165)` bắn thẳng không confirm), `R2-MN-03` (ma trận cắt cứng 60/169 đội không phân trang), `R2-KT-01` (`FINALS_TEAM_PAIR` thiếu 4 phòng và thiếu đội hạng 3), `R2-CL-01` (nhãn `Chuẩn 4,2` bị cắt và đè lên thanh 4,7/5), `R2-BC-08` (`monitorRooms` gõ nhầm `B102/H202/D306` thay vì `H210/D303/D304`!).
- **Khảo sát & Điều hành:** `R2-KS-01` (tab thống kê chỉ vẽ cứng 1 câu của `S1`), `R2-DH-01/02` (phím Space không đồng bộ server + đồng hồ không lưu `started_at` nên F5 sai giờ), `R2-BG-02/08` (Bàn chấm chưa lưu nháp `localStorage` + `LIMIT 3` mất 4 đội ở phòng H209).
- **Đội thi & Kích hoạt:** `R2-KH-01/02` (chưa có token kích hoạt đặt mật khẩu lần đầu & chưa ép đổi mật khẩu tạm), `R2-NT-04` (`checkStudentId` làm mất focus khi bấm Tab), `R2-TV-01` (drawer xem Mốc của Thành viên in tên biến tiếng Anh `repoUrl`, `backupVideoUrl`), `R2-PV-01` (phiếu 100 điểm chưa lưu nháp `localStorage`).
