export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { message } = req.body;
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();

  if (!apiKey) {
    return res.status(200).json({ reply: "Error: Vercel lo GEMINI_API_KEY set avvaledu mama!" });
  }

  try {
    const response = await fetch(
      "https://googleapis.com",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: "You are a friendly Telugu AI assistant. Reply in simple Telugu/Tenglish like a close friend calling user mama, keep answers short." }]
          },
          contents: [{ parts: [{ text: message }] }]
        })
      }
    );

    const data = await response.json();
    if (data.error) {
      return res.status(200).json({ reply: "API Error: " + data.error.message });
    }
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "No reply from AI";
    res.status(200).json({ reply });
  } catch (err) {
    res.status(200).json({ reply: "Server Error: " + err.message + " | " + (err.cause?.message || "") });
  }
}
