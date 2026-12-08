# 03 · Liên lạc, Bình chọn, Khảo sát, FAQ, Tìm nhanh, Chuông thông báo

Định dạng: `[Mức] Mã · Vấn đề → Đề xuất`

---

## 1. Kênh Liên lạc & Bảng xác nhận đọc (`10-comm-unread-radar.png`, `23-mobile-comm.png`) — 6/10

**Nhận xét thẳng:** Bảng theo dõi xác nhận đọc là tính năng đáng giá nhất HackOS — nó giải đúng nỗi đau "nhắn 200 tin trong Zalo không ai đọc". Nhưng giao diện chưa tương xứng: ô soạn thông báo — hành động chính — bị đẩy xuống cuối trang, phải cuộn qua hai thẻ thống kê. Mỗi người chưa đọc có 2 nút, với 300 người chưa đọc sẽ thành bức tường nút. Số "2" cạnh mỗi kênh không rõ là chưa đọc hay tổng số. Các kênh chat chỉ là danh sách tin, không trả lời theo luồng, không tìm kiếm, không đính kèm.

### Bố cục
- [P1] **LL-01 · Ô soạn thông báo nằm cuối trang** → Nút "Phát thông báo" ở header mở hộp soạn; hoặc ô soạn đặt đầu cột phải.
- [P1] **LL-02 · Danh sách người chưa đọc không mở rộng được quy mô** → Bảng gọn: tên · vai trò · phòng · số lần nhắc · lần nhắc cuối; chọn nhiều + "Nhắc 12 người đã chọn". Ẩn "Xem thử" vào menu.
- [P1] **LL-03 · Số cạnh kênh không rõ nghĩa** → Chỉ hiện số tin **chưa đọc** dạng chấm đậm; kênh không có tin mới thì không hiện số.
- [P2] **LL-04 · Mô tả kênh 2 dòng dưới tên kênh** → Một dòng hoặc tooltip.
- [P2] **LL-05 · Huy hiệu "Quyền Nhân sự: Truy cập đủ cả 4 kênh..." góc phải** → Bỏ. Người dùng không cần biết quyền của mình bằng một câu dài.
- [P2] **LL-06 · Hai thông báo bắt buộc xếp chồng dài** → Bảng tóm tắt các thông báo (tiêu đề · tỷ lệ đọc · hạn) — bấm mở chi tiết.
- [P2] **LL-07 · Thanh tỷ lệ đọc màu cam ngay cả khi 73%** → Màu theo ngưỡng: < 50% đỏ, 50–90% cam, > 90% xanh.

### Thông báo bắt buộc
- [P1] **LL-08 · Không đặt hạn đọc** → Trường "Cần đọc trước 08:00"; quá hạn tự nhắc lại.
- [P1] **LL-09 · Không xem trước thông báo trước khi phát** → Bước xem trước với số người nhận: "Sẽ gửi tới 687 người".
- [P1] **LL-10 · Không chọn đối tượng chi tiết (theo phòng, theo cụm)** → Chọn vai trò × phòng × cụm.
- [P2] **LL-11 · Không sửa/thu hồi thông báo đã phát** → "Sửa" (ghi chú "đã chỉnh sửa", buộc đọc lại) và "Thu hồi".
- [P2] **LL-12 · Không lên lịch phát** → "Phát lúc 07:30".
- [P2] **LL-13 · Không có mẫu thông báo** → Mẫu: "Đổi phòng", "Nhắc hạn Mốc", "Thay đổi lịch".
- [P2] **LL-14 · Ô "Bắt buộc xác nhận đọc" tick sẵn** → Không tick sẵn; bật khi cần, tránh lạm dụng làm người dùng chai.
- [P2] **LL-15 · Thông báo không có mức khẩn** → Thường / Quan trọng / Khẩn (khẩn thì hiện toàn màn hình khi người nhận mở app).
- [P3] **LL-16 · Không gắn liên kết hành động trong thông báo** → Nút "Xem sơ đồ phòng mới" ngay trong thông báo.

