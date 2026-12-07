/* =========================================================
   api/ai-preview.js — AI NHẬN ĐỊNH TRẬN  (Task T11, T12 – Nguyên)
   Hàm chạy trên MÁY CHỦ Vercel (Serverless Function), không chạy trên trình duyệt
   → API key nằm trong biến môi trường GEMINI_API_KEY, người xem web không thấy được.

   Gọi: GET /api/ai-preview?home=Liverpool&away=Manchester%20City&date=2026-12-12
   Trả: { "text": "..." }  hoặc  { "error": "..." }
   ========================================================= */

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const cache = new Map(); // nhớ tạm kết quả trong lúc hàm còn "nóng"

// Chỉ giữ chữ, số, khoảng trắng và vài dấu → chặn nhét lệnh lạ vào prompt
function clean(s, max) {
  return String(s || "").replace(/[^\p{L}\p{N} .'&-]/gu, "").trim().slice(0, max);
}

function buildPrompt(home, away, date) {
  return `Bạn là bình luận viên bóng đá. Viết nhận định NGẮN bằng tiếng Việt (80–120 chữ) cho trận ${home} (sân nhà) gặp ${away}${date ? ` ngày ${date}` : ""}.
Nêu: phong độ gần đây của mỗi đội, một điểm mạnh hoặc điểm yếu đáng chú ý, và dự đoán tỉ số ở câu cuối.
Quy tắc: nếu không chắc thông tin gần đây thì nói chung chung, TUYỆT ĐỐI không bịa số liệu, kết quả hay chấn thương cụ thể.
Viết thành một đoạn văn, không tiêu đề, không gạch đầu dòng, không markdown.`;
}

async function callGemini(prompt, withSearch) {
  const body = { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.7 } };
  if (withSearch) body.tools = [{ google_search: {} }]; // cho AI tra cứu phong độ gần đây
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data.error && data.error.message) || `Gemini HTTP ${res.status}`);
  const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
  const text = parts.map(p => p.text || "").join("").replace(/[*#]/g, "").trim();
  if (!text) throw new Error("Gemini không trả lời");
  return text;
}

module.exports = async (req, res) => {
  if (req.method !== "GET") return res.status(405).json({ error: "Chỉ hỗ trợ GET" });
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: "Chưa cài GEMINI_API_KEY trên Vercel" });

  const home = clean(req.query.home, 40), away = clean(req.query.away, 40);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(req.query.date || "") ? req.query.date : "";
  if (!home || !away) return res.status(400).json({ error: "Thiếu tên đội" });

  const key = `${home}|${away}|${date}`;
  if (cache.has(key)) return res.status(200).json({ text: cache.get(key) });

  const prompt = buildPrompt(home, away, date);
  try {
    let text;
    try { text = await callGemini(prompt, true); }        // thử có tra cứu Google
    catch (e) { text = await callGemini(prompt, false); }  // không được thì gọi thường
    cache.set(key, text);
    // Cho Vercel nhớ câu trả lời 6 tiếng → tiết kiệm lượt gọi AI miễn phí
    res.setHeader("Cache-Control", "s-maxage=21600, stale-while-revalidate=3600");
    return res.status(200).json({ text });
  } catch (e) {
    console.error("ai-preview:", e.message);
    return res.status(502).json({ error: "AI đang bận, thử lại sau" });
  }
};
