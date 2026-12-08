# 02 · Nhóm màn hình Ban Tổ Chức (Điều phối tổng)

Nguồn: **[Đo]** đã chạy thử · **[Ảnh]** thấy trên ảnh chụp thật (`qc-v5-shots/`) · **[Mã]** đọc mã. Mức: **P0 → P3**.

## A. Tổng quan sự kiện (`02-admin-overview.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-TQ-01 | Bảng `Tiến độ 7 phòng × 4 Mốc nộp bài`: bấm vào 1 dòng phòng nhảy sang `Sơ đồ phòng` (`admin-rooms`) thay vì `Ma trận Mốc nộp bài` đã lọc theo phòng đó | Bấm tên phòng → `Sơ đồ phòng`; bấm ô `Mốc 1–3` / `Mốc 4` → `Mốc nộp bài` đã lọc đúng phòng; bấm ô `Vòng 2` → `Kiểm toán Vòng 2` đúng phòng | P1 | Mã |
| R2-TQ-02 | Cột `Mốc 1–3` thực chất chỉ lấy số liệu của `M3` (`rm.mCounts.M3`), che giấu đội thiếu M1 hoặc M2 (như `Codebusters`, `Spiritup`) | Hiển thị 3 số tách hoặc đếm số đội đã nộp **đủ cả 3 mốc** (`min(M1,M2,M3)`) + tooltip chi tiết từng mốc | P1 | Mã |
| R2-TQ-03 | Khối `Hoạt động gần đây` hiện toàn log máy móc `"Hihihuhu cập nhật Mốc 4: Khởi tạo Mốc 4 cho Hihihuhu · Khởi tạo tự động"` — vô giá trị lúc vận hành | Lọc bỏ bản ghi `Khởi tạo tự động` ở API `/api/overview`; chỉ hiển thị hành động người thật (nộp bài, gỡ xung đột, chốt phòng, báo sự cố, nhắc đọc) | P1 | Ảnh |
| R2-TQ-04 | 6 thẻ chặng trên cùng (`Chặng 1` → `Chặng 6`) đều bấm được nhưng không có phản hồi hover/cursor rõ và `Chặng 4 · Đang diễn ra` không có nút **Chuyển sang Chặng 5** | Cho Điều phối tổng nút "Chuyển chặng tiếp theo" (có xác nhận modal) cập nhật `event_config`, đồng bộ thanh chặng cho cả 676 người dùng | P1 | Ảnh |
| R2-TQ-05 | 4 thẻ KPI (`Điểm chất lượng 4,3/5,0`, `Xác nhận đọc 4/7`, `Tài khoản kích hoạt 12/15`, `Câu hỏi chờ 1`): đặt **Điểm chất lượng sau thi** làm thẻ lớn nhất trong khi sự kiện đang ở **Chặng 4 (giữa giờ thi)** | Đổi KPI theo chặng hiện tại: Chặng 1–2 ưu tiên Đăng ký/Kích hoạt; Chặng 3–4 ưu tiên **Điểm danh & Nộp Mốc 4**; Chặng 5 ưu tiên Phiếu Vòng 1–2; Chặng 6 mới ưu tiên Chất lượng | P1 | Ảnh |
| R2-TQ-06 | Thẻ KPI `Xác nhận đọc mới nhất 4/7` không ghi tên thông báo nào đang đo | Ghi tiêu đề rút gọn của thông báo mới nhất (hoặc tỷ lệ trung bình mọi thông báo đang mở) | P2 | Ảnh |
| R2-TQ-07 | Khối `Cần xử lý ngay (5)` hiện cố định cả 5 dòng; nếu có 15 việc gấp sẽ đẩy bảng 7 phòng xuống mất hút khỏi màn hình đầu | Mặc định hiện top 5 ưu tiên cao nhất + nút "Xem thêm N việc"; cho phép bấm "Tạm ẩn 30 phút" với cảnh báo mức thấp | P2 | Ảnh |
| R2-TQ-08 | Dòng `Phòng D305, H209 chưa chốt khóa kết quả Vòng 2` liệt kê thiếu 4 phòng khác (`H210, H201, D303, D304`) | Quét đủ 7 phòng trong `finals_room_locks` và chỉ cảnh báo khi đã sang Chặng 5–6 | P2 | Ảnh |
| R2-TQ-09 | Nút `Phát thông báo` ở góc phải trên chuyển trang sang `Liên lạc` hay mở thẳng modal soạn? Người dùng dễ bất ngờ khi bị đổi trang | Mở thẳng `openBroadcastModal()` ngay trên Tổng quan để không mất ngữ cảnh theo dõi 7 phòng | P2 | Mã |
| R2-TQ-10 | Dữ liệu không tự cập nhật (phải F5 bằng tay) dù tên là bảng điều hành trực tiếp | Thêm auto-refresh 60 giây (tạm dừng khi tab ẩn `document.hidden`) + thanh chỉ báo `Đang đồng bộ...` | P2 | Mã |
| R2-TQ-11 | Thiếu thanh tìm/nhảy nhanh 1 phòng cụ thể ngay trên đầu bảng 7 phòng và thiếu dòng **Tổng cộng (169 đội · 137 điểm danh)** ở chân bảng | Thêm `<tfoot>` tổng cộng 7 phòng để BTC nắm tổng tỷ lệ điểm danh & nộp Mốc 4 trong 1 giây | P2 | Ảnh |
| R2-TQ-12 | Chiều rộng 4 nút phụ trong 4 thẻ KPI (`Xem chi tiết`, `Nhắc ngay`, `Kiểm tra`, `Mở kênh hỗ trợ`) không thẳng hàng đáy vì dòng mô tả khác độ dài | Cho `.kpi-card` dùng `justify-content: space-between` và `.kpi-foot` nằm ngang 1 dòng cố định | P3 | Ảnh |

