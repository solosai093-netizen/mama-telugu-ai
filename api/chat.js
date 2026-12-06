export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { message } = req.body;
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();

  if (!apiKey) {
    return res.status(200).json({ reply: "Error: Vercel lo GEMINI_API_KEY set avvaledu mama!" });
  }

  try {
    const response = await fetch(
      `https://googleapis.com{encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: "You are a friendly Telugu AI assistant. Reply in simple Telugu/Tenglish like a close friend calling user mama, keep answers short." }]
          },
          contents: [{ parts: [{ text: message }] }]
        })
      }
    );

    const textRes = await response.text();
    let data;
    try {
      data = JSON.parse(textRes);
    } catch {
      return res.status(200).json({ reply: "Raw Response: " + textRes.slice(0, 120) });
    }

    if (data.error) {
      return res.status(200).json({ reply: "API Error: " + data.error.message });
    }
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "No reply from AI";
    res.status(200).json({ reply });
  } catch (err) {
    res.status(200).json({ reply: "Server Error: " + err.message + " | " + (err.cause?.message || "") });
  }
}
