# Requirements — Dự đoán tỷ số & Bảng xếp hạng bạn bè

**Dự án:** Football Fan Zone · **Nhóm:** Football Fan Zone · **Lớp:** 12.2 · **Khối:** 12
**Tính năng điểm nhấn (★):** Dự đoán tỷ số trước trận, bảng xếp hạng giữa bạn bè
**Chuẩn kĩ thuật khối 12 đáp ứng:** cơ sở dữ liệu online (Firebase Firestore) + đăng nhập (Google) + **phân quyền** (admin) + **gọi AI qua API** (Gemini – AI nhận định trận)

## Bối cảnh

Bản giữa kì đã có dự đoán tỉ số, nhưng dữ liệu chỉ lưu trên từng trình duyệt: mỗi máy một bảng xếp hạng riêng, không ai chấm đúng/sai, và các trận "sắp đá" là dữ liệu cố định.
Cuối kì, nhóm biến phần này thành nơi **fan thật sự thi đấu với nhau**: đăng nhập, dự đoán trước giờ bóng lăn, admin nhập tỉ số thật, web tự chấm điểm và xếp hạng chung cho tất cả mọi người.

**Người dùng chính:** học sinh/fan bóng đá muốn thi dự đoán với bạn bè.
**Vai trò:** Khách (chưa đăng nhập) · Fan (đã đăng nhập) · Admin (nhóm trưởng, được chỉ định bằng email).

## Ngoài phạm vi (không làm trong 3 tuần)

- Không lấy lịch thi đấu/tỉ số tự động từ API bóng đá (admin nhập tay).
- Không có nhóm bạn bè riêng/phòng thi đấu riêng: mọi người cùng một bảng xếp hạng chung.
- Không đổi phần Tin tức, Cộng đồng, Quiz của bản giữa kì.

---

## R1. Đăng nhập bằng Google

**Câu chuyện:** Là fan, em muốn đăng nhập bằng tài khoản Google để dự đoán của em được lưu và có tên trên bảng xếp hạng.

- R1.1 Trang Dự đoán có nút **"Đăng nhập bằng Google"** khi chưa đăng nhập.
  **Xong khi:** bấm nút → cửa sổ Google hiện ra → chọn tài khoản → trang hiện tên và ảnh đại diện của em.
- R1.2 Đã đăng nhập thì có nút **"Đăng xuất"**.
  **Xong khi:** bấm Đăng xuất → trang quay về trạng thái khách, các ô dự đoán bị khoá.
- R1.3 Khách vẫn xem được danh sách trận, kết quả và bảng xếp hạng, nhưng không dự đoán được.
  **Xong khi:** mở trang trong cửa sổ ẩn danh, thấy đủ dữ liệu, ô dự đoán hiện "Đăng nhập để dự đoán".
- R1.4 F5 không bị đăng xuất.
  **Xong khi:** đăng nhập rồi tải lại trang, vẫn thấy tên mình.

## R2. Dự đoán tỉ số trận sắp đá (lưu online)

**Câu chuyện:** Là fan, em muốn nhập tỉ số mình đoán cho các trận sắp đá và sửa lại được trước giờ bóng lăn.

- R2.1 Trang Dự đoán liệt kê các **trận sắp đá** (lấy từ cơ sở dữ liệu), sắp theo giờ đá, mỗi trận có 2 ô nhập số bàn và nút **Lưu dự đoán**.
  **Xong khi:** admin thêm 1 trận mới → trận đó xuất hiện trên trang Dự đoán của mọi máy mà không cần sửa code.
- R2.2 Dự đoán lưu lên Firestore, mở ở máy khác (cùng tài khoản) vẫn thấy.
  **Xong khi:** dự đoán trên máy tính → mở điện thoại, đăng nhập cùng tài khoản → thấy đúng tỉ số đã đoán.
- R2.3 Mỗi người chỉ có **1 dự đoán/trận**; lưu lần nữa là sửa, không tạo bản mới.
  **Xong khi:** sửa 2–1 thành 3–1 rồi lưu → trận đó chỉ hiện "Bạn đoán 3–1", số lượt dự đoán của trận không tăng.
- R2.4 Chỉ nhận số nguyên từ 0 đến 20.
  **Xong khi:** nhập -1, 25 hoặc để trống → hiện thông báo lỗi, không lưu.
- R2.5 **Khoá dự đoán khi trận bắt đầu**: quá giờ đá thì ô nhập bị khoá, và máy chủ cũng từ chối (không lách được bằng cách sửa code trên trình duyệt).
  **Xong khi:** admin tạo trận có giờ đá sau 2 phút → dự đoán được → đợi qua giờ → ô nhập hiện "Đã khoá", lưu bị từ chối.
