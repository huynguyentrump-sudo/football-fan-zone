/* =========================================================
   admin.js — TRANG QUẢN LÝ TRẬN (chỉ ADMIN)  (Task T7 – Khoa)
   Thêm trận · chốt / sửa tỉ số · xoá trận
   Quyền thật sự được kiểm tra bởi firestore.rules (máy chủ).
   ========================================================= */

import * as O from "./online.js";

const $ = id => document.getElementById(id);
const esc = s => FFZ.escapeHTML(s == null ? "" : s);
const state = { user: null, matches: [], preds: [], started: false };

document.addEventListener("DOMContentLoaded", start);

async function start() {
  if (!O.isConfigured) {
    $("adminBox").innerHTML = `<div class="note warn">Chưa kết nối Firebase. Điền <code>firebase-config.js</code> theo README trước.</div>`;
    return;
  }
  await O.initFirebase();
  O.watchUser(user => { state.user = user; render(); });
}

function render() {
  const u = state.user;
  if (!u) {
    $("adminBox").innerHTML = `
      <div class="auth-out"><div class="grow"><b>Đăng nhập bằng tài khoản admin</b></div>
      <button class="btn" id="loginBtn">Đăng nhập bằng Google</button></div>`;
    $("loginBtn").onclick = () => O.signIn().catch(e => FFZ.toast(O.errorText(e)));
    $("adminTools").classList.add("hidden");
    return;
  }
  if (!O.isAdmin(u)) {
    $("adminBox").innerHTML = `
      <div class="auth-out"><div class="grow"><b>⛔ Bạn không có quyền quản lý</b>
      <div class="muted" style="font-size:14px">Tài khoản ${esc(u.email)} không nằm trong danh sách admin.</div></div>
      <button class="btn ghost" id="logoutBtn">Đăng xuất</button></div>`;
    $("logoutBtn").onclick = () => O.signOutUser();
    $("adminTools").classList.add("hidden");
    return;
  }
  $("adminBox").innerHTML = `
    <div class="auth-in"><div class="grow"><b>${esc(u.displayName)}</b> <span class="tag dark">ADMIN</span>
    <div class="muted" style="font-size:13px">${esc(u.email)}</div></div>
    <a class="btn ghost" href="predict.html">← Trang Dự đoán</a>
    <button class="btn ghost" id="logoutBtn">Đăng xuất</button></div>`;
  $("logoutBtn").onclick = () => O.signOutUser();
  $("adminTools").classList.remove("hidden");
  if (!state.started) {
    state.started = true;
    setupForm();
    O.watchMatches(m => { state.matches = m; renderList(); }, e => FFZ.toast(O.errorText(e)));
    O.watchPredictions(p => { state.preds = p; renderList(); }, e => FFZ.toast(O.errorText(e)));
  }
}

/* ---------- THÊM TRẬN ---------- */
function setupForm() {
  const opts = Object.entries(FFZ_DATA.teams).map(([c, t]) => `<option value="${c}">${t.name} (${c})</option>`).join("");
  $("fHome").innerHTML = opts; $("fAway").innerHTML = opts;
  $("fAway").selectedIndex = 1;
  // Mặc định: 3 ngày sau, 22:00
  const d = new Date(Date.now() + 3 * 86400000);
  $("fDate").value = d.toISOString().slice(0, 10);
  $("fTime").value = "22:00";

  $("matchForm").onsubmit = async e => {
    e.preventDefault();
    const home = $("fHome").value, away = $("fAway").value;
    if (home === away) { FFZ.toast("Đội nhà và đội khách phải khác nhau"); return; }
    const kickoff = new Date(`${$("fDate").value}T${$("fTime").value}`);
    if (isNaN(kickoff)) { FFZ.toast("Ngày giờ không hợp lệ"); return; }
    try {
      await O.addMatch({ home, away, kickoff, round: $("fRound").value });
      FFZ.toast(`Đã thêm ${home} – ${away}`);
    } catch (err) { FFZ.toast(O.errorText(err)); }
  };

  // Tạo nhanh 4 trận mẫu cho cuối tuần tới (để demo)
  $("seedBtn").onclick = async () => {
    const sat = new Date(); sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7 || 7)); sat.setHours(22, 0, 0, 0);
    const at = (dayAdd, h, m) => { const d = new Date(sat); d.setDate(d.getDate() + dayAdd); d.setHours(h, m); return d; };
    const sample = [["LIV", "MCI", at(0, 19, 30)], ["CHE", "MU", at(0, 22, 0)], ["TOT", "NEW", at(1, 21, 0)], ["ARS", "AVL", at(1, 23, 30)]];
    try {
      await Promise.all(sample.map(([home, away, kickoff]) => O.addMatch({ home, away, kickoff, round: $("fRound").value })));
      FFZ.toast("Đã thêm 4 trận mẫu");
    } catch (err) { FFZ.toast(O.errorText(err)); }
  };
}

