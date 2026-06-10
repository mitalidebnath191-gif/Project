{
  "handler": "export default async function handler(req, res) {\n  if (req.method !== \"POST\") {\n    return res.status(405).json({ error: \"Method Not Allowed\" });\n  }\n\n  const BOT_TOKEN = process.env.BOT_TOKEN;\n  const GEMINI_KEY = process.env.GEMINI_KEY;\n\n  if (!BOT_TOKEN || !GEMINI_KEY) {\n    return res.status(500).json({ error: \"Missing env vars\" });\n  }\n\n  res.status(200).json({ ok: true });\n  processMessage(req.body, BOT_TOKEN, GEMINI_KEY).catch(console.error);\n}\n\nasync function processMessage(update, BOT_TOKEN, GEMINI_KEY) {\n  const chatId = update?.message?.chat?.id;\n  const text = update?.message?.text;\n\n  if (!chatId || !text) return;\n\n  try {\n    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendChatAction`, {\n      method: \"POST\",\n      headers: { \"Content-Type\": \"application/json\" },\n      body: JSON.stringify({ chat_id: chatId, action: \"typing\" })\n    });\n\n    const geminiRes = await fetch(\n      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,\n      {\n        method: \"POST\",\n        headers: { \"Content-Type\": \"application/json\" },\n        body: JSON.stringify({\n          contents: [{ parts: [{ text }] }]\n        })\n      }\n    );\n\n    let reply = \"No response\";\n\n    if (geminiRes.ok) {\n      const data = await geminiRes.json();\n      reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || reply;\n    }\n\n    let sent = false;\n    for (let i = 0; i < 2; i++) {\n      try {\n        const telegramRes = await fetch(\n          `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,\n          {\n            method: \"POST\",\n            headers: { \"Content-Type\": \"application/json\" },\n            body: JSON.stringify({\n              chat_id: chatId,\n              text: reply.substring(0, 4096)\n            })\n          }\n        );\n\n        if (telegramRes.ok) {\n          sent = true;\n          break;\n        }\n      } catch (err) {\n        if (i === 1) throw err;\n        await new Promise((r) => setTimeout(r, 1000));\n      }\n    }\n\n    if (!sent) {\n      console.error(\"Failed to send message\");\n    }\n  } catch (err) {\n    console.error(\"Error:\", err.message);\n  }\n}",
  "environment": {
    "BOT_TOKEN": "your_telegram_bot_token_here",
    "GEMINI_KEY": "your_gemini_api_key_here"
  },
  "webhook_url": "https://your-domain.com/api/webhook",
  "setup_instructions": {
    "step_1": "Telegram এ @BotFather এর সাথে chat করো",
    "step_2": "Token কপি করো এবং BOT_TOKEN এ পেস্ট করো",
    "step_3": "Google AI Studio থেকে GEMINI_KEY কপি করো",
    "step_4": "Webhook set করতে এই URL ব্যবহার করো: https://api.telegram.org/bot{BOT_TOKEN}/setWebhook?url={webhook_url}"
  },
  "test_webhook": {
    "url": "https://api.telegram.org/bot{BOT_TOKEN}/sendMessage",
    "method": "POST",
    "headers": {
      "Content-Type": "application/json"
    },
    "body": {
      "chat_id": "your_chat_id",
      "text": "Test message"
    }
  }
  }