## B. Quản lý Tài khoản (`03-admin-accounts.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-TK-01 | Tạo tài khoản mới xong (`POST /api/accounts`), **mật khẩu cấp 1 lần hiện trong Toast và tự biến mất sau 4 giây**, không có nút sao chép! | Hiện modal "Tài khoản đã tạo" giữ nguyên trên màn hình với nút **Sao chép thông tin đăng nhập** + nút **Chép liên kết kích hoạt** | P0 | Mã |
| R2-TK-02 | Ô `Phòng phụ trách` trong modal Cấp tài khoản là `<input>` gõ tay tự do → dễ gõ sai `"H 209"`, `"h209"` làm hỏng phân quyền theo phòng | Đổi thành `<select>` gồm `Toàn sự kiện` + 7 mã phòng chuẩn từ DB | P1 | Mã |
| R2-TK-03 | Modal Cấp tài khoản chỉ cho chọn 4 vai trò nhân sự (`admin`, `room-lead`, `zone-coach`, `judge`), không thể cấp lẻ tài khoản `leader` / `member` khi thí sinh bị sự cố | Thêm tùy chọn `Nhóm trưởng` / `Thành viên đội` kèm ô chọn đội thi | P1 | Mã |
| R2-TK-04 | Trên bảng chỉ có 15 tài khoản demo, nhưng sự kiện có 169 đội × 4 = 676 học viên → thiếu **Nhập hàng loạt từ CSV** và **Xuất danh sách chưa kích hoạt** | Thêm nút `Nhập CSV nhân sự/học viên` (có xem trước & kiểm tra trùng) + `Xuất CSV chưa kích hoạt` | P1 | Ảnh |
| R2-TK-05 | Mỗi dòng lặp **2 nút to (`Xem thử` + `Chi tiết`)** × 15 dòng = 30 nút trên 1 màn hình; dòng Admin thiếu checkbox nên cột tên hơi lệch mắt | Bấm cả dòng để mở Ngăn kéo Chi tiết; cột Thao tác chỉ giữ 1 nút `Xem thử` nhỏ (hoặc menu `⋯`: Xem thử / Hiện mật khẩu / Đặt lại / Khóa) | P1 | Ảnh |
| R2-TK-06 | Không có checkbox **Chọn tất cả** ở tiêu đề bảng hoặc tiêu đề từng nhóm (`Ban Điều phối`, `Giảng viên`, `Đội thi`) | Thêm checkbox `select-all` theo trang / theo nhóm để khóa hoặc gửi nhắc hàng loạt nhanh | P2 | Ảnh |
| R2-TK-07 | Huy hiệu vai trò trong bảng viết tắt `HLV trưởng phòng`, `HLV hỗ trợ cụm`, nhưng breadcrumb/mô tả viết đầy đủ `Huấn luyện viên…` — thiếu nhất quán | Thống nhất thuật ngữ toàn hệ thống (dùng đầy đủ `Huấn luyện viên trưởng`, `Huấn luyện viên cụm` hoặc quy chuẩn rõ trong glossary) | P2 | Ảnh |
| R2-TK-08 | Thiếu bộ lọc **Đã bị khóa (`active = 0`)** trên hàng chip lọc đầu trang | Thêm chip `Đã khóa (N)` (chỉ hiện hoặc tô nhạt khi `N = 0`) | P2 | Ảnh |
| R2-TK-09 | Trong Ngăn kéo Chi tiết tài khoản chưa hiện **lịch sử kiểm toán mật khẩu / xem thử** (ai đã mở xem mật khẩu lúc mấy giờ) | Thêm mục `<details>Nhật ký bảo mật (N)</details>` lấy từ `impersonation_audit_logs` | P2 | Mã |
| R2-TK-10 | Dòng `Chưa kích hoạt` chỉ là nhãn cam tĩnh, không có nút **Gửi nhắc kích hoạt** | Thêm thao tác hàng loạt `Chép danh sách chưa kích hoạt` / `Gửi nhắc kích hoạt` trên bulk bar | P2 | Ảnh |
| R2-TK-11 | Thiếu cảnh báo khi Admin sửa vai trò (`roleKey`) của người đang phụ trách phòng/cụm | Hiện cảnh báo nhẹ trong drawer: "Đang là Trưởng phòng H209 — nhớ cập nhật lại phân công phòng" | P3 | Mã |

