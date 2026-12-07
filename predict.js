/* =========================================================
   predict.js — TRANG DỰ ĐOÁN ONLINE
   T5, T6 (Hiển): trận sắp đá, ô dự đoán, khoá giờ đá, tỉ lệ fan
   T8, T9 (Tâm):  mục Đã có kết quả, bảng xếp hạng
   T12 (Nguyên):  nút AI nhận định
   ========================================================= */

import * as O from "./online.js";
import { scorePrediction, buildLeaderboard, fanSplit, POINTS } from "./scoring.js";

const $ = id => document.getElementById(id);
const esc = s => FFZ.escapeHTML(s == null ? "" : s);

const state = { user: null, admin: false, matches: [], preds: [], loaded: false };
const drafts = {};   // số đang gõ dở, để không bị mất khi dữ liệu cập nhật
const ai = {};       // trạng thái AI nhận định theo trận

document.addEventListener("DOMContentLoaded", start);

async function start() {
  if (!O.isConfigured) { renderSetupNotice(); return; }
  try {
    await O.initFirebase();
  } catch (e) {
    $("authBox").innerHTML = `<div class="note warn">Không tải được Firebase. Kiểm tra mạng rồi tải lại trang.</div>`;
    return;
  }
  O.watchUser(user => { state.user = user; state.admin = O.isAdmin(user); renderAuth(); renderAll(); });
  O.watchMatches(m => { state.matches = m; state.loaded = true; renderAll(); }, showDbError);
  O.watchPredictions(p => { state.preds = p; renderAll(); }, showDbError);
  setInterval(renderUpcoming, 30000); // cập nhật đếm ngược / khoá giờ đá
}

function renderSetupNotice() {
  $("authBox").innerHTML = `
    <div class="note warn">
      <b>Chưa kết nối Firebase.</b> Nhóm cần điền <code>firebase-config.js</code> theo hướng dẫn trong README (mục Cài đặt Firebase).
      Các trang khác của website vẫn hoạt động bình thường.
    </div>`;
  ["upcomingList", "resultList", "rankTable"].forEach(id => $(id).innerHTML = `<div class="empty">Chưa có dữ liệu online.</div>`);
}

function showDbError(e) {
  console.error(e);
  FFZ.toast(O.errorText(e));
}

/* ---------- ĐĂNG NHẬP ---------- */
function renderAuth() {
  const u = state.user;
  $("authBox").innerHTML = u ? `
    <div class="auth-in">
      ${u.photoURL ? `<img class="avatar-img" src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<div class="avatar" style="background:#22C55E">${esc((u.displayName || "F")[0])}</div>`}
      <div class="grow"><b>${esc(u.displayName || "Fan")}</b>${state.admin ? ` <span class="tag dark">ADMIN</span>` : ""}
        <div class="muted" style="font-size:13px">${esc(u.email || "")}</div></div>
      ${state.admin ? `<a class="btn dark" href="admin.html">⚙️ Quản lý trận</a>` : ""}
      <button class="btn ghost" id="logoutBtn">Đăng xuất</button>
    </div>` : `
    <div class="auth-out">
      <div class="grow"><b>Đăng nhập để dự đoán và có tên trên bảng xếp hạng</b>
        <div class="muted" style="font-size:14px">Chưa đăng nhập vẫn xem được trận và bảng xếp hạng.</div></div>
      <button class="btn" id="loginBtn"><span class="g-logo">G</span> Đăng nhập bằng Google</button>
    </div>`;
  if (u) $("logoutBtn").onclick = () => O.signOutUser();
  else $("loginBtn").onclick = async () => {
    try { await O.signIn(); } catch (e) { FFZ.toast(O.errorText(e)); }
  };
}

/* ---------- VẼ LẠI TOÀN TRANG ---------- */
function renderAll() {
  renderUpcoming();
  renderResults();
  renderRanking();
}

function myPred(matchId) {
  return state.user && state.preds.find(p => p.matchId === matchId && p.uid === state.user.uid);
}