- R2.6 Mỗi trận hiện **số người đã dự đoán** và tỉ lệ fan đoán Chủ thắng / Hoà / Khách thắng.
  **Xong khi:** 2 tài khoản khác nhau dự đoán 1 trận → trận đó hiện "2 lượt dự đoán" và thanh tỉ lệ đổi theo.

## R3. Admin nhập tỉ số và quản lý trận (phân quyền)

**Câu chuyện:** Là admin, em muốn thêm trận sắp đá và nhập tỉ số thật sau trận để web chấm điểm cho mọi người.

- R3.1 Có trang **Admin** (admin.html). Chỉ email nằm trong danh sách admin mới dùng được.
  **Xong khi:** đăng nhập tài khoản thường → trang Admin hiện "Bạn không có quyền"; đăng nhập tài khoản admin → thấy các công cụ quản lý.
- R3.2 Admin **thêm trận**: chọn đội nhà, đội khách (khác nhau), ngày, giờ đá, vòng.
  **Xong khi:** thêm trận → trận xuất hiện ngay ở trang Dự đoán.
- R3.3 Admin **nhập tỉ số chính thức** cho trận đã đá → trận chuyển sang "Đã có kết quả".
  **Xong khi:** nhập 2–1 cho một trận → trang Dự đoán của mọi người chuyển trận đó xuống mục Kết quả và cộng điểm.
- R3.4 Admin **xoá trận** nhập nhầm (xoá luôn các dự đoán của trận đó).
- R3.5 Luật bảo mật Firestore chặn người không phải admin ghi vào trận/kết quả.
  **Xong khi:** đăng nhập tài khoản thường, gọi lệnh ghi kết quả từ Console trình duyệt → bị từ chối (lỗi "permission-denied").

## R4. Tự chấm điểm & Bảng xếp hạng bạn bè

**Câu chuyện:** Là fan, em muốn biết mình được bao nhiêu điểm và đứng thứ mấy so với bạn bè.

- R4.1 Luật điểm: **đúng tỉ số +5**, **đúng kết quả (thắng/hoà/thua) nhưng sai tỉ số +2**, sai 0. Luật hiển thị trên trang.
  **Xong khi:** đoán 2–1, kết quả 2–1 → +5; đoán 1–0, kết quả 2–1 → +2; đoán 0–0, kết quả 2–1 → 0.
- R4.2 Mục "Đã có kết quả" hiện tỉ số thật, dự đoán của em và số điểm em nhận ở trận đó.
- R4.3 **Bảng xếp hạng chung**: thứ hạng, tên, ảnh, tổng điểm, số trận đã đoán, số lần đúng tỉ số. Hoà điểm thì ai đúng tỉ số nhiều hơn đứng trên.
  **Xong khi:** 2 tài khoản trên 2 máy khác nhau thấy cùng một bảng xếp hạng.
- R4.4 Dòng của chính em được tô nổi bật.
- R4.5 Bảng xếp hạng **cập nhật trực tiếp**, không cần F5.
  **Xong khi:** máy A mở bảng xếp hạng, máy B (admin) nhập kết quả → điểm trên máy A tự đổi.
- R4.6 Trang chủ phần "Top fan" hiển thị **top 5 bảng xếp hạng online**, phần "Trận sắp tới" lấy trận từ cơ sở dữ liệu.

## R5. AI nhận định trận (gọi AI qua API)

**Câu chuyện:** Là fan, trước khi dự đoán em muốn đọc nhanh nhận định về phong độ hai đội.

- R5.1 Mỗi trận sắp đá có nút **"🤖 AI nhận định"**. Bấm → hiện đoạn nhận định tiếng Việt khoảng 80–120 chữ: phong độ gần đây, điểm mạnh/yếu, dự đoán của AI.
  **Xong khi:** bấm nút trên trận LIV – MCI → sau vài giây hiện đoạn nhận định nói về đúng 2 đội đó.
- R5.2 API key **không lộ ra trình duyệt**: web gọi hàm `/api/ai-preview` trên Vercel, hàm đó mới gọi Gemini.
  **Xong khi:** mở DevTools → tab Network/Sources không thấy API key.
- R5.3 Có dòng lưu ý "Nhận định do AI tạo, có thể chưa chính xác".
- R5.4 Lỗi (hết lượt, mất mạng, chưa cài key) thì hiện thông báo thân thiện, trang không bị hỏng.
  **Xong khi:** tạm xoá key trên Vercel → bấm nút → hiện "AI đang bận, thử lại sau", các phần khác vẫn chạy.

## R6. Không làm hỏng phần cũ

- R6.1 Khi chưa cấu hình Firebase, web vẫn chạy như bản giữa kì, trang Dự đoán hiện hướng dẫn cấu hình.
- R6.2 Menu có thêm mục **"Dự đoán"** trên mọi trang; giao diện, màu, font giữ nguyên.
- R6.3 Trang Dự đoán và Admin dùng tốt trên điện thoại (không tràn ngang).
