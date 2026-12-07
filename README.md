# ⚽ Football Fan Zone (FFZ)

Website dành cho người yêu bóng đá: cập nhật tin tức, xem lịch & kết quả, giao lưu với fan khác và chơi quiz để leo bảng xếp hạng.

**Nhóm:** Football Fan Zone · **Lớp:** 12.2 · **Thành viên:** Huy, Tâm, Nguyên, Khoa, Hiển
**Công nghệ:** HTML + CSS + JavaScript thuần · **Cuối kì:** Firebase (đăng nhập Google + Firestore), phân quyền admin, AI Gemini qua Vercel Function

---

## 1. Cấu trúc thư mục

```
index.html · news.html · match.html · community.html · quiz.html   (5 trang giữa kì)
predict.html     ★ CUỐI KÌ: Dự đoán tỷ số online + Bảng xếp hạng bạn bè
admin.html       ★ CUỐI KÌ: Trang quản lý trận (chỉ admin)
style.css        Giao diện chung (màu, font, bản điện thoại)
data.js          DỮ LIỆU MẪU: tin tức, trận đấu, câu hỏi quiz, đội bóng
common.js        Dùng chung: menu, chân trang, lưu trữ, tên fan
home.js / news.js / match.js / community.js / quiz.js / ranking.js   Code các trang giữa kì
firebase-config.js  ★ Cấu hình Firebase của nhóm (ĐIỀN VÀO – xem mục Cài đặt)
online.js        ★ Kết nối Firebase: đăng nhập Google, đọc/ghi Firestore
scoring.js       ★ Luật tính điểm & bảng xếp hạng
predict.js / admin.js / home-online.js   ★ Code trang Dự đoán, Admin, Trang chủ online
firestore.rules  ★ Luật bảo mật & phân quyền (dán vào Firebase)
api/ai-preview.js   ★ AI nhận định trận (chạy trên máy chủ Vercel, gọi Gemini)
docs/specs/du-doan-ty-so/   ★ Spec: requirements.md, design.md, tasks.md
```

## 2. Tính năng & file tương ứng (dùng để chia phần demo)

| Tính năng | Loại | Trang | File chính | Demo gì trong video |
|---|---|---|---|---|
| Trang chủ + menu chung | – | index.html | `home.js`, `common.js`, `style.css` | Banner, tin nổi bật, trận đáng chú ý, 4 nút khám phá, menu ☰ trên điện thoại |
| News feed | Must-have | news.html | `news.js` | Lọc chuyên mục, gõ tìm "Arsenal", bấm đọc 1 bài, quay lại |
| Match Center | Must-have | match.html | `match.js` | Lọc Đã đá / Sắp đá / theo đội, mở chi tiết trận MU–LIV: diễn biến, thống kê |
| Bình chọn & dự đoán | Nice-to-have | match.html | `match.js` | Bình chọn cầu thủ xuất sắc (+2đ), dự đoán tỉ số trận sắp đá (+5đ) |
| Fan Community | Must-have | community.html | `community.js` | Đăng bài, thích, bình luận, lọc chủ đề, xoá bài của mình, F5 vẫn còn |
| Football Quiz | Nice-to-have | quiz.html | `quiz.js` | Chọn đáp án → Kiểm tra, dùng gợi ý, xem kết quả cuối |
| Fan Ranking | Nice-to-have | quiz.html + trang chủ | `ranking.js` | Lưu điểm, thấy tên mình nhảy hạng, điểm trên góc phải menu tăng |
| Dữ liệu mẫu | – | tất cả | `data.js` | Sửa 1 tin/1 câu hỏi trong data.js → web đổi theo |

> **Lưu ý:** Mỗi bạn phải demo phần mình làm. Nhóm chốt ai phụ trách dòng nào trong bảng trên, rồi **mỗi bạn đọc kỹ file của mình** để giải thích được code chạy thế nào khi thầy/cô vấn đáp.

## 3. Chạy thử trên máy

Cách nhanh nhất: mở file `index.html` bằng Chrome (nhấp đúp).
Nếu dùng VS Code: cài extension **Live Server** → chuột phải `index.html` → *Open with Live Server*.

## 4. Đưa web lên mạng bằng Vercel (link dạng `ten-du-an.vercel.app`)

