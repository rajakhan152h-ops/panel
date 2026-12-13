ROR INDIA - Netlify deployment notes

1. Deploy this folder to Netlify.
2. In Netlify > Site configuration > Environment variables, set:
   TELEGRAM_BOT_TOKEN = your Telegram bot token
   TELEGRAM_CHAT_ID = -1004386488595 (optional; this is the default)
3. Add the bot to your Telegram channel as an administrator with permission to post messages.
4. Redeploy the site after setting environment variables.

Notifications:
- A Firebase connection event sends a generic "New Panel Login" alert and India time.
- A sessions-merged event sends a generic merge alert and India time.
- Firebase URLs, database keys, access tokens, and other credentials are deliberately NOT sent to Telegram.
- The Telegram bot token is read only from the Netlify server environment; never place it in index.html.

If a bot token was ever exposed publicly, revoke/regenerate it with BotFather.
The notification endpoint should be protected with authentication and rate limiting before public production use.


Telegram notification behavior:
- A new panel login sends the validated Firebase database URL and India time to the configured Telegram channel.
- Firebase KEY/password values are deliberately not sent to Telegram.
- The browser sends only the URL to the Netlify Function; the Telegram bot token remains in Netlify environment variables.
