import https from "https";

export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { message } = req.body || {};
  const apiKey = (process.env.GEMINI_API_KEY || "").replace(/[^a-zA-Z0-9._-]/g, "");

  if (!apiKey) {
    return res.status(200).json({ reply: "Error: Vercel lo GEMINI_API_KEY set avvaledu mama!" });
  }

  const postData = JSON.stringify({
    system_instruction: {
      parts: [{ text: "You are a friendly Telugu AI assistant. Reply in simple Telugu/Tenglish like a close friend calling user mama, keep answers short." }]
    },
    contents: [{ parts: [{ text: message || "hi" }] }]
  });

  const options = {
    hostname: "https://googleapis.com",
    path: `/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(postData)
    }
  };

  const apiReq = https.request(options, (apiRes) => {
    let body = "";
    apiRes.on("data", (chunk) => (body += chunk));
    apiRes.on("end", () => {
      try {
        const data = JSON.parse(body);
        if (data.error) {
          return res.status(200).json({ reply: "API Error: " + data.error.message });
        }
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "No reply from AI";
        res.status(200).json({ reply });
      } catch (e) {
        res.status(200).json({ reply: "Parse Error: " + body.slice(0, 100) });
      }
    });
  });

  apiReq.on("error", (err) => {
    res.status(200).json({ reply: "Network Error: " + err.message });
  });

  apiReq.write(postData);
  apiReq.end();
}