**Bước 1. Đưa code lên GitHub** (cũng dùng làm nơi lưu source code)
1. Vào https://github.com → đăng nhập/đăng ký.
2. Bấm **New repository** → đặt tên `football-fan-zone` → chọn **Public** → **Create repository**.
3. Bấm **uploading an existing file** → chọn **tất cả 15 file** trong thư mục (Cmd+A / Ctrl+A) kéo vào → **Commit changes**.

**Bước 2. Triển khai trên Vercel**
1. Vào https://vercel.com → **Sign Up** → chọn **Continue with GitHub**.
2. Bấm **Add New… → Project** → chọn repo `football-fan-zone` → **Import**.
3. *Framework Preset* để **Other**, không cần sửa gì thêm → **Deploy**.
4. Chờ khoảng 30 giây → nhận link `football-fan-zone.vercel.app` (hoặc tên tương tự nếu trùng).

**Bước 3. Kiểm tra (bắt buộc theo hướng dẫn nộp bài)**
- Mở link trong **cửa sổ ẩn danh** (Ctrl+Shift+N) và trên **điện thoại**.
- Bấm thử tất cả tính năng sẽ demo trong video, trên chính link này.

**Sửa code sau khi đã deploy:** sửa file trên GitHub (bấm biểu tượng ✏️) → Commit → Vercel tự cập nhật sau khoảng 30 giây.

**Phương án dự phòng:** vào https://app.netlify.com/drop → kéo thả thư mục `football-fan-zone` → có link ngay.

## 4b. ★ CÀI ĐẶT CUỐI KÌ (Firebase + AI) — làm 1 lần, khoảng 20 phút

### Bước A. Tạo Firebase (Task T1 – Khoa)
1. Vào https://console.firebase.google.com → **Create a project** → tên `football-fan-zone` → tắt Google Analytics → **Create**.
2. Menu trái **Build → Authentication → Get started** → tab **Sign-in method** → chọn **Google** → bật **Enable** → chọn email hỗ trợ → **Save**.
3. Vẫn ở Authentication → tab **Settings → Authorized domains → Add domain** → nhập `football-fan-zone.vercel.app` → **Add**.  *(thiếu bước này sẽ không đăng nhập được trên web)*
4. Menu trái **Build → Firestore Database → Create database** → chọn vị trí `asia-southeast1 (Singapore)` → **Start in production mode** → **Create**.
5. ⚙️ **Project settings → General** → kéo xuống **Your apps** → bấm biểu tượng **</>** (Web) → đặt tên `ffz` → **Register app** → copy các giá trị trong `firebaseConfig` dán vào file **`firebase-config.js`**, và ghi email Google của admin vào `ADMIN_EMAILS`.

### Bước B. Dán luật bảo mật (Task T3 – Khoa)
1. Mở file `firestore.rules`, sửa `'email.cua.khoa@gmail.com'` thành **đúng email admin** (giống trong `firebase-config.js`).
2. Firebase → **Firestore Database → tab Rules** → xoá hết nội dung cũ → dán toàn bộ `firestore.rules` → **Publish**.

### Bước C. AI nhận định (Task T11 – Nguyên)
1. Vào https://aistudio.google.com → **Get API key → Create API key** → copy key. *(Google AI Studio yêu cầu tài khoản từ 18 tuổi — nhờ thầy hoặc phụ huynh tạo key nếu cần.)*
2. **Không dán key vào code.** Vào Vercel → project `football-fan-zone` → **Settings → Environment Variables** → Key: `GEMINI_API_KEY`, Value: dán key → **Save**.
3. Vercel → tab **Deployments** → bản mới nhất → **⋯ → Redeploy** (biến môi trường chỉ có hiệu lực sau khi deploy lại).

### Bước D. Đưa code lên GitHub
Dùng **Google Chrome** (Safari không kéo thả được thư mục): repo → **Add file → Upload files** → kéo toàn bộ nội dung thư mục (kể cả 2 thư mục `api` và `docs`) vào → **Commit changes**. File trùng tên sẽ được thay bằng bản mới. Vercel tự deploy sau khoảng 30 giây.

### Bước E. Thử ngay (Task T13–T15)
1. Mở `football-fan-zone.vercel.app/admin.html` → đăng nhập bằng tài khoản admin → bấm **⚡ Tạo nhanh 4 trận mẫu cuối tuần**.
2. Mở trang **Dự đoán** bằng tài khoản khác (cửa sổ ẩn danh) → dự đoán vài trận → bấm **🤖 AI nhận định**.
3. Quay lại trang Admin → nhập tỉ số → **Chốt kết quả** → trang Dự đoán bên kia tự cộng điểm, bảng xếp hạng đổi ngay.
4. Kiểm tra phân quyền: đăng nhập tài khoản thường vào `admin.html` → phải thấy "Bạn không có quyền".