## C. Quản lý Đội thi (`05-admin-teams.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-DT-01 | Bảng giới hạn 36 dòng đầu (`slice(0, 36)`): khi sắp xếp `Ưu tiên xung đột` + gom nhóm `Phòng thi`, `Phòng C401 (3 / 49 đang hiện)` chỉ hiện 3 đội xung đột rồi nhảy sang `Phòng H209 (33)` — **không có nút mở 46 đội C401 ngay dưới nhóm đó** | Cho mỗi tiêu đề nhóm có nút thu gọn/mở rộng + nút `Hiện thêm 46 đội của Phòng C401` (hoặc phân trang rõ ràng kèm `Đang hiện 36 / 169 đội`) | P1 | Ảnh |
| R2-DT-02 | 4 chấm tròn `Mốc 1–4` (`● ● ● ●`) quá bé (8px), **không có nhãn cột M1 M2 M3 M4**, không có chú thích màu sắc đầu bảng, và `Huy Đặng` hiện `xám - cam - xanh - xanh` trông rất khó hiểu | Thêm chú thích mini ngay trên thanh công cụ (`Xanh: đã nộp · Cam: đã khóa · Xám: chờ nộp`), tăng cỡ chấm hoặc đổi sang 4 viên vuông nhỏ có chữ `1 2 3 4` + tooltip từng mốc | P1 | Ảnh |
| R2-DT-03 | Tên đội dài + `H209 · Cụm 3 · Chưa điểm danh` xuống dòng tách chữ `danh` đứng lẻ 1 mình (`4people`, `Canbua`) | Chuyển trạng thái điểm danh thành chấm nhỏ hoặc huy hiệu gọn `Vắng` đặt cạnh tên đội, tránh ngắt dòng vỡ chữ | P2 | Ảnh |
| R2-DT-04 | Cột `Nhóm trưởng` có dòng hiện đủ `Tên + Mã` (`Nguyễn Hoàng Việt / 2A202603487`), có dòng chỉ hiện `Mã` (`2A202603525`) — trông như thiếu dữ liệu lỗi | Seed hoặc gắn nhãn phụ `Chưa cập nhật họ tên` (màu nhạt) + thêm chip lọc `Thiếu họ tên` cho BTC rà soát | P2 | Ảnh |
| R2-DT-05 | Thiếu chip lọc theo **Phòng thi** (`H209..D305`), **Khối lớp** (`L3A` / `L3B`), và **Đang gọi Huấn luyện viên** | Thêm 1 `<select>` lọc phòng + chip `Đang gọi hỗ trợ (N)` khi `N > 0` | P2 | Ảnh |
| R2-DT-06 | Thiếu nút **Thêm đội mới thủ công** (trường hợp ghép đội phát sinh sáng ngày thi) và **Chuyển đội/Ghép 4 học viên lẻ** | Thêm nút `+ Thêm đội` cạnh `Xuất CSV` mở modal tạo đội chuẩn 4 thành viên | P2 | Ảnh |
| R2-DT-07 | Cột `Cảnh báo` chiếm tới ~30% chiều ngang bảng nhưng 166/169 dòng chỉ là một dấu `—` trống trải | Khi lọc `Tất cả`, thu hẹp cột Cảnh báo hoặc gộp cảnh báo vào dòng phụ dưới tên đội; mở rộng đầy đủ khi ở tab `Cần xử lý (3)` | P2 | Ảnh |
| R2-DT-08 | Trong thanh bulk bar `Chuyển phòng hàng loạt`, chỉ chọn được **phòng đích** mà không chọn được **cụm đích** (mặc định dồn hết vào `Cụm 1` làm quá tải Cụm 1!) | Thêm `<select>` chọn cụm đích (hoặc tùy chọn `Tự chia đều vào các cụm ít đội nhất`) | P1 | Mã |
| R2-DT-09 | Nút `Xử lý` (xanh đậm) cho 3 đội xung đột hiện cùng 1 drawer với nút `Chi tiết`, không đưa thẳng con trỏ vào ô nhập ghi chú giải quyết xung đột | Khi bấm `Xử lý`, mở drawer với khối **Gỡ xung đột** nổi bật trên cùng (gợi ý hành động cụ thể: sửa mã, đổi nhóm trưởng, bỏ trùng) | P2 | Mã |
| R2-DT-10 | `Xuất CSV` tải toàn bộ 169 đội mà không tôn trọng bộ lọc hiện tại (ví dụ đang lọc `Chưa điểm danh (32)`) | Cho tùy chọn `Xuất theo bộ lọc (32)` hoặc `Xuất toàn bộ (169)` | P2 | Mã |
| R2-DT-11 | Thiếu cột hoặc đường dẫn mở nhanh **GitHub / Slide / Video** của đội ngay trong bảng hoặc 1 click trong drawer | Thêm 3 biểu tượng liên kết nhỏ trong drawer Chi tiết đội (kèm cảnh báo nếu trống) | P3 | Mã |

