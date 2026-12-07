/* =========================================================
   firebase-config.js — CẤU HÌNH FIREBASE CỦA NHÓM  (Task T1 – Khoa)
   ---------------------------------------------------------
   1. Vào https://console.firebase.google.com → mở project của nhóm
   2. ⚙️ Project settings → General → "Your apps" → app Web (</>)
   3. Copy các giá trị trong firebaseConfig dán vào bên dưới
   (Các giá trị này được phép công khai; bảo mật nằm ở firestore.rules.)

   Khi còn để trống: trang Dự đoán hiện hướng dẫn, các trang khác vẫn chạy bình thường.
   ========================================================= */

export const firebaseConfig = {
  apiKey: "AIzaSyBRgkjPmTHHdV8uGvHfu7_rO_lL7CI3f3o",
  authDomain: "footballfanzone-3199e.firebaseapp.com",
  projectId: "footballfanzone-3199e",
  storageBucket: "footballfanzone-3199e.firebasestorage.app",
  messagingSenderId: "53492654047",
  appId: "1:53492654047:web:2eb1385ef20e37a2a82e6a"
};

/* Email Google của ADMIN (được thêm trận, nhập tỉ số).
   Nhớ ghi ĐÚNG các email này vào hàm isAdmin() trong firestore.rules —
   danh sách ở đây chỉ để hiện/ẩn giao diện, luật trong firestore.rules mới là chốt chặn thật. */
export const ADMIN_EMAILS = [
  "huynguyentrump@gmail.com"
];
