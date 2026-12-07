/* =========================================================
   scoring.js — LUẬT TÍNH ĐIỂM & BẢNG XẾP HẠNG  (Task T8, T9 – Tâm)
   Hàm "thuần": chỉ nhận dữ liệu vào và trả kết quả ra → dễ kiểm thử.
   ========================================================= */

export const POINTS = { exact: 5, outcome: 2 };

// Kết quả của một tỉ số: 1 = đội nhà thắng, 0 = hoà, -1 = đội khách thắng
export function outcome(h, a) {
  return Math.sign(h - a);
}

// Điểm của 1 dự đoán so với tỉ số thật
export function scorePrediction(pred, score) {
  const [pH, pA] = pred, [sH, sA] = score;
  if (pH === sH && pA === sA) return POINTS.exact;            // đúng tỉ số
  if (outcome(pH, pA) === outcome(sH, sA)) return POINTS.outcome; // đúng thắng/hoà/thua
  return 0;
}

/* Bảng xếp hạng
   predictions: [{ matchId, uid, name, photo, home, away }]
   matches:     [{ id, status, score: [h, a] }]
   → [{ uid, name, photo, points, played, exact, rank }]                       */
export function buildLeaderboard(predictions, matches) {
  const finished = new Map(matches.filter(m => m.status === "ft" && Array.isArray(m.score)).map(m => [m.id, m.score]));
  const table = new Map();
  for (const p of predictions) {
    const row = table.get(p.uid) || { uid: p.uid, name: p.name || "Fan", photo: p.photo || "", points: 0, played: 0, exact: 0 };
    row.name = p.name || row.name;
    row.photo = p.photo || row.photo;
    const score = finished.get(p.matchId);
    if (score) {
      const pts = scorePrediction([p.home, p.away], score);
      row.points += pts;
      row.played += 1;
      if (pts === POINTS.exact) row.exact += 1;
    }
    table.set(p.uid, row);
  }
  const rows = [...table.values()].filter(r => r.played > 0)
    .sort((a, b) => b.points - a.points || b.exact - a.exact || a.name.localeCompare(b.name, "vi"));
  // Cùng điểm và cùng số lần đúng tỉ số → cùng hạng
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.points === r.points && prev.exact === r.exact ? prev.rank : i + 1;
  });
  return rows;
}

// Tỉ lệ fan đoán Chủ thắng / Hoà / Khách thắng cho 1 trận (phần trăm, tổng = 100)
export function fanSplit(predictions, matchId) {
  const list = predictions.filter(p => p.matchId === matchId);
  const c = { home: 0, draw: 0, away: 0 };
  for (const p of list) {
    const o = outcome(p.home, p.away);
    if (o > 0) c.home++; else if (o < 0) c.away++; else c.draw++;
  }
  const n = list.length;
  if (!n) return { total: 0, home: 0, draw: 0, away: 0 };
  const home = Math.round((c.home / n) * 100), draw = Math.round((c.draw / n) * 100);
  return { total: n, home, draw, away: 100 - home - draw };
}
