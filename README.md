# Guildkit

Discord-Bot und Web-Dashboard, mit dem du deinen Server automatisierst — Tickets, Welcome, Logging, Moderation und GitHub-Projektlisten. Andere Server können denselben Bot nutzen, jeder mit eigenen Einstellungen.

Mehr Kernfunktionen bleiben kostenlos. Premium ist für Limits und spätere Extras gedacht, nicht dafür, Willkommensnachrichten hinter eine Paywall zu stellen.

**Bot einladen** über das Dashboard nach dem Login, oder über die OAuth-URL der Discord-Application.

## Features

| Modul | Was es tut | Testen |
| --- | --- | --- |
| **Tickets** | Anpassbare Panels, private Kanäle, Claim, Transcript | Dashboard oder `/ticket panel` |
| **Welcome / Leave** | Begrüßung, Auto-Rolle, optionale DM, Leave-Nachricht | Button *Welcome testen* oder `/test welcome` |
| **GitHub-Liste** | Eigene Repos mit Links als Embed + Buttons in Discord | *Liste in Discord posten* / `/projekte` |
| **GitHub-Webhooks** | Push, PR, Issue, Release in einen Channel | *Push testen* (öffentliche URL nötig für echte Events) |
| **Logging** | Löschen, Edits, Joins, Leaves, Kicks, Bans, optional Voice | `/test log` |
| **Moderation** | Warn, Timeout, Kick, Ban, Cases | `/mod …` bzw. `/test warn` (keine echte Strafe) |

Module lassen sich pro Server an- und ausschalten. Als Application-Owner (`BOT_OWNER_IDS`) gilt Premium automatisch.

### Slash-Commands

| Command | Beschreibung |
| --- | --- |
| `/ticket panel` · `/ticket list` | Ticket-Panel posten / auflisten |
| `/modules` | Aktive Module anzeigen |
| `/mod warn` · `timeout` · `kick` · `ban` · `cases` | Moderation |
| `/test welcome` · `leave` · `github` · `log` · `warn` | Funktionen ohne echten Schaden testen |
| `/projekte` | GitHub-Projektliste in den aktuellen Channel |

## Screenshots / Links

- Dashboard (lokal): http://localhost:3000
- Datenschutz: https://derhero1993.github.io/guildkit/privacy.html
- Nutzungsbedingungen: https://derhero1993.github.io/guildkit/terms.html

Diese beiden URLs gehören ins [Discord Developer Portal](https://discord.com/developers/applications) unter **Privacy Policy URL** und **Terms of Service URL**.

## Voraussetzungen

- Node.js 20+
- Eine [Discord Application](https://discord.com/developers/applications) mit Bot
- Privileged Gateway Intents: **Server Members** und **Message Content**

Lokal läuft die Datenbank als **SQLite** (kein Docker nötig). Postgres ist für später / Produktion vorgesehen (`docker-compose.yml`).

## Setup

1. Repo klonen und Abhängigkeiten installieren:

```bash
git clone https://github.com/DerHero1993/guildkit.git
cd guildkit
npm install
```

2. `.env.example` nach `.env` kopieren und ausfüllen:

| Variable | Bedeutung |
| --- | --- |
| `DISCORD_TOKEN` | Bot-Token |
| `DISCORD_CLIENT_ID` | Application ID |
| `DISCORD_CLIENT_SECRET` | OAuth2-Secret |
| `AUTH_SECRET` | Zufälliger String für Dashboard-Sessions |
| `DATABASE_URL` | z. B. `file:./data/guildkit.db` (am besten absoluter Pfad) |
| `BOT_OWNER_IDS` | Deine Discord-User-ID — schaltet Premium frei |
| `PUBLIC_URL` | Öffentliche Basis-URL (für GitHub-Webhooks, nicht localhost) |

3. OAuth2-Redirect in Discord: `http://localhost:3000/api/auth/callback/discord`

4. Schema und Start:

```bash
npm run db:generate
npm run db:push
npm run dev:bot
npm run dev:web
```

Dashboard: http://localhost:3000 — mit Discord anmelden (Recht **Server verwalten**), Bot einladen, Module einrichten.

Mehr Details: [SETUP.md](./SETUP.md)

## Projektliste (GitHub)

Unter **Dashboard → GitHub**:

1. Channel und Titel speichern
2. Projekte mit Name + Link eintragen (`owner/repo` oder volle URL)
3. Einmal **Liste in Discord posten**

Danach aktualisiert sich die Discord-Nachricht automatisch, wenn du Projekte hinzufügst, änderst oder entfernst.

Echte Commit-Benachrichtigungen brauchen einen GitHub-Webhook und eine öffentlich erreichbare `PUBLIC_URL` (Tunnel oder Hosting).

## Architektur

```
guildkit/
  apps/bot/          Discord-Bot (discord.js, TypeScript)
  apps/web/          Dashboard + OAuth + Webhooks (Next.js)
  packages/db/       Prisma-Schema (SQLite lokal)
  packages/shared/   Module-Katalog, Limits, Premium
  docs/              GitHub Pages (Datenschutz, Nutzungsbedingungen)
```

Neue Funktionen als **Modul** in `packages/shared` anlegen, nicht als Speziallogik im Bot-Core.

## Roadmap

Als Nächstes u. a. Auto-Mod, Rollen-Menüs, Custom Commands, Leveling, Wenn-dann-Automationen. Vollständige Liste: [ROADMAP.md](./ROADMAP.md)

## Lizenz

Privat / in Arbeit. Nutzung auf eigenen Servern nach den [Nutzungsbedingungen](https://derhero1993.github.io/guildkit/terms.html).
