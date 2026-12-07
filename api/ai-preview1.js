/* =========================================================
   api/ai-preview.js — AI NHẬN ĐỊNH TRẬN  (Task T11, T12 – Nguyên)
   Hàm chạy trên MÁY CHỦ Vercel (Serverless Function), không chạy trên trình duyệt
   → API key nằm trong biến môi trường GEMINI_API_KEY, người xem web không thấy được.

   Gọi: GET /api/ai-preview?home=Liverpool&away=Manchester%20City&date=2026-12-12
   Trả: { "text": "..." }  hoặc  { "error": "..." }
   ========================================================= */

// Thử lần lượt các mẫu AI: mẫu cài trong Vercel (GEMINI_MODEL) trước, rồi các mẫu dự phòng
const MODELS = [process.env.GEMINI_MODEL, "gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash"]
  .filter((m, i, a) => m && a.indexOf(m) === i);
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

async function callGemini(model, prompt) {
  // Gói miễn phí không cho dùng "tra cứu Google" (lỗi 429) nên chỉ gọi AI thường
  const body = { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.7 } };
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY.trim() },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${model}: HTTP ${res.status} ${(data.error && (data.error.status || data.error.message)) || ""}`.trim());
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
  const errors = [];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {   // máy chủ quá tải (503) thì đợi 1,5 giây thử lại 1 lần
      try {
        const text = await callGemini(model, prompt);
        cache.set(key, text);
        // Cho Vercel nhớ câu trả lời 6 tiếng → tiết kiệm lượt gọi AI miễn phí
        res.setHeader("Cache-Control", "s-maxage=21600, stale-while-revalidate=3600");
        return res.status(200).json({ text });
      } catch (e) {
        errors.push(e.message);
        if (!e.message.includes("503") || attempt === 2) break; // lỗi khác 503 → chuyển sang mẫu AI tiếp theo
        await wait(1500);
      }
    }
  }
  console.error("ai-preview:", errors.join(" | "));
  // detail chỉ chứa mã lỗi của Google (không chứa API key) để nhóm biết vì sao lỗi
  return res.status(502).json({ error: "AI đang bận, thử lại sau", detail: errors });
};