## 5. Link Drive source code

Tải file `football-fan-zone.zip` lên Google Drive → Chia sẻ → **Bất kỳ ai có đường liên kết** → Người xem → copy link nộp.

## 6. Sửa nội dung

Mọi nội dung nằm trong `js/data.js`:
- **Thêm tin:** chép một khối `{ id: ..., title: ..., ... }` trong `news`, đổi `id` thành số mới.
- **Thêm câu quiz:** chép một khối trong `quiz`. `answer` là vị trí đáp án đúng: 0 = A, 1 = B, 2 = C, 3 = D.
- **Dùng ảnh thật:** upload ảnh lên cùng chỗ với các file khác, rồi ghi `image: "ten-anh.jpg"` (tên file viết thường, không dấu, không khoảng trắng, vì Vercel phân biệt chữ hoa/thường).

## 7. Cách lưu dữ liệu (để trả lời khi vấn đáp)

- **Online (Firebase Firestore):** trận đấu, dự đoán, hồ sơ fan → mọi máy thấy như nhau, bảng xếp hạng chung, cập nhật trực tiếp.
- **Phân quyền:** chỉ email admin được thêm trận/chốt tỉ số; dự đoán bị khoá khi trận bắt đầu. Cả hai được kiểm tra trên **máy chủ** bằng `firestore.rules`, không lách được bằng cách sửa code trên trình duyệt.
- **Điểm không lưu sẵn** mà tính lại mỗi lần từ dự đoán + kết quả (`scoring.js`) → admin sửa kết quả nhầm thì điểm tự đúng lại.
- **AI:** trình duyệt gọi `/api/ai-preview` trên Vercel; hàm này giữ API key bí mật và gọi Gemini.
- **Vẫn trên trình duyệt (localStorage):** bài Cộng đồng, điểm Quiz, bình chọn MOTM (phần giữa kì).

## 8. Gợi ý kịch bản video (tối đa 8 phút)

| Phần | Thời lượng | Nội dung |
|---|---|---|
| Mở đầu | ~45 giây | Cả nhóm chào. Nêu: nhóm Football Fan Zone, lớp 12.2, người dùng mục tiêu là học sinh/fan bóng đá muốn xem tin, tỉ số và giao lưu ở một nơi gọn gàng, không rối như các trang lớn. |
| Từng thành viên | ~1 phút/bạn | Họ tên + vai trò → mình làm trang/tính năng nào → demo trên link Vercel → **1 điều AI giúp được + 1 chỗ AI làm sai mà mình đã phát hiện và sửa** (tự ghi lại trong lúc làm, đừng bịa). |
| Luồng chính | ~1 phút | Trang chủ → bấm tin nổi bật đọc bài → sang Trận đấu xem MU 2–1 LIV, bình chọn MOTM → dự đoán trận sắp đá → sang Cộng đồng đăng bình luận → sang Quiz chơi và lưu điểm → thấy tên mình trên BXH. |
| Kết | ~45 giây | Hạn chế + kế hoạch cuối kì (xem mục 9), cảm ơn. |

## 9. Đã nâng cấp ở cuối kì & hạn chế còn lại

- ✅ Dự đoán lưu online, bảng xếp hạng chung giữa bạn bè, tự chấm điểm.
- ✅ Đăng nhập Google, phân quyền admin, AI nhận định trận.
- Còn lại: tin tức & kết quả ở trang Tin tức/Trận đấu vẫn là dữ liệu mẫu; bài Cộng đồng vẫn lưu trên từng máy; admin nhập lịch/tỉ số bằng tay.

## 10. Checklist trước khi nộp

- [ ] Link Vercel mở được trong cửa sổ ẩn danh và trên điện thoại
- [ ] Mọi tính năng demo trong video chạy trên đúng link đã nộp
- [ ] Video ≤ 8 phút, đủ 5 bạn hiện mặt và tự nói, mp4 ≥ 720p
- [ ] Tên video: `12.2_N?_FootballFanZone` (điền số nhóm)
- [ ] Link video & link Drive source code mở được khi chưa đăng nhập
- [ ] Bảng nộp bài mục C: đủ họ tên, nhiệm vụ, mốc thời gian nói trong video