### Kênh chat
- [P1] **LL-17 · Không có luồng trả lời** → Mỗi câu hỏi là một luồng; HLV trả lời trong luồng; đánh dấu "Đã giải quyết".
- [P1] **LL-18 · Không tìm kiếm tin nhắn** → Ô tìm theo nội dung, người gửi, đội.
- [P1] **LL-19 · Câu hỏi không có trạng thái** → Mới / Đang xử lý / Đã trả lời; HLV lọc "Chưa trả lời" và thấy thời gian chờ.
- [P2] **LL-20 · Không đính kèm ảnh chụp màn hình** → Học viên báo lỗi cần gửi ảnh.
- [P2] **LL-21 · Không @nhắc tên** → `@HLV Hà`, `@Ban Tổ Chức`.
- [P2] **LL-22 · Không thấy ai đang trực** → "HLV đang trực: Đông Hưng, Đặng Trần Đạt".
- [P2] **LL-23 · Không có thời gian phản hồi trung bình** → Chỉ số cho Ban Tổ Chức: "Thời gian trả lời trung bình 4 phút".
- [P2] **LL-24 · "Chuyển thành FAQ" chỉ có cho Ban Tổ Chức** → HLV đề xuất, Ban Tổ Chức duyệt.
- [P3] **LL-25 · Không có tin nhắn riêng 1–1** → Học viên ↔ HLV cụm của mình.
- [P3] **LL-26 · Không có biểu tượng cảm xúc phản hồi nhanh** → Một vài phản hồi nhanh ("Đã hiểu", "Cần thêm thông tin") thay vì emoji.
- [P3] **LL-27 · Tin của Ban Tổ Chức không nổi bật trong kênh chung** → Nền nhạt + nhãn "Ban Tổ Chức".

---

## 2. Trung tâm Bình chọn (`11-voting-hub.png`, `24-mobile-voting.png`) — 5/10

**Nhận xét thẳng:** Hiện số phiếu trực tiếp khi đang bầu sẽ tạo hiệu ứng đám đông — đội đang dẫn càng được bầu thêm. Bảng xếp hạng và 6 thẻ đội lặp lại cùng thông tin (tên, số phiếu), nhưng thứ tự thẻ lại khác thứ tự bảng (thẻ 1 là 4Changlinhngựlâm, bảng hạng 1 là Sunshine). Mọi thẻ đều có "Đủ 4 điều kiện xét giải" nên huy hiệu đó vô nghĩa. Ban Tổ Chức bị nhắc "Bạn chưa sử dụng phiếu" dù không nên bầu.

### Đội được yêu thích nhất
- [P0] **BC-01 · Hiện số phiếu khi đang bầu** → Ẩn số và thứ hạng tới giờ chốt; chỉ Ban Tổ Chức thấy (có nút "Xem như học viên").
- [P1] **BC-02 · Thẻ đội và bảng xếp hạng lặp nhau, thứ tự khác nhau** → Một danh sách duy nhất; trong lúc bầu xếp ngẫu nhiên theo từng người (tránh lợi thế vị trí đầu).
- [P1] **BC-03 · Không có ảnh/video sản phẩm để bầu có cơ sở** → Ảnh chụp màn hình sản phẩm + nút xem video 30 giây.
- [P1] **BC-04 · Không có hạn chót và đếm ngược** → "Đóng bình chọn sau 01:12:40".
- [P2] **BC-05 · Huy hiệu "Đủ 4 điều kiện xét giải" trên mọi thẻ** → Bỏ (chỉ đội đủ điều kiện mới vào danh sách).
- [P2] **BC-06 · Nút "Bình chọn đội này" giống hệt nhau, không thấy mình đã bầu đội nào** → Đội đã chọn: viền đậm + "Phiếu của bạn" + nút "Đổi".
- [P2] **BC-07 · Ban Tổ Chức thấy "Bạn chưa sử dụng phiếu"** → Ẩn với vai trò không được bầu.
- [P2] **BC-08 · Bảng xếp hạng: hạng 1 teal, còn lại xanh lá** → Một màu.
- [P2] **BC-09 · Tên đội dài xuống dòng trên mobile ("#3 NhungAnhChang3Chan")** → Cắt chữ bằng dấu "…" + tooltip, hoặc tên lên dòng riêng trên thanh.
- [P2] **BC-10 · Chỉ có 6 ứng viên cố định** → Ban Tổ Chức chọn danh sách ứng viên từ đội đủ điều kiện.
- [P3] **BC-11 · Không chống gian lận rõ ràng** → Ghi chú "Mỗi tài khoản 1 phiếu, có thể đổi tới 17:15" ngắn gọn; nhật ký phiếu cho Ban Tổ Chức.
- [P3] **BC-12 · Không có màn hình công bố kết quả** → Chế độ chiếu kết quả bình chọn giống Màn hình Máy chiếu.

