export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).json({ ok: true });
  }

  const BOT_TOKEN = process.env.BOT_TOKEN;
  const GEMINI_KEY = process.env.GEMINI_KEY;

  if (!BOT_TOKEN || !GEMINI_KEY) {
    return res.status(500).json({ error: "Config missing" });
  }

  res.status(200).json({ ok: true });
  handleMessage(req.body, BOT_TOKEN, GEMINI_KEY);
}

async function handleMessage(update, BOT_TOKEN, GEMINI_KEY) {
  try {
    const chatId = update?.message?.chat?.id;
    const text = update?.message?.text;

    if (!chatId || !text) return;

    console.log("Processing:", text);

    // Call Gemini API
    const geminiResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: text
                }
              ]
            }
          ]
        })
      }
    );

    const geminiData = await geminiResp.json();
    console.log("Gemini full response:", JSON.stringify(geminiData, null, 2));

    let reply = "I couldn't generate a response";

    // Check if we got a valid response
    if (geminiData?.candidates && geminiData.candidates.length > 0) {
      const content = geminiData.candidates[0]?.content;
      if (content?.parts && content.parts.length > 0) {
        reply = content.parts[0]?.text || reply;
      }
    }

    // If there's an error in the response
    if (geminiData?.error) {
      reply = `Error: ${geminiData.error.message}`;
    }

    console.log("Sending reply:", reply);

    // Send reply to Telegram
    const telegramResp = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: reply.substring(0, 4096)
        })
      }
    );

    const telegramData = await telegramResp.json();
    console.log("Telegram response:", telegramData);

  } catch (err) {
    console.error("Error:", err.message);
  }
                }
