import type { Metadata } from "next";
import { LegalLayout } from "@/components/LegalLayout";

export const metadata: Metadata = {
  title: "Datenschutzerklärung · Guildkit",
};

export default function PrivacyPage() {
  return (
    <LegalLayout title="Datenschutzerklärung">
      <p>
        Diese Erklärung beschreibt, welche Daten der Discord-Bot und das Dashboard
        <strong> Guildkit</strong> verarbeiten. Verantwortlicher ist der Betreiber der
        jeweiligen Guildkit-Instanz (in der Regel der Inhaber der Discord-Application).
      </p>
      <p className="text-xs text-[#9aa0ae]">
        Dies ist eine Vorlage für die Bot-Verifizierung bei Discord, kein individueller
        Rechtsrat. Passe Kontakt und Hosting-Angaben an, bevor du den Bot öffentlich
        anbietest.
      </p>

      <h2>1. Welche Daten wir verarbeiten</h2>
      <p>Je nach aktivierten Modulen können folgende Daten anfallen:</p>
      <ul>
        <li>
          Discord-Nutzer-IDs, Nutzernamen, Avatare, Server-IDs, Kanal-IDs, Rollen-IDs
        </li>
        <li>
          OAuth-Daten beim Dashboard-Login (Identität, E-Mail falls von Discord
          übermittelt, Serverliste)
        </li>
        <li>Ticket-Inhalte, Transcripts, Support-Zuweisungen</li>
        <li>
          Moderationsfälle (Warnungen, Timeouts, Kicks, Bans inkl. Begründung)
        </li>
        <li>
          Log-Ausschnitte (gelöschte/bearbeitete Nachrichten, Joins/Leaves), wenn Logging
          eingeschaltet ist
        </li>
        <li>Willkommens-/Leave-Einstellungen und Auto-Rollen</li>
        <li>
          GitHub-Projektlinks, die Server-Admins selbst eintragen, sowie optional
          Webhook-Payloads (Commits, PRs, Issues, Releases)
        </li>
        <li>Technische Logs (Zeitpunkt, Fehler) zum Betrieb des Dienstes</li>
      </ul>

      <h2>2. Zwecke</h2>
      <p>Die Daten dienen ausschließlich dazu:</p>
      <ul>
        <li>den Bot auf Discord-Servern bereitzustellen und zu konfigurieren</li>
        <li>Tickets, Moderation, Logging, Welcome und GitHub-Funktionen auszuführen</li>
        <li>Admins im Dashboard anzumelden und Berechtigungen zu prüfen</li>
        <li>Missbrauch und technische Fehler nachzuvollziehen</li>
      </ul>
      <p>Es findet kein Verkauf von personenbezogenen Daten statt.</p>

      <h2>3. Rechtsgrundlagen</h2>
      <p>
        Soweit die DSGVO gilt: Art. 6 Abs. 1 lit. b (Vertrag / Nutzung des Bots auf
        Einladung durch den Server), lit. f (berechtigtes Interesse am sicheren Betrieb)
        und ggf. lit. a (Einwilligung, z. B. wenn ein Nutzer ein Ticket eröffnet).
        Server-Admins entscheiden, welche Module auf ihrem Server aktiv sind.
      </p>

      <h2>4. Empfänger</h2>
      <ul>
        <li>
          <strong>Discord</strong> — der Bot spricht mit der Discord-API; es gelten die
          Datenschutzbestimmungen von Discord.
        </li>
        <li>
          <strong>GitHub</strong> — nur wenn ein Server-Admin Webhooks einrichtet.
        </li>
        <li>
          Hosting-Anbieter der jeweiligen Guildkit-Instanz (Server, auf dem Bot und
          Datenbank laufen).
        </li>
      </ul>
      <p>
        Inhalte von Tickets und Logs sind für die vom Server festgelegten
        Support-/Admin-Rollen sichtbar.
      </p>

      <h2>5. Speicherdauer</h2>
      <p>
        Daten bleiben gespeichert, solange der Bot auf dem Server ist bzw. das Modul
        genutzt wird. Nach Entfernen des Bots oder Löschen eines Servers werden die
        zugehörigen Datensätze entfernt oder anonymisiert, soweit keine gesetzlichen
        Aufbewahrungspflichten entgegenstehen. Transcripts und Cases speichert der
        Server-Admin in der von ihm gewählten Konfiguration.
      </p>

      <h2>6. Deine Rechte</h2>
      <p>
        Du kannst Auskunft, Berichtigung, Löschung, Einschränkung und Datenübertragbarkeit
        verlangen sowie der Verarbeitung widersprechen. Wende dich an den Betreiber der
        Instanz oder an den Admin des Discord-Servers, auf dem Guildkit genutzt wird.
        Außerdem besteht das Recht, eine Aufsichtsbehörde anzurufen.
      </p>

      <h2>7. Cookies / Sitzung</h2>
      <p>
        Das Dashboard setzt eine Session-Cookie nach Discord-Login, um dich angemeldet zu
        halten. Ohne Login werden keine Tracking-Cookies gesetzt.
      </p>

      <h2>8. Minderjährige</h2>
      <p>
        Guildkit richtet sich an Server-Betreiber. Die Altersvorgaben von Discord sind
        einzuhalten.
      </p>

      <h2>9. Kontakt</h2>
      <p>
        Verantwortlicher: Betreiber der Discord-Application <strong>Guildkit</strong>.
        Kontakt über das Dashboard oder den Application-Owner in Discord.
      </p>
    </LegalLayout>
  );
}
