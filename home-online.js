/* =========================================================
   home-online.js — TRANG CHỦ lấy dữ liệu online  (Task T10 – Huy)
   Khi đã cấu hình Firebase: "Trận sắp tới" và "Top fan" lấy từ Firestore.
   Chưa cấu hình: giữ nguyên dữ liệu mẫu như bản giữa kì.
   ========================================================= */

import * as O from "./online.js";
import { buildLeaderboard } from "./scoring.js";

const esc = s => FFZ.escapeHTML(s == null ? "" : s);

document.addEventListener("DOMContentLoaded", async () => {
  if (!O.isConfigured) return;
  try { await O.initFirebase(); } catch (e) { return; }

  const up = document.getElementById("homeUpcoming");
  const rank = document.getElementById("miniRank");
  const rankTitle = document.getElementById("rankTitle");
  if (rankTitle) rankTitle.innerHTML = `<h2>Top fan dự đoán</h2><a href="predict.html">Bảng xếp hạng →</a>`;

  let matches = [], preds = [];
  const draw = () => {
    const list = matches.filter(m => m.status === "upcoming" && m.kickoff > Date.now()).slice(0, 4);
    if (up) up.innerHTML = list.length ? list.map(m => `
      <a class="mini-row" href="predict.html">
        ${O.badge(m.home)} <b>${esc(m.home)}</b>
        <span class="grow muted" style="text-align:center">${O.fmtKickoff(m.kickoff)}</span>
        <b>${esc(m.away)}</b> ${O.badge(m.away)}
      </a>`).join("") : `<div class="mini-row muted">Chưa có trận sắp đá</div>`;

    const rows = buildLeaderboard(preds, matches).slice(0, 5);
    if (rank) rank.innerHTML = rows.length ? rows.map(r => `
      <div class="mini-row">
        <span class="rank">${["🥇", "🥈", "🥉"][r.rank - 1] || r.rank}</span>
        <span class="grow">${esc(r.name)}</span><b>${r.points}đ</b>
      </div>`).join("") : `<div class="mini-row muted">Chưa có kết quả trận nào</div>`;
  };
  O.watchMatches(m => { matches = m; draw(); }, () => {});
  O.watchPredictions(p => { preds = p; draw(); }, () => {});
});
