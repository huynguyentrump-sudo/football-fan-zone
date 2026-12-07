# Design — Dự đoán tỷ số & Bảng xếp hạng bạn bè

## 1. Tổng quan kiến trúc

```
Trình duyệt (HTML/CSS/JS thuần — giữ nguyên công nghệ giữa kì)
 ├─ Các trang cũ: index, news, match, community, quiz  (dữ liệu mẫu data.js + localStorage)
 ├─ predict.html  ─┐
 ├─ admin.html    ─┼─ online.js ──► Firebase Authentication (đăng nhập Google)
 └─ index.html    ─┘   (module)  ──► Cloud Firestore (cơ sở dữ liệu online)
 
 predict.js ──fetch──► /api/ai-preview (Vercel Serverless Function) ──► Google Gemini API
                                         (giữ GEMINI_API_KEY bí mật)
```

- **Không cần máy chủ riêng**: Firebase là dịch vụ có sẵn; hàm AI chạy trên Vercel cùng chỗ với website.
- Firebase SDK tải từ CDN chính thức `www.gstatic.com/firebasejs/10.12.2/`, không cần npm/build.
- Nếu `firebase-config.js` còn trống → các trang online hiện hướng dẫn, trang cũ chạy bình thường (R6.1).

## 2. Dữ liệu lưu ở đâu

### Cloud Firestore

| Collection | ID tài liệu | Trường | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `matches` | tự sinh | `home`, `away` (mã đội, VD `MU`), `kickoff` (Timestamp giờ đá), `round` (số), `status` (`"upcoming"`/`"ft"`), `score` (`[h, a]` hoặc `null`) | Mọi người | **Chỉ admin** |
| `predictions` | `{matchId}_{uid}` (mỗi người 1 dự đoán/trận → R2.3) | `matchId`, `uid`, `name`, `photo`, `home`, `away` (số nguyên 0–20), `updatedAt` | Mọi người (để tính BXH) | Chủ dự đoán, **chỉ khi trận còn `upcoming` và chưa tới giờ đá** |
| `users` | `uid` | `name`, `photo`, `updatedAt` | Mọi người | Chính người đó |

### Vẫn ở localStorage (như cũ)
Bài Cộng đồng, điểm Quiz, bình chọn MOTM của trang Trận đấu.

## 3. Phân quyền (luật bảo mật `firestore.rules`)

- **Admin** = email nằm trong danh sách trong `firestore.rules` (hàm `isAdmin()`) **và** trong `ADMIN_EMAILS` của `firebase-config.js` (chỉ để hiện/ẩn giao diện).
  Giao diện chỉ là lớp ngoài; **luật Firestore mới là chốt chặn thật** (R3.5).
- `predictions` khi tạo/sửa phải thoả:
  - đã đăng nhập, `uid` trong dữ liệu = người đang đăng nhập, ID = `matchId + "_" + uid`;
  - `home`, `away` là số nguyên 0–20;
  - trận tương ứng có `status == "upcoming"` và `request.time < kickoff` → khoá dự đoán phía máy chủ (R2.5).

## 4. Tính điểm (file `scoring.js`, hàm thuần — dễ kiểm thử)

```
scorePrediction([pH, pA], [sH, sA]):
  đúng cả 2 số            → 5
  cùng kết quả (dấu của pH−pA = dấu của sH−sA) → 2
  còn lại                 → 0

buildLeaderboard(predictions, matches):
  chỉ tính trận status "ft"; cộng điểm theo uid;
  đếm số trận đã đoán, số lần đúng tỉ số;
  sắp xếp: điểm ↓, đúng tỉ số ↓, tên ↑
```

Điểm **không lưu** vào cơ sở dữ liệu mà **tính lại mỗi lần** từ `predictions` + `matches`. Admin sửa kết quả nhầm thì điểm tự đúng lại, không ai gian điểm được.

## 5. Trang thay đổi / thêm mới

| Trang | Thay đổi |
|---|---|
| **predict.html** (mới) | Hộp đăng nhập · Trận sắp đá (ô dự đoán, đếm ngược/khoá, số lượt & tỉ lệ fan, nút AI nhận định) · Đã có kết quả (tỉ số thật, dự đoán của em, điểm nhận) · Bảng xếp hạng · Luật điểm. Dùng `onSnapshot` để cập nhật trực tiếp (R4.5). |
| **admin.html** (mới) | Kiểm tra quyền · Form thêm trận · Danh sách trận: nhập tỉ số + "Chốt kết quả", Xoá. |
| **index.html** | Thêm `home-online.js`: "Trận sắp tới" & "Top fan" lấy từ Firestore (R4.6). |
| **match.html** | Trận sắp đá: thay ô dự đoán cục bộ bằng nút "Dự đoán online →" dẫn sang predict.html (tránh 2 hệ thống điểm). |
| **common.js** | Menu thêm mục "Dự đoán". |
| **style.css** | Thêm style cho thẻ dự đoán, hộp đăng nhập, bảng admin (cùng màu/font cũ). |

## 6. AI nhận định (`api/ai-preview.js`)

- `GET /api/ai-preview?home=Liverpool&away=Manchester%20City`
- Hàm chạy trên Vercel, đọc `GEMINI_API_KEY` từ Environment Variables, gọi Gemini (`gemini-2.5-flash`, có bật Google Search để lấy thông tin phong độ gần đây; nếu không bật được thì gọi không kèm tìm kiếm).
- Prompt: tiếng Việt, 80–120 chữ, nói phong độ gần đây, điểm mạnh/yếu, dự đoán tỉ số, **không bịa số liệu**.
- Trả `{ text }` hoặc `{ error }`. Trình duyệt lưu kết quả vào `sessionStorage` để không gọi lại AI nhiều lần cho cùng một trận.

## 7. Nối với phần đang có

- Dùng lại `FFZ_DATA.teams` (tên, màu đội) và `FFZ.teamBadge()` để hiển thị huy hiệu.
- Dùng lại header/footer/toast của `common.js` → giao diện thống nhất.
- Phần Quiz & bình chọn MOTM vẫn chạy cục bộ như giữa kì.

## 8. Rủi ro & cách xử lý

| Rủi ro | Xử lý |
|---|---|
| Hết lượt miễn phí Gemini | Cache sessionStorage; báo lỗi thân thiện (R5.4) |
| Quên thêm domain Vercel vào Firebase → không đăng nhập được | Có bước kiểm tra trong hướng dẫn cài đặt (README) |
| Sửa luật Firestore sai → mọi người ghi được | Task kiểm thử R3.5 bắt buộc |
