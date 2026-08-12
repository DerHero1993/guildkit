# Guildkit Roadmap

Ziel: Server automatisieren wie Mee6, aber mit mehr kostenlosen Kernfunktionen und einem Dashboard, das Admins wirklich selbst bauen können.

## Kern (jetzt / als Nächstes)

Diese Dinge braucht fast jeder Server. Die gehören **kostenlos** in sinnvolles Limit, nicht hinter Premium.

| Modul | Wofür | Status |
| --- | --- | --- |
| Tickets | Support-Kanäle, Formulare, Transcripts | da + Test |
| GitHub | Push/PR/Release in einen Channel | da + Test |
| Welcome / Leave | Begrüßung, Auto-Rolle, Verabschiedung | da + Test |
| Moderation | Warn, Timeout, Kick, Ban, Cases | da + Test |
| Auto-Mod | Spam, Links, Wörter, Raid, Caps | geplant |
| Logging | Löschen, Edits, Joins, Rollen, Voice | da + Test |
| Rollen | Buttons, Selects, Reaktionen, Sticky Roles | geplant |
| Leveling | XP, Ränge, Belohnungsrollen | geplant |
| Custom Commands | Slash/Prefix + Auto-Antworten | geplant |
| Scheduler | wiederkehrende Nachrichten, Reminder | geplant |

## Automatisierung, die Server wirklich entlastet

Das ist der Abstand zu „noch ein Bot mit 40 Commands“:

1. **Wenn-dann-Automationen** — z. B. „Rolle Boost bekommen → VIP-Channel sichtbar + Danke-DM“. Visuell im Dashboard, nicht nur als Command.
2. **Onboarding-Flow** — Regeln akzeptieren → Verifizierung → Auto-Rolle → optionales Formular (Alter, Plattform, Clan).
3. **Temp Voice** — Join auf „➕ Voice erstellen“, Channel verschwindet wenn leer.
4. **Server-Stats** — Channel-Namen wie `Mitglieder: 1.204`, online, Boosts.
5. **Vorschläge** — Thread + Abstimmung, Status (offen / geplant / abgelehnt).
6. **Giveaways & Umfragen** — mit Anforderungen (Rolle, Boost, Join-Datum).
7. **Sticky Messages** — letzte Nachricht im Channel bleibt sichtbar (Regeln, Infos).
8. **Bewerbungen** — Staff/Clan-Formulare, die als Ticket oder privater Channel landen.
9. **Anti-Nuke / Backup** — Rollen/Channel-Struktur exportieren, verdächtige Massenlöschungen stoppen.
10. **Integrationen** — GitHub (da), plus YouTube, Twitch, RSS, Status-Seiten.
11. **KI-Helfer (Premium)** — Ticket zusammenfassen, Changelog aus Commits, Auto-Mod mit Kontext statt stumpfer Wortliste.

## Premium (ohne die Basics zu sperren)

Free darf Tickets, Welcome, Moderation, Logging, Rollen, ein GitHub-Feed und ein paar Custom Commands haben.

Premium eignet sich für:

- höhere Limits (Panels, Feeds, Automationen, Speicher für Transcripts)
- Wenn-dann-Builder ohne Cap
- KI-Features
- Analytics (Joins, Ticket-Zeiten, Mod-Cases)
- White-Label (eigener Bot-Name/Avatar für den Server)
- mehrere GitHub-Orgs, Conditional Ticket-Formulare
- Priority / Support

Musik bewusst **nicht** als Kern: Hosting, Rechte und Stabilität fressen mehr als sie bringen.

## Reihenfolge

1. Tickets + Dashboard + GitHub (dieses Repo)
2. Welcome, Logging, Moderation
3. Rollen + Custom Commands
4. Leveling + Scheduler
5. Automations-Engine
6. Premium-Limits + Billing
