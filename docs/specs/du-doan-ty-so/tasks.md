# Tasks — Dự đoán tỷ số & Bảng xếp hạng bạn bè

**Thời gian:** 3 tuần · Mỗi task làm xong trong 1 buổi · Mỗi bạn ≥ 2 task
**Thành viên:** Trần Đức Khoa (nhóm trưởng), Nguyễn Nhựt Huy, Nguyễn Duy Anh Tâm, Trần Khôi Nguyên, Trần Thế Hiển

> Bản code nháp do AI dựng đã có sẵn trong repo. Mỗi bạn **đọc hiểu, chạy thử, sửa** phần mình phụ trách, rồi đánh dấu [x] khi đạt đủ tiêu chí "Xong khi" trong requirements.md.

## Tuần 1 — Nền tảng online (chuẩn khối 11–12)

- [ ] **T1. Tạo Firebase project, bật Authentication (Google) & Firestore, điền `firebase-config.js`**
  Phụ trách: **Trần Đức Khoa** · Yêu cầu: R1, R6.1
- [ ] **T2. Thêm domain `football-fan-zone.vercel.app` vào Authorized domains, kiểm tra đăng nhập/đăng xuất trên Vercel và điện thoại**
  Phụ trách: **Nguyễn Nhựt Huy** · Yêu cầu: R1.1–R1.4
- [ ] **T3. Dán luật `firestore.rules` vào Firebase, điền email admin, giải thích từng luật cho nhóm**
  Phụ trách: **Trần Đức Khoa** · Yêu cầu: R3.5, R2.5
- [ ] **T4. Menu "Dự đoán" trên mọi trang + nút "Dự đoán online" ở trang Trận đấu**
  Phụ trách: **Trần Thế Hiển** · Yêu cầu: R6.2

## Tuần 2 — Dự đoán, Admin, Bảng xếp hạng

- [ ] **T5. Danh sách trận sắp đá + ô dự đoán + lưu/sửa dự đoán lên Firestore (predict.js)**
  Phụ trách: **Trần Thế Hiển** · Yêu cầu: R2.1–R2.4
- [ ] **T6. Khoá dự đoán khi tới giờ đá (giao diện + kiểm tra luật máy chủ), hiện số lượt & tỉ lệ fan**
  Phụ trách: **Trần Thế Hiển** · Yêu cầu: R2.5, R2.6
- [ ] **T7. Trang Admin: thêm trận, chốt kết quả, xoá trận (admin.js)**
  Phụ trách: **Trần Đức Khoa** · Yêu cầu: R3.1–R3.4
- [ ] **T8. Hàm tính điểm `scoring.js` + mục "Đã có kết quả" hiện điểm từng trận**
  Phụ trách: **Nguyễn Duy Anh Tâm** · Yêu cầu: R4.1, R4.2
- [ ] **T9. Bảng xếp hạng online cập nhật trực tiếp, tô dòng của mình**
  Phụ trách: **Nguyễn Duy Anh Tâm** · Yêu cầu: R4.3–R4.5
- [ ] **T10. Trang chủ: "Trận sắp tới" và "Top 5 fan" lấy từ Firestore (home-online.js)**
  Phụ trách: **Nguyễn Nhựt Huy** · Yêu cầu: R4.6

## Tuần 3 — AI nhận định (chuẩn khối 12) & kiểm thử

- [ ] **T11. Tạo Gemini API key (Google AI Studio), thêm `GEMINI_API_KEY` vào Vercel Environment Variables**
  Phụ trách: **Trần Khôi Nguyên** · Yêu cầu: R5.2
- [ ] **T12. Hàm `api/ai-preview.js` + nút "AI nhận định" trên mỗi trận, xử lý lỗi, chỉnh prompt cho hay**
  Phụ trách: **Trần Khôi Nguyên** · Yêu cầu: R5.1, R5.3, R5.4
- [ ] **T13. KIỂM THỬ luật điểm: tạo 3 trận thử, 2 tài khoản dự đoán, admin nhập kết quả → đối chiếu điểm với bảng tính tay**
  Phụ trách: **Nguyễn Duy Anh Tâm** · Yêu cầu: R4.1, R4.3
- [ ] **T14. KIỂM THỬ bảo mật & khoá giờ: tài khoản thường thử ghi kết quả từ Console; dự đoán sau giờ đá**
  Phụ trách: **Trần Khôi Nguyên** · Yêu cầu: R3.5, R2.5
- [ ] **T15. KIỂM THỬ trên điện thoại (ẩn danh + đăng nhập), ghi lại lỗi và sửa giao diện**
  Phụ trách: **Nguyễn Nhựt Huy** · Yêu cầu: R6.3, R1.3
- [ ] **T16. Ghi "nhật ký AI": mỗi bạn ghi 1 chỗ AI giúp + 1 chỗ AI sai đã sửa (dùng cho video cuối kì)**
  Phụ trách: **Cả nhóm** (Khoa tổng hợp)

## Tổng hợp phân công

| Thành viên | Task |
|---|---|
| Trần Đức Khoa | T1, T3, T7, T16 (tổng hợp) |
| Nguyễn Nhựt Huy | T2, T10, T15 |
| Nguyễn Duy Anh Tâm | T8, T9, T13 |
| Trần Khôi Nguyên | T11, T12, T14 |
| Trần Thế Hiển | T4, T5, T6 |
