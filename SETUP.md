# Setup

Node.js 20+ (LTS). Lokal nutzt Guildkit SQLite — Docker/Postgres ist später für Produktion.

## 1. Discord Application

1. https://discord.com/developers/applications → New Application
2. **Bot**: Token kopieren nach `DISCORD_TOKEN` in `.env`
3. Privileged Gateway Intents: **Server Members Intent**, **Message Content Intent**
4. **OAuth2**: Client ID → `DISCORD_CLIENT_ID`, Client Secret → `DISCORD_CLIENT_SECRET`
5. Redirect: `http://localhost:3000/api/auth/callback/discord`

## 2. Lokal starten

```bash
npm install
npm run db:generate
npm run db:push
npm run dev:bot
npm run dev:web
```

Dashboard: http://localhost:3000

## 3. GitHub-Webhooks

GitHub muss die URL öffentlich erreichen. Lokal z. B. Cloudflare Tunnel oder ngrok, dann `PUBLIC_URL` in `.env` auf die Tunnel-URL setzen. Im Dashboard unter GitHub die Payload-URL + Secret in das Repo eintragen (Content type: `application/json`).
