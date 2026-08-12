# Guildkit

Discord-Bot und Dashboard, mit dem Server-Admins Tickets, Integrationen und Automatisierung selbst einstellen können — für den eigenen Server und für beliebige andere Guilds.

Mehr Basics bleiben kostenlos. Premium ist für Limits, KI und White-Label gedacht, nicht dafür, Willkommensnachrichten hinter eine Paywall zu stellen.

## Was schon läuft

- **Multi-Server:** Jede Guild hat eigene Einstellungen in der Datenbank.
- **Tickets:** Anpassbare Panels (Text, Button, Kategorie, Support-Rollen, Limit, Transcript).
- **GitHub:** Webhook → Embed in einem Channel (Push, PRs, Issues, Releases).
- **Welcome:** Beitrittsnachricht, Auto-Rolle, Leave-Nachricht.
- **Dashboard:** Discord-Login, nur für Admins / Leute mit „Server verwalten“.
- **Pläne:** Free vs. Premium mit Limits (Panels, Feeds, …).

## Schnellstart

1. [Discord Application](https://discord.com/developers/applications) anlegen: Bot + OAuth2 (Redirect `http://localhost:3000/api/auth/callback/discord`).
2. Bot-Intents aktivieren: **Server Members**, **Message Content** (später für Auto-Mod).
3. `.env.example` nach `.env` und `apps/web/.env.local` kopieren und ausfüllen.
4. Postgres starten, Schema pushen, Bot + Dashboard starten:

```bash
docker compose up -d
npm install
npm run db:generate
npm run db:push
npm run dev:bot
npm run dev:web
```

Dashboard: http://localhost:3000

## Rechtstexte (Discord-Verifizierung)

Nach dem Push auf GitHub Pages:

- Datenschutz: https://derhero1993.github.io/guildkit/privacy.html
- Nutzungsbedingungen: https://derhero1993.github.io/guildkit/terms.html

Im Discord Developer Portal unter der Application bei **Privacy Policy URL** und **Terms of Service URL** eintragen.

Bot einladen über den Invite-Link auf der Startseite (Client-ID + Permissions stehen in `.env`).

## Architektur

| Teil | Stack |
| --- | --- |
| Bot | TypeScript, discord.js |
| Dashboard + Webhooks | Next.js |
| Daten | PostgreSQL, Prisma |
| Module | pro Guild ein-/ausschaltbar |

Neue Features gehören als **Modul** dazu (`packages/shared`), nicht als harte Speziallogik im Bot-Core.

## Roadmap

Siehe [ROADMAP.md](./ROADMAP.md) — dort steht, was ein Server wirklich automatisiert und was Premium vs. Free sein sollte.