## D. Mốc nộp bài — Ma trận & Duyệt chi tiết (`06-admin-checkpoints.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-MN-01 | Nút **`Nhắc đội chưa xong (165)`** gửi tin nhắn nhắc hàng loạt **NGAY LẬP TỨC, không có hộp thoại xác nhận, không xem trước nội dung và không chống bấm đúp!** | Bắt buộc mở `openConfirmDialog` hiển thị: phạm vi phòng, số đội nhận, nội dung tin mẫu (cho sửa được), và cooldown 5 phút sau khi gửi | P0 | Mã |
| R2-MN-02 | Mâu thuẫn dữ liệu mẫu lộ rõ ngay đầu bảng: `Codebusters` & `Spiritup` có **`Mốc 1: Chờ nộp` nhưng `Mốc 4: Đã nộp` và `Điều kiện: 4/4`!** | Sửa `seed.js` để đội đã đạt `4/4` điều kiện có `M1/M2/M3/M4` đầy đủ; đồng thời kiểm tra logic `ensureTeamMilestones` | P1 | Ảnh |
| R2-MN-03 | Ma trận **cắt cứng 60 dòng đầu (`mRows.slice(0, 60)`)** mà **KHÔNG có thông báo "Đang hiện 60 / 169 đội" hay nút Xem thêm / Phân trang!** — 109 đội biến mất hoàn toàn nếu không lọc phòng! | Thêm phân trang hoặc nút `Hiện thêm 60 đội (còn 109)` + dòng đếm rõ ràng ở chân bảng | P0 | Mã |
| R2-MN-04 | Thiếu **ô tìm kiếm theo tên đội / Mã học viên** trong chế độ `Ma trận nộp bài` | Thêm ô tìm nhanh ngay trên thanh `Lọc phòng` (lọc cục bộ không mất focus) | P1 | Ảnh |
| R2-MN-05 | Bấm vào `Đã nộp` ở cột **Mốc 2** hay **Mốc 4** chỉ có nút `Duyệt` chung ở cuối hàng, phải chuyển thêm 1 bước chọn lại đúng Mốc | Cho từng viên `Đã nộp` / `Đã khóa` / `Chờ nộp` bấm được để nhảy thẳng vào đúng Mốc đó của đội đó | P2 | Ảnh |
| R2-MN-06 | Header của `Mốc nộp bài`: `Ma trận nộp bài (169) | Duyệt chi tiết đội` và `Nhắc đội chưa xong (165)` bị rớt xuống dòng dưới tiêu đề dù màn hình rộng 1440px | Nới `.page-desc` hoặc cho `.header-actions` `flex-shrink: 0` để giữ thẳng hàng ngang với tiêu đề trên desktop | P2 | Ảnh |
| R2-MN-07 | Thiếu thanh **tỷ lệ hoàn thành tổng hợp theo từng mốc** (`M1: 98% · M2: 100% · M3: 100% · M4: 2,4%`) ngay trên đầu ma trận | Thêm 4 mini progress-bar ngang tương ứng 4 mốc; bấm vào mốc nào lọc đội **thiếu mốc đó** | P2 | Ảnh |
| R2-MN-08 | Trong danh sách lọc `Tất cả (169) | Chưa đủ Mốc 4 (165) | Đủ 4/4 điều kiện (4)` thiếu bộ lọc **Cần sửa (Coach trả lại)** và **Nộp trễ hạn** | Thêm chip `Cần sửa (N)` và `Nộp sau hạn (N)` | P2 | Ảnh |
| R2-MN-09 | Không có tính năng **duyệt 4 điều kiện nhanh ngay trên dòng** hoặc trong slide-over drawer (mỗi lần duyệt 1 đội phải đổi hẳn sang tab `Duyệt chi tiết`) | Cho nút `Duyệt` mở ngăn kéo bên phải (Slide/Video + 4 checkbox điều kiện + nút `Lưu & Đội tiếp`) giữ nguyên vị trí bảng phía sau | P1 | Mã |
| R2-MN-10 | Thiếu nút **Xuất bảng chấm tiến độ 4 mốc (CSV)** để tổng kết cuối ngày | Thêm endpoint `/api/exports/milestones.csv` có UTF-8 BOM | P3 | Mã |