/* ---------- DANH SÁCH TRẬN ---------- */
function renderList() {
  const box = $("adminList");
  if (!state.matches.length) { box.innerHTML = `<div class="card empty">Chưa có trận nào.</div>`; return; }
  const list = [...state.matches].sort((a, b) => (a.status === b.status ? 0 : a.status === "upcoming" ? -1 : 1) || a.kickoff - b.kickoff);
  box.innerHTML = list.map(m => {
    const n = state.preds.filter(p => p.matchId === m.id).length;
    const started = m.kickoff <= Date.now();
    const s = m.score || ["", ""];
    return `
    <div class="card admin-row" data-id="${m.id}">
      <div class="admin-match">
        ${O.badge(m.home)} <b>${esc(m.home)}</b> <span class="muted">vs</span> <b>${esc(m.away)}</b> ${O.badge(m.away)}
        <span class="muted" style="font-size:13px">· ${O.fmtKickoff(m.kickoff)}${m.round ? ` · Vòng ${m.round}` : ""} · ${n} lượt đoán</span>
      </div>
      <div class="admin-actions">
        ${m.status === "ft" ? `<span class="status ft">FT ${s[0]}–${s[1]}</span>` : started ? `<span class="status ft">ĐANG ĐÁ / CHỜ KẾT QUẢ</span>` : `<span class="status up">SẮP ĐÁ</span>`}
        <input type="number" min="0" max="20" class="sc" data-side="h" value="${s[0]}" aria-label="Bàn đội nhà">
        <span class="dash">–</span>
        <input type="number" min="0" max="20" class="sc" data-side="a" value="${s[1]}" aria-label="Bàn đội khách">
        <button class="btn" data-act="result">${m.status === "ft" ? "Sửa kết quả" : "Chốt kết quả"}</button>
        <button class="act del" data-act="delete">🗑 Xoá</button>
      </div>
    </div>`;
  }).join("");
}

document.addEventListener("click", async e => {
  const btn = e.target.closest("[data-act]");
  const row = btn && btn.closest(".admin-row");
  if (!row) return;
  const m = state.matches.find(x => x.id === row.dataset.id);
  if (btn.dataset.act === "result") {
    const h = row.querySelector('[data-side="h"]').value.trim(), a = row.querySelector('[data-side="a"]').value.trim();
    const ok = v => /^\d{1,2}$/.test(v) && Number(v) <= 20;
    if (!ok(h) || !ok(a)) { FFZ.toast("Nhập tỉ số từ 0 đến 20"); return; }
    if (m.kickoff > Date.now() && !btn.dataset.confirm) {
      btn.dataset.confirm = "1"; btn.textContent = "Trận chưa đá! Bấm lần nữa để chốt";
      return;
    }
    try { await O.setResult(m.id, Number(h), Number(a)); FFZ.toast(`Đã chốt ${m.home} ${h}–${a} ${m.away}`); }
    catch (err) { FFZ.toast(O.errorText(err)); }
  } else if (btn.dataset.act === "delete") {
    if (!btn.dataset.confirm) { btn.dataset.confirm = "1"; btn.textContent = "Bấm lần nữa để xoá"; return; }
    try { await O.deleteMatch(m.id); FFZ.toast("Đã xoá trận và các dự đoán của trận"); }
    catch (err) { FFZ.toast(O.errorText(err)); }
  }
});
