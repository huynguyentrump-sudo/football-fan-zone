/* =========================================================
   online.js — KẾT NỐI FIREBASE (đăng nhập + cơ sở dữ liệu online)
   Dùng chung cho predict.html, admin.html, trang chủ.
   Firebase SDK tải từ CDN chính thức của Google, không cần cài đặt.
   ========================================================= */

import { firebaseConfig, ADMIN_EMAILS } from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/10.12.2";
export const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let auth, db, A, F; // A = hàm của Auth, F = hàm của Firestore
let ready = null;

// Chỉ tải Firebase khi đã cấu hình → web vẫn chạy khi chưa có Firebase
export function initFirebase() {
  if (!isConfigured) return Promise.resolve(false);
  if (!ready) {
    ready = Promise.all([
      import(`${SDK}/firebase-app.js`),
      import(`${SDK}/firebase-auth.js`),
      import(`${SDK}/firebase-firestore.js`)
    ]).then(([appMod, authMod, fsMod]) => {
      const app = appMod.initializeApp(firebaseConfig);
      A = authMod; F = fsMod;
      auth = A.getAuth(app);
      db = F.getFirestore(app);
      return true;
    });
  }
  return ready;
}

/* ---------- ĐĂNG NHẬP ---------- */
export function isAdmin(user) {
  return Boolean(user && user.email &&
    ADMIN_EMAILS.map(e => e.trim().toLowerCase()).includes(user.email.toLowerCase()));
}

// cb(user | null) mỗi khi đăng nhập/đăng xuất
export function watchUser(cb) {
  return A.onAuthStateChanged(auth, async user => {
    if (user) {
      // Lưu hồ sơ ngắn gọn để hiện tên/ảnh
      try {
        await F.setDoc(F.doc(db, "users", user.uid), {
          name: user.displayName || "Fan", photo: user.photoURL || "", updatedAt: F.serverTimestamp()
        });
      } catch (e) { console.warn("Không lưu được hồ sơ:", e.code); }
    }
    cb(user);
  });
}

export async function signIn() {
  const provider = new A.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    await A.signInWithPopup(auth, provider);
  } catch (e) {
    // Trình duyệt chặn cửa sổ bật lên (hay gặp trên điện thoại) → chuyển trang để đăng nhập
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") {
      await A.signInWithRedirect(auth, provider);
    } else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") {
      throw e;
    }
  }
}

export function signOutUser() { return A.signOut(auth); }

/* ---------- TRẬN ĐẤU ---------- */
function toMatch(d) {
  const x = d.data();
  return { id: d.id, ...x, kickoff: x.kickoff && x.kickoff.toDate ? x.kickoff.toDate() : new Date(x.kickoff) };
}

// cb([trận]) — cập nhật trực tiếp, sắp theo giờ đá
export function watchMatches(cb, onError) {
  return F.onSnapshot(F.collection(db, "matches"), snap => {
    cb(snap.docs.map(toMatch).sort((a, b) => a.kickoff - b.kickoff));
  }, onError);
}

export function addMatch({ home, away, kickoff, round }) {
  return F.addDoc(F.collection(db, "matches"), {
    home, away, round: Number(round) || 0,
    kickoff: F.Timestamp.fromDate(kickoff), status: "upcoming", score: null
  });
}

export function setResult(matchId, h, a) {
  return F.updateDoc(F.doc(db, "matches", matchId), { status: "ft", score: [h, a] });
}

export async function deleteMatch(matchId) {
  const preds = await F.getDocs(F.query(F.collection(db, "predictions"), F.where("matchId", "==", matchId)));
  await Promise.all(preds.docs.map(d => F.deleteDoc(d.ref)));
  await F.deleteDoc(F.doc(db, "matches", matchId));
}

/* ---------- DỰ ĐOÁN ---------- */
export function watchPredictions(cb, onError) {
  return F.onSnapshot(F.collection(db, "predictions"), snap => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, onError);
}

// ID = matchId_uid → mỗi người chỉ có 1 dự đoán/trận, lưu lại là sửa
export function savePrediction(user, matchId, h, a) {
  return F.setDoc(F.doc(db, "predictions", `${matchId}_${user.uid}`), {
    matchId, uid: user.uid,
    name: user.displayName || "Fan", photo: user.photoURL || "",
    home: h, away: a, updatedAt: F.serverTimestamp()
  });
}

/* ---------- TIỆN ÍCH HIỂN THỊ ---------- */
export function teamName(code) {
  const t = FFZ_DATA.teams[code];
  return t ? t.name : code;
}
export function badge(code, size) {
  return FFZ_DATA.teams[code] ? FFZ.teamBadge(code, size)
    : `<span class="badge ${size || ""}" style="background:#111827;color:#fff">${FFZ.escapeHTML(code)}</span>`;
}
export function fmtKickoff(d) {
  const thu = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d.getDay()];
  const p = n => String(n).padStart(2, "0");
  return `${thu} ${p(d.getDate())}/${p(d.getMonth() + 1)} · ${p(d.getHours())}:${p(d.getMinutes())}`;
}
export function countdown(d) {
  const s = Math.floor((d - Date.now()) / 1000);
  if (s <= 0) return null;
  const day = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return day ? `còn ${day} ngày ${h} giờ` : h ? `còn ${h} giờ ${m} phút` : `còn ${m} phút`;
}
export function errorText(e) {
  const code = e && e.code || "";
  if (code.includes("permission-denied")) return "Bị từ chối: trận đã khoá hoặc bạn không có quyền.";
  if (code.includes("unavailable") || code.includes("network")) return "Mất kết nối mạng, thử lại nhé.";
  if (code.includes("unauthorized-domain")) return "Tên miền này chưa được thêm vào Firebase (Authorized domains).";
  return "Có lỗi xảy ra: " + (code || (e && e.message) || "không rõ");
}