/* ---------- TRẬN SẮP ĐÁ (T5, T6, T12) ---------- */
function renderUpcoming() {
  const box = $("upcomingList");
  if (!state.loaded) { box.innerHTML = `<div class="empty">Đang tải…</div>`; return; }
  // Giữ lại ô đang gõ để vẽ lại không làm mất con trỏ
  const active = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.inp : null;

  const list = state.matches.filter(m => m.status === "upcoming");
  if (!list.length) {
    box.innerHTML = `<div class="empty">Chưa có trận nào sắp đá. ${state.admin ? `<a href="admin.html" style="color:#15803D;font-weight:700">Thêm trận →</a>` : "Admin sẽ cập nhật sớm!"}</div>`;
    return;
  }
  box.innerHTML = list.map(m => {
    const mine = myPred(m.id);
    const left = O.countdown(m.kickoff);
    const locked = !left;
    const split = fanSplit(state.preds, m.id);
    const d = drafts[m.id] || {};
    const vh = d.h ?? (mine ? mine.home : ""), va = d.a ?? (mine ? mine.away : "");
    const canEdit = state.user && !locked;
    const a = ai[m.id];
    return `
    <div class="card pcard" data-id="${m.id}">
      <div class="pcard-top">
        <span class="muted">${m.round ? `Vòng ${m.round} · ` : ""}${O.fmtKickoff(m.kickoff)}</span>
        ${locked ? `<span class="status ft">🔒 ĐÃ KHOÁ</span>` : `<span class="status up">⏳ ${left}</span>`}
      </div>
      <div class="pcard-row">
        <div class="pteam">${O.badge(m.home, "lg")}<b>${esc(O.teamName(m.home))}</b></div>
        <div class="pinputs">
          <input type="number" min="0" max="20" inputmode="numeric" data-inp="${m.id}-h" value="${vh}" ${canEdit ? "" : "disabled"} aria-label="Bàn thắng ${esc(O.teamName(m.home))}">
          <span class="dash">–</span>
          <input type="number" min="0" max="20" inputmode="numeric" data-inp="${m.id}-a" value="${va}" ${canEdit ? "" : "disabled"} aria-label="Bàn thắng ${esc(O.teamName(m.away))}">
        </div>
        <div class="pteam">${O.badge(m.away, "lg")}<b>${esc(O.teamName(m.away))}</b></div>
      </div>
      <div class="pcard-actions">
        ${!state.user ? `<span class="muted">Đăng nhập để dự đoán</span>`
          : locked ? `<span class="muted">${mine ? `Bạn đã đoán <b>${mine.home}–${mine.away}</b>` : "Bạn chưa dự đoán trận này"}</span>`
          : `<button class="btn" data-save="${m.id}">${mine ? "Cập nhật dự đoán" : "Lưu dự đoán"}</button>
             ${mine ? `<span class="pred-flag">✓ Đã lưu ${mine.home}–${mine.away}</span>` : ""}`}
        <button class="btn ghost" data-ai="${m.id}" ${a && a.status === "loading" ? "disabled" : ""}>🤖 AI nhận định</button>
      </div>
      ${a ? `<div class="ai-box ${a.status}">${a.status === "loading" ? "AI đang phân tích phong độ hai đội…"
             : a.status === "err" ? esc(a.text) : `${esc(a.text)}<div class="ai-note">Nhận định do AI (Gemini) tạo, có thể chưa chính xác.</div>`}</div>` : ""}
      <div class="fan-split">
        <div class="muted" style="font-size:13px;margin-bottom:4px">${split.total} lượt dự đoán</div>
        ${split.total ? `
        <div class="fanbar">
          <div style="width:${split.home}%;background:${teamColor(m.home)}">${split.home}%</div>
          <div style="width:${split.draw}%;background:#6B7280">${split.draw}%</div>
          <div style="width:${split.away}%;background:${teamColor(m.away)}">${split.away}%</div>
        </div>
        <div class="fanbar-legend"><span>${m.home} thắng</span><span>Hoà</span><span>${m.away} thắng</span></div>` : ""}
      </div>
    </div>`;
  }).join("");

  if (active) {
    const el = box.querySelector(`[data-inp="${active}"]`);
    if (el && !el.disabled) { el.focus(); const v = el.value; el.value = ""; el.value = v; }
  }
}

function teamColor(code) {
  const t = FFZ_DATA.teams[code];
  return t ? t.color : "#111827";
}

// Gõ số → nhớ vào drafts
document.addEventListener("input", e => {
  const key = e.target.dataset && e.target.dataset.inp;
  if (!key) return;
  const [id, side] = key.split("-");
  drafts[id] = drafts[id] || {};
  drafts[id][side] = e.target.value;
});

document.addEventListener("click", async e => {
  const saveId = e.target.closest("[data-save]")?.dataset.save;
  if (saveId) return save(saveId);
  const aiId = e.target.closest("[data-ai]")?.dataset.ai;
  if (aiId) return aiPreview(aiId);
});