### Bình chọn nhanh
- [P2] **BC-13 · Lựa chọn dùng lại kiểu nút kênh liên lạc (`.channel-btn`)** → Thành phần riêng: ô chọn có thanh tỷ lệ phía sau sau khi đã bầu.
- [P2] **BC-14 · Không có hạn/đóng bình chọn thủ công** → "Đóng bình chọn" cho người tạo.
- [P2] **BC-15 · Không chọn được nhiều đáp án** → Tùy chọn "Cho chọn nhiều".
- [P3] **BC-16 · Không ẩn kết quả tới khi bầu xong** → Tùy chọn "Hiện kết quả sau khi bầu".

### Bình chọn thi đấu chính thức (giám sát phiếu)
- [P1] **BC-17 · Giám sát phiếu Vòng 1 chỉ hiện một phòng** → Chọn phòng hoặc tổng 7 phòng.
- [P2] **BC-18 · Danh sách đội chưa nộp là chuỗi chữ dài** → Bảng: đội · nhóm trưởng · nút nhắc.
- [P2] **BC-19 · Không hiện thời gian còn lại để nộp phiếu** → Đếm ngược.
- [P3] **BC-20 · Không xem phân bổ điểm của từng đội sau khi chốt** → Ma trận "đội cho điểm × đội nhận điểm" để phát hiện bắt tay đổi điểm.

---

## 3. Khảo sát (`12-survey-hub.png`) — 6/10

**Nhận xét thẳng:** Bố cục 2 cột danh sách – nội dung hợp lý. Nhưng Ban Tổ Chức mở trang lại thấy tab "Điền khảo sát" — trong khi việc của họ là tạo và đọc kết quả. Thang 1–5 là 5 ô số không có nhãn "1 = rất kém, 5 = rất tốt". Cộng điểm đóng góp (+2) khiến người ta điền cho có. Chưa thấy trình tạo khảo sát có xem trước, logic điều kiện, hạn đóng.

### Điền khảo sát
- [P1] **KS-01 · Thang 1–5 không có nhãn** → Nhãn hai đầu "Rất chưa rõ" – "Rất rõ".
- [P1] **KS-02 · Không có thanh tiến độ khi khảo sát dài** → "Câu 2/6".
- [P2] **KS-03 · Không lưu nháp** → Tự lưu câu trả lời dở dang.
- [P2] **KS-04 · Điểm thưởng ghi to trên nút** → Phần thưởng ghi ở mô tả; nút chỉ "Gửi".
- [P2] **KS-05 · Câu bắt buộc chỉ báo bằng huy hiệu vàng "Bắt buộc"** → Dấu sao đỏ sau câu hỏi; chỉ báo "Tùy chọn" cho câu không bắt buộc (ít hơn).
- [P2] **KS-06 · Lựa chọn radio vùng bấm nhỏ** → Cả dòng là vùng bấm, nền nhạt khi chọn.
- [P2] **KS-07 · Không có "Khác (ghi rõ)"** → Lựa chọn khác kèm ô nhập.
- [P2] **KS-08 · Sau khi gửi không có màn hình cảm ơn rõ** → Màn hình xác nhận + "Khảo sát tiếp theo".
- [P3] **KS-09 · Không sửa được câu trả lời trước hạn** → Cho sửa tới khi khảo sát đóng.

### Danh sách khảo sát
- [P1] **KS-10 · Ban Tổ Chức vào thấy tab "Điền khảo sát"** → Mặc định tab theo vai trò: Ban Tổ Chức → Kết quả; Học viên → Điền.
- [P2] **KS-11 · Không phân biệt khảo sát đã điền** → Nhóm "Đã điền" thu gọn bên dưới.
- [P2] **KS-12 · Không có hạn đóng** → "Đóng lúc 17:30".
- [P2] **KS-13 · "413 lượt" mono** → "413 lượt trả lời" font thường; kèm tỷ lệ so với đối tượng "61%".
- [P3] **KS-14 · Không lọc khảo sát theo người tạo** → Chip "Của Ban Tổ Chức / Của các đội".