## E. Kiểm toán Vòng 2 (`07-admin-finals.png` + ảnh mới cập nhật)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-KT-01 | `FINALS_TEAM_PAIR` ở Backend **chỉ hỗ trợ 3 phòng (`D305, H209, C401`) và chỉ 2 đội/phòng!** — thiếu 4 phòng (`H210, H201, D303, D304`) và thiếu đội hạng 3 (trong khi Bàn chấm chấm 3 đội và Màn chiếu trao 3 giải!) | Chuyển sang đọc động danh sách đội Chung kết theo phòng (hỗ trợ 2–8 đội/phòng) trên đủ cả 7 phòng | P0 | Mã |
| R2-KT-02 | Ở phòng `D305`, Giảng viên chấm thang **~25 điểm** (`20` và `23`), trong khi phiếu bị loại `LeDinhVuDo` chấm thang **100 điểm** (`95` và `90`) — chưa có công cụ **Chuẩn hóa thang điểm (Normalize 0→100)** hay cảnh báo độ lệch chuẩn (`z-score`) | Thêm nút/cột **Quy đổi thang 100** (khi phát hiện phiếu max ≤ 30) kèm so sánh `Điểm gốc` vs `Điểm sau chuẩn hóa` | P1 | Ảnh |
| R2-KT-03 | Đã tách thẻ tổng hợp từng đội (vừa sửa ở lượt trước), nhưng thanh `meter` đang chia cho `max(rankedTeams[0].total, 100)` → ở phòng D305 (20,6/100) **cả 2 thanh đều ngắn cũn (~20%) khó thấy chênh lệch 1,40 điểm** | Tự chọn mẫu số: dùng `100` khi điểm chuẩn thang 100, hoặc chú thích `Thang thực tế phòng: /30` / so sánh tương đối có nhãn rõ | P2 | Mã |
| R2-KT-04 | Bảng phiếu chấm không phân nhóm trực quan giữa **Nhóm Giảng viên (60%)** và **Nhóm Đội bạn (40%)** → khó kiểm tra nhanh số phiếu mỗi nhóm | Thêm 2 dòng phân nhóm (`Phiếu Giảng viên · trọng số 60%` và `Phiếu Đội Chung kết · trọng số 40%`) kèm dòng trung bình phụ mỗi nhóm | P1 | Ảnh |
| R2-KT-05 | Bỏ chọn checkbox loại phiếu xong, người dùng **chưa thấy kịch bản "Thử nếu loại phiếu này điểm đổi bao nhiêu" (What-if)** trước khi bấm xác nhận | Trong hộp thoại xác nhận loại phiếu, tính & hiện trước: `LE: 20,60 → 21,40 (+0,80) · Đội dẫn đầu: không đổi / ĐỔI SANG Vinyl!` | P1 | Mã |
| R2-KT-06 | Thiếu nhật ký **ai đã khóa/mở khóa và toàn bộ lịch sử thay đổi phiếu** (hiện chỉ giữ lý do chỉnh sửa cuối cùng `updated_by` trên mỗi dòng) | Lưu bảng `finals_audit_logs` riêng và thêm nút `Xem biên bản kiểm toán` (in được ra PDF/A4 ký tên) | P2 | Mã |
| R2-KT-07 | Nếu Admin loại **toàn bộ** phiếu Giảng viên (còn 0 phiếu 60%), hệ thống tính `judgeAvg = 0` và vẫn cho **Chốt & Khóa phòng**! | Chặn `POST /api/finals/audit/lock` nếu phòng có 0 phiếu Giảng viên hợp lệ hoặc còn phiếu cảnh báo đỏ chưa xác nhận xem xét | P1 | Mã |
| R2-KT-08 | Dòng `Nhóm trưởng đội LeDinhVuDo` đã bị loại có lý do nhưng không hiện **giờ chỉnh sửa** (`updatedAt`) | Hiện đủ `Lý do: ... (Lê Thiên Khang · 16:40)` | P3 | Ảnh |
| R2-KT-09 | Nút `Xuất Báo cáo (JSON)` khó dùng với giảng viên/lãnh đạo không phải dân kỹ thuật | Bổ sung **Xuất Biên bản Tổng kết (PDF / Bản in A4)** hoặc **CSV bảng điểm 7 phòng** | P2 | Ảnh |