async function save(matchId) {
  const m = state.matches.find(x => x.id === matchId);
  const card = document.querySelector(`.pcard[data-id="${matchId}"]`);
  const h = card.querySelector(`[data-inp="${matchId}-h"]`).value.trim();
  const a = card.querySelector(`[data-inp="${matchId}-a"]`).value.trim();
  const ok = v => /^\d{1,2}$/.test(v) && Number(v) <= 20;
  if (!ok(h) || !ok(a)) { FFZ.toast("Nhập số bàn từ 0 đến 20 cho cả hai đội"); return; }
  if (!O.countdown(m.kickoff)) { FFZ.toast("Trận đã bắt đầu, không dự đoán được nữa"); renderUpcoming(); return; }
  const btn = card.querySelector("[data-save]");
  btn.disabled = true; btn.textContent = "Đang lưu…";
  try {
    await O.savePrediction(state.user, matchId, Number(h), Number(a));
    delete drafts[matchId];
    FFZ.toast(`Đã lưu: ${m.home} ${h}–${a} ${m.away}`);
  } catch (err) {
    FFZ.toast(O.errorText(err));
    btn.disabled = false; btn.textContent = "Lưu dự đoán";
  }
}

/* ---------- AI NHẬN ĐỊNH (T12) ---------- */
async function aiPreview(matchId) {
  const m = state.matches.find(x => x.id === matchId);
  const key = "ffz_ai_" + matchId;
  let cached = null;
  try { cached = sessionStorage.getItem(key); } catch (e) { /* bỏ qua */ }
  if (cached) { ai[matchId] = { status: "ok", text: cached }; renderUpcoming(); return; }

  ai[matchId] = { status: "loading" }; renderUpcoming();
  try {
    const q = new URLSearchParams({ home: O.teamName(m.home), away: O.teamName(m.away), date: m.kickoff.toISOString().slice(0, 10) });
    const res = await fetch("/api/ai-preview?" + q);
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.text) throw new Error(data.error || "AI lỗi");
    ai[matchId] = { status: "ok", text: data.text };
    try { sessionStorage.setItem(key, data.text); } catch (e) { /* bỏ qua */ }
  } catch (err) {
    ai[matchId] = { status: "err", text: "AI đang bận hoặc chưa được cài đặt, thử lại sau nhé." };
  }
  renderUpcoming();
}

/* ---------- ĐÃ CÓ KẾT QUẢ (T8) ---------- */
function renderResults() {
  const box = $("resultList");
  const list = state.matches.filter(m => m.status === "ft" && Array.isArray(m.score)).sort((a, b) => b.kickoff - a.kickoff);
  if (!list.length) { box.innerHTML = `<div class="empty">Chưa có trận nào có kết quả.</div>`; return; }
  box.innerHTML = list.map(m => {
    const mine = myPred(m.id);
    const pts = mine ? scorePrediction([mine.home, mine.away], m.score) : null;
    const all = state.preds.filter(p => p.matchId === m.id);
    const exact = all.filter(p => scorePrediction([p.home, p.away], m.score) === POINTS.exact).length;
    return `
    <div class="card match-row result-row">
      <div class="team">${O.badge(m.home)}<span>${esc(m.home)}</span></div>
      <div class="center"><span class="status ft">FT</span><div class="score">${m.score[0]} – ${m.score[1]}</div>
        <small>${O.fmtKickoff(m.kickoff)}</small></div>
      <div class="team away"><span>${esc(m.away)}</span>${O.badge(m.away)}</div>
      <div class="result-foot">
        <span>${state.user ? (mine ? `Bạn đoán <b>${mine.home}–${mine.away}</b> → <span class="pts p${pts}">+${pts} điểm</span>` : `<span class="muted">Bạn không dự đoán trận này</span>`) : ""}</span>
        <span class="muted">${all.length} lượt đoán · ${exact} người đúng tỉ số</span>
      </div>
    </div>`;
  }).join("");
}

/* ---------- BẢNG XẾP HẠNG (T9) ---------- */
function renderRanking() {
  const box = $("rankTable");
  const rows = buildLeaderboard(state.preds, state.matches);
  if (!rows.length) { box.innerHTML = `<div class="empty">Bảng xếp hạng sẽ có khi admin nhập kết quả trận đầu tiên.</div>`; return; }
  const me = state.user && state.user.uid;
  const medal = r => ["🥇", "🥈", "🥉"][r - 1] || r;
  box.innerHTML = `
    <table class="rank-table online">
      <thead><tr><th>#</th><th>Fan</th><th title="Số trận đã có kết quả mà bạn dự đoán">Trận</th><th title="Đúng tỉ số">🎯</th><th>Điểm</th></tr></thead>
      <tbody>${rows.map(r => `
        <tr class="${r.uid === me ? "me" : ""}">
          <td>${medal(r.rank)}</td>
          <td><span class="who-cell">${r.photo ? `<img src="${esc(r.photo)}" alt="" referrerpolicy="no-referrer">` : ""}${esc(r.name)}${r.uid === me ? " (bạn)" : ""}</span></td>
          <td>${r.played}</td><td>${r.exact}</td><td>${r.points}</td>
        </tr>`).join("")}</tbody>
    </table>`;
}