### Tạo khảo sát
- [P1] **KS-15 · Không xem trước khảo sát** → Chế độ xem trước như người điền.
- [P1] **KS-16 · Không có hạn đóng và đối tượng chi tiết** → Đối tượng theo vai trò/phòng, ngày giờ đóng.
- [P2] **KS-17 · Không nhân bản khảo sát cũ** → "Nhân bản" để dùng lại khảo sát K4.
- [P2] **KS-18 · Không sắp xếp lại câu hỏi** → Kéo thả.
- [P2] **KS-19 · Không có logic hiện câu theo đáp án** → "Nếu chọn 1–2 sao thì hỏi lý do".
- [P2] **KS-20 · Nhập lựa chọn bằng chuỗi cách nhau dấu phẩy** → Mỗi lựa chọn một ô, nút "Thêm lựa chọn".
- [P3] **KS-21 · Không có ngân hàng câu hỏi mẫu** → Mẫu NPS, CSAT, đánh giá HLV.

### Theo dõi đóng góp & kết quả
- [P1] **KS-22 · Không xem câu trả lời tự do** → Danh sách câu trả lời văn bản, lọc theo phòng.
- [P2] **KS-23 · Không xuất kết quả khảo sát** → CSV từng khảo sát.
- [P2] **KS-24 · Bảng đóng góp không giải thích cách tính điểm** → Chú thích nguồn điểm.
- [P2] **KS-25 · Điểm đóng góp dễ bị cày** (điền nhanh lấy điểm) → Không cộng điểm cho câu trả lời < 5 giây hoặc toàn bộ một mức.
- [P3] **KS-26 · Không có biểu đồ theo thời gian lượt trả lời** → Đường số lượt theo giờ.

---

## 4. Hỏi đáp FAQ (`13-faq-hub.png`, `25-mobile-faq.png`) — 6/10

**Nhận xét thẳng:** Gọn và dễ đọc. Nhưng Ban Tổ Chức thấy nút Sửa/Xóa trong từng câu mở rộng — trộn chế độ đọc và chế độ sửa. Ba trên sáu câu gắn "Ghim quan trọng" nên ghim mất ý nghĩa. Tab chủ đề và tiêu đề nhóm chủ đề lặp nhau. Không có lối ra khi FAQ không giải quyết được.

- [P1] **FQ-01 · Không có "Không tìm thấy câu trả lời? Hỏi HLV"** → Cuối trang và khi tìm kiếm không có kết quả: nút mở kênh Học viên ↔ HLV, điền sẵn câu hỏi vừa gõ.
- [P1] **FQ-02 · Sửa/Xóa trộn vào chế độ đọc** → Công tắc "Chế độ chỉnh sửa" cho Ban Tổ Chức.
- [P2] **FQ-03 · Ghim quá nhiều** → Giới hạn 3 câu ghim toàn hệ thống, hiện ở khối riêng đầu trang.
- [P2] **FQ-04 · Tab chủ đề + tiêu đề nhóm lặp nhau** → Khi chọn "Tất cả" dùng tiêu đề nhóm; khi chọn một chủ đề bỏ tiêu đề nhóm.
- [P2] **FQ-05 · Không có phản hồi "Câu trả lời này có giúp ích không?"** → Có/Không; Ban Tổ Chức thấy câu bị đánh giá thấp.
- [P2] **FQ-06 · Không có liên kết riêng từng câu** → Nút sao chép liên kết để HLV gửi cho học viên.
- [P2] **FQ-07 · "27/11 · Điều phối tổng" lặp ở mọi câu** → Bỏ tác giả; hiện "Cập nhật 2 giờ trước" chỉ khi mới sửa.
- [P2] **FQ-08 · Tìm kiếm không tô sáng từ khóa** → Tô sáng trong câu hỏi và câu trả lời.
- [P2] **FQ-09 · Không có số lượt xem** → Ban Tổ Chức biết câu nào được hỏi nhiều.
- [P2] **FQ-10 · Không sắp xếp thủ công** → Kéo thả thứ tự câu trong chủ đề.
- [P2] **FQ-11 · Trên mobile, 5 tab chủ đề xuống 3 dòng** → Cuộn ngang một dòng.
- [P3] **FQ-12 · Câu trả lời không định dạng (danh sách, đậm, liên kết)** → Markdown cơ bản an toàn.
- [P3] **FQ-13 · Không có câu hỏi liên quan** → "Câu hỏi liên quan" cuối mỗi câu trả lời.
- [P3] **FQ-14 · Không theo vai trò** → Câu dành riêng cho HLV/Giảng viên ẩn với Học viên.