## F. Trực quan Chất lượng (`08-quality-insights.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-CL-01 | **Lỗi đè chữ rõ mồn một:** Trên thanh đầu tiên (`4,7 / 5`), chữ **`Chuẩn`** (của `Chuẩn 4,2`) bị **cắt mất `4,2` và nằm đè màu đen lên nền thanh xanh đậm** — không đọc được! | Đưa nhãn `Chuẩn 4,2` lên **phía trên** thanh đầu tiên (`top: -20px; transform: translateX(-50%); background: var(--bg-surface); padding: 1px 5px; white-space: nowrap;`) | P0 | Ảnh |
| R2-CL-02 | Vạch dọc mục tiêu `4,2/5` ở 5 thanh là đường đen mảnh 1px gần như tàng hình trên thanh xanh | Đổi thành vạch nét đứt 2px kéo xuyên suốt cả 5 hàng (có viền trắng mỏng khi đi qua thanh màu) | P1 | Ảnh |
| R2-CL-03 | Thẻ KPI 4 `Đề xuất đã duyệt 5 / 6` có huy hiệu `1 chờ duyệt` bị rớt xuống **dòng thứ 3** trong khi 3 thẻ đầu chỉ 2 dòng → mất cân đối chiều cao | Thu gọn `"Nguồn: Khảo sát cuối buổi"` thành `"Khảo sát cuối buổi"` để `1 chờ duyệt` nằm cùng 1 dòng với foot | P2 | Ảnh |
| R2-CL-04 | Trên Desktop `1440×1080`, chia 3 tab nhỏ (`Tổng quan & 5 Trụ cột` | `Theo 7 Phòng & Phân bố Sao` | `Hành động Cải thiện`) làm nửa dưới màn hình `08-quality-insights.png` **trống trơn 400px**! | Chỉ gộp 3 tab trên Mobile (`≤ 820px`), còn trên Desktop có thêm tùy chọn `Xem tất cả` hoặc hiển thị 5 trụ cột + 7 phòng song song | P2 | Ảnh |
| R2-CL-05 | Số lượng phiếu `579 phiếu` không có đối chiếu với Khóa trước (`K4`) hay tách **theo vai trò** (Học viên vs Huấn luyện viên vs Giảng viên) | Thêm bộ lọc `Vai trò phản hồi` và cột/nhãn `So với Khóa trước` (nếu có dữ liệu) | P3 | Ảnh |
| R2-CL-06 | Trong tab `Hành động Cải thiện`, người phụ trách (`assignee`) hiện là nhãn text tĩnh — Admin **không thể đổi người phụ trách hoặc hạn** trực tiếp sau khi đã tạo (dù Backend `PATCH` đã hỗ trợ!) | Cho phép chỉnh sửa `Phụ trách` & `Hạn` ngay trong modal Sửa hoặc inline dropdown | P2 | Mã |
| R2-CL-07 | Trích dẫn góp ý tự do không cho xem thêm các trích dẫn khác của cùng nhóm vấn đề và không có nút **Xóa đề xuất** tạo nhầm | Thêm nút `Sửa / Xóa` (có confirm modal) cho Admin | P3 | Mã |

