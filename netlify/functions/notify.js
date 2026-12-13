exports.handler = async function (event) {
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid JSON" }) };
  }

  let message;
  if (payload.event === "firebase_connected") {
    const rawUrl = typeof payload.firebaseUrl === "string" ? payload.firebaseUrl.trim() : "";
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Valid Firebase URL required" }) };
    }
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.protocol !== "https:" ||
      !(host.endsWith(".firebaseio.com") || host.endsWith(".firebasedatabase.app")) ||
      rawUrl.length > 300
    ) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid Firebase URL" }) };
    }
    message = `🔥 New Panel Login\nURL: ${parsed.origin}`;
  } else if (payload.event === "sessions_merged") {
    message = "🗂️ Firebase sessions merged";
  } else {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Unsupported event" }) };
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID || "-1004386488595";
  if (!token) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: "TELEGRAM_BOT_TOKEN is missing" }) };
  }

  const time = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
  }).format(new Date());

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: `${message}\nTime: ${time}` })
    });
    if (!response.ok) {
      return { statusCode: 502, headers, body: JSON.stringify({ error: "Telegram notification failed" }) };
    }
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  } catch {
    return { statusCode: 502, headers, body: JSON.stringify({ error: "Notification service unavailable" }) };
  }
};