---

## 5. Tìm nhanh ⌘K (`13b-cmd-dialog.png`) — 5/10

**Nhận xét thẳng:** Có tìm nhanh là tốt. Nhưng gõ "H209" thì kết quả đầu tiên là một khảo sát, không phải phòng H209. Kết quả không nhóm theo loại, nhãn "Đội thi" lặp trên mọi dòng, danh sách bị cắt cụt không có dấu hiệu cuộn, không có gợi ý phím.

- [P1] **TN-01 · Xếp hạng kết quả kém** → Ưu tiên khớp chính xác tên thực thể (phòng H209) > tên đội > nội dung.
- [P2] **TN-02 · Không nhóm theo loại** → Nhóm: Trang · Phòng · Đội · Người · Khảo sát · FAQ, mỗi nhóm tối đa 5.
- [P2] **TN-03 · Nhãn "Đội thi" lặp trên mỗi dòng** → Nhãn nhóm thay cho nhãn dòng.
- [P2] **TN-04 · Không có mục gần đây khi chưa gõ** → "Gần đây" + "Trang thường dùng".
- [P2] **TN-05 · Không có lệnh hành động** → "Phát thông báo", "Tạo khảo sát", "Xem thử như..." gõ được.
- [P2] **TN-06 · Không có chân hộp gợi ý phím** → "↑↓ di chuyển · Enter mở · Esc đóng".
- [P2] **TN-07 · Kết quả cắt cụt không có bóng mờ cuối** → Bóng mờ hoặc "Xem thêm 12 kết quả".
- [P3] **TN-08 · Không tô sáng chữ khớp** → In đậm phần khớp.
- [P3] **TN-09 · Không tìm theo Mã học viên** → Gõ "2A2026034" ra người và đội.

---

## 6. Chuông thông báo (`13c-notif-dialog.png`) — 6/10

**Nhận xét thẳng:** Gộp "thông báo bắt buộc" và "việc sắp tới" trong một hộp là đúng hướng. Nhưng thông báo đã xác nhận vẫn hiện to như chưa đọc, chiếm 2/3 hộp. Nút "Đóng" có vòng focus đậm 3px trông như lỗi. Hộp thoại giữa màn hình chặn công việc; dạng ngăn kéo bên phải phù hợp hơn.

- [P1] **CB-01 · Thông báo đã đọc chiếm chỗ** → Chưa đọc lên đầu; đã đọc thu gọn "Đã đọc (2)".
- [P2] **CB-02 · Hộp thoại giữa màn hình** → Ngăn kéo bên phải hoặc popover dưới chuông.
- [P2] **CB-03 · Nút "Đóng" vòng focus đậm khi mở** → Focus vào thông báo đầu tiên; nút đóng là biểu tượng ×.
- [P2] **CB-04 · Không có loại thông báo khác** (có người trả lời câu hỏi, đội nộp Mốc, được nhắc tên) → Tab: Bắt buộc · Hoạt động · Việc sắp tới.
- [P2] **CB-05 · Không "Đánh dấu tất cả đã đọc"** cho thông báo không bắt buộc → Thêm.
- [P2] **CB-06 · Metadata mono "13:45 Thứ Bảy · Chỉ Huấn luyện viên & Giảng viên"** → Font thường, rút ngắn.
- [P3] **CB-07 · Không có âm thanh/thông báo trình duyệt** → Xin quyền Notification cho thông báo khẩn.
- [P3] **CB-08 · Không có cài đặt thông báo** → Chọn loại muốn nhận.
- [P3] **CB-09 · Số trên chuông chỉ đếm thông báo bắt buộc** → Đếm tất cả chưa đọc, chấm đỏ riêng cho bắt buộc.