## G. Bình chọn Toàn Sự kiện — Góc nhìn Admin (`10-voting-admin.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-BC-01 | **3/6 thẻ ứng viên (`NhungAnhChang3Chan`, `Phoenix_1`, `Hihihuhu`) KHÔNG có nút `Xem Slide` / `Xem Video`**, trong khi 3 đội kia có đủ → **bất công trực tiếp cho học viên khi bình chọn kín (`19-member-blind-voting.png`)!** | Bổ sung link Slide/Video thật của cả 6 đội trong `seed.js`; nếu đội chưa có, hiển thị dòng nhạt `"Chưa nộp Slide/Video công khai"` và giữ nút `Bình chọn` thẳng hàng đáy | P1 | Ảnh |
| R2-BC-02 | Với **Điều phối tổng**, 6 thẻ đội vẫn hiện nút xanh đậm **`Bình chọn`** giống như học viên — dễ bấm nhầm làm lệch kết quả hoặc gây hiểu nhầm BTC tự đi vote | Với Admin, ẩn/thu gọn nút `Bình chọn` (hoặc hiện modal cảnh báo "Bạn đang dùng tài khoản Ban Tổ Chức"); thay bằng nút `Quản lý ứng viên` | P1 | Ảnh |
| R2-BC-03 | Nút **`Đang ẩn số phiếu · Công bố kết quả`** bật/tắt **1 phát ăn ngay không có xác nhận!** — lỡ tay bấm giữa buổi sẽ lộ bảng xếp hạng cho 676 học viên | Bắt buộc mở `openConfirmDialog` trước khi chuyển sang **Công bố kết quả** (và ghi thời điểm công bố) | P1 | Mã |
| R2-BC-04 | Trên `10-voting-admin.png`, thanh bar `#1 Sunshine` màu teal đậm nhưng `#2..#6` dùng màu xanh lá `.success` hơi chọi sắc với màu teal chủ đạo | Dùng 1 thang sắc độ teal (đậm cho #1, trung tính xám-teal cho #2..#6) để nổi bật đội dẫn đầu | P3 | Ảnh |
| R2-BC-05 | Bảng xếp hạng và 6 thẻ bên dưới đều hiện tên + số phiếu → **lặp dữ liệu** trên cùng 1 màn hình với Admin | Ở góc nhìn Admin, cho gập bảng thẻ vào tab `Danh sách ứng viên` hoặc thêm nút **Xuất kết quả bình chọn (CSV)** + **Chiếu lên sân khấu** ngay ở card Bảng xếp hạng | P2 | Ảnh |
| R2-BC-06 | Tab `Bình chọn Nhanh` (`quick_polls`) chưa có nút **Đóng / Khóa bình chọn**, **Sửa**, hay **Xóa** poll sau khi tạo | Thêm thao tác `Đóng sổ` / `Mở lại` / `Xóa` cho Admin & Trưởng phòng | P2 | Mã |
| R2-BC-07 | Modal `Tạo Bình chọn nhanh` vẫn dùng **ngăn cách dấu phẩy** (`Phương án A, Phương án B`) — nếu lựa chọn chứa dấu phẩy sẽ bị tách vỡ (trong khi Khảo sát đã nâng cấp thành từng ô riêng!) | Đổi sang danh sách ô nhập riêng `+ Thêm lựa chọn` giống Trình tạo Khảo sát | P2 | Mã |
| R2-BC-08 | Trong tab `Thi đấu Chính thức`, danh sách phòng giám sát (`monitorRooms` trong `app.js` line ~4388) **ghi nhầm `B102`, `H202`, `D306` thay vì `H210`, `D303`, `D304`!** | Đọc động từ `/api/rooms` hoặc sửa đúng 7 phòng thật (`H209, H210, H201, C401, D303, D304, D305`) — chọn `B102` hiện ra bảng rỗng! | P0 | Mã |

## H. Tìm nhanh `⌘K` (`12-cmd-palette.png`) & Xem thử góc nhìn (`13-view-as-member.png`)

| ID | Nhận xét thẳng | Việc cần làm | Mức | Nguồn |
|---|---|---|---|---|
| R2-CM-01 | Tìm nhanh `⌘K` không **tô đậm (highlight)** phần từ khóa khớp (`H209`) trong danh sách kết quả | Bọc chuỗi khớp bằng `<mark>` (tạo node DOM an toàn, zero `innerHTML`) | P2 | Ảnh |
| R2-CM-02 | Không hiện **lịch sử 5 tìm kiếm gần đây** khi mới mở `⌘K` lúc ô nhập còn trống | Lưu 5 mục chọn gần nhất vào `localStorage` để BTC nhảy qua lại giữa 2 phòng cực nhanh | P2 | Mã |
| R2-CM-03 | Kết quả cuối cùng trong `12-cmd-palette.png` (`Vinnovator`) bị **cắt nửa chữ** ngay sát chân `.cmd-footer` mà không có hiệu ứng mờ cuộn hay chỉ báo còn bao nhiêu kết quả | Thêm padding đáy + bộ đếm `"Hiện 12 / 34 kết quả — gõ thêm để thu hẹp"` trên `.cmd-footer` | P2 | Ảnh |
| R2-CM-04 | Khi bấm mũi tên `↓` di chuyển đến mục cuối, cần đảm bảo gọi `scrollIntoView({ block: 'nearest' })` và không dừng trên tiêu đề nhóm (`PHÒNG THI`, `ĐỘI THI`) | Kiểm tra & bỏ qua các `<li>` tiêu đề nhóm khi điều hướng bàn phím | P2 | Mã |
| R2-CM-05 | Trong **Chế độ Xem thử** (`13-view-as-member.png`), nút **`Xem thử`** ở góc phải topbar vẫn hiện ngay dưới nút **`Đổi người`** trên thanh than chì → 2 nút làm cùng 1 việc đứng chồng sát nhau | Ẩn nút `Xem thử` trên topbar khi thanh `#preview-banner` đang mở | P2 | Ảnh |
| R2-CM-06 | Khi đang Xem thử ở chế độ **Chỉ đọc**, các nút thao tác (`Gọi Huấn luyện viên tới bàn`, `Tôi đã đọc`, `Gửi`) vẫn sáng bình thường — bấm vào mới hiện lỗi đỏ `403` | Khi `!allowImpersonateWrite`, gắn tooltip/nhãn nhẹ `Chỉ đọc` hoặc toast màu vàng hướng dẫn `"Bật 'Cho phép thao tác thay' ở thanh trên cùng nếu muốn thử ghi"` | P1 | Ảnh |
| R2-CM-07 | Checkbox `Cho phép thao tác thay` trên thanh than chì chưa có cảnh báo xác nhận — dễ tích nhầm rồi sửa mất dữ liệu thật của thí sinh | Hiện confirm ngắn: `"Mọi thay đổi sau khi bật sẽ ghi trực tiếp vào dữ liệu thật dưới tên Lê Hồng Quân"` + đổi màu thanh sang cam đậm khi bật quyền ghi | P1 | Ảnh |
| R2-CM-08 | Ngăn kéo chọn người `Xem thử` chưa có **lọc nhanh theo vai trò / tìm theo mã học viên** (sẽ rất dài khi có >50 tài khoản) | Thêm chip lọc 5 vai trò + 1 ô tìm nhanh ở đầu modal `Xem thử` | P2 | Mã |
