import type { Metadata } from "next";
import { LegalLayout } from "@/components/LegalLayout";

export const metadata: Metadata = {
  title: "Nutzungsbedingungen · Guildkit",
};

export default function TermsPage() {
  return (
    <LegalLayout title="Nutzungsbedingungen">
      <p>
        Diese Bedingungen gelten für die Nutzung des Discord-Bots und des Dashboards
        <strong> Guildkit</strong>. Mit dem Einladen des Bots bzw. dem Login stimmst du
        ihnen zu.
      </p>
      <p className="text-xs text-[#9aa0ae]">
        Vorlage für die Discord-Verifizierung. Passe sie an, bevor du den Bot öffentlich
        anbietest.
      </p>

      <h2>1. Leistungsbeschreibung</h2>
      <p>
        Guildkit stellt Werkzeuge zur Server-Automatisierung bereit, unter anderem
        Tickets, Welcome, Logging, Moderation, GitHub-Projektlisten und optionale
        Webhooks. Der Funktionsumfang kann sich ändern. Premium-Funktionen können
        zusätzlichen Bedingungen unterliegen.
      </p>

      <h2>2. Voraussetzungen</h2>
      <ul>
        <li>Du hältst dich an die Discord Terms of Service und Community Guidelines.</li>
        <li>
          Nur Personen mit ausreichenden Server-Rechten dürfen den Bot einladen und
          konfigurieren.
        </li>
        <li>
          Du bist dafür verantwortlich, Nutzer deines Servers über den Einsatz des Bots
          zu informieren (z. B. Logging, Tickets).
        </li>
      </ul>

      <h2>3. Zulässige Nutzung</h2>
      <p>Unzulässig sind insbesondere:</p>
      <ul>
        <li>Missbrauch für Spam, Belästigung, Raids oder illegale Inhalte</li>
        <li>Umgehen von Limits, Sicherheits- oder Zugriffskontrollen</li>
        <li>Nutzung, die Discord oder Dritte schädigt</li>
        <li>Weitergabe von Bot-Token, Secrets oder fremden Ticket-/Log-Inhalten</li>
      </ul>
      <p>
        Bei Verstößen kann der Zugang zum Bot oder Dashboard ohne Vorankündigung
        eingeschränkt oder beendet werden.
      </p>

      <h2>4. Verantwortung der Server-Admins</h2>
      <p>
        Einstellungen (welche Kanäle geloggt werden, wer Tickets sieht, welche
        GitHub-Links öffentlich gepostet werden) triffst du selbst. Guildkit liefert nur
        die Technik. Inhalte, die Nutzer in Tickets oder Kanälen schreiben, liegen in der
        Verantwortung des jeweiligen Servers.
      </p>

      <h2>5. Verfügbarkeit</h2>
      <p>
        Der Dienst wird ohne Garantie einer ununterbrochenen Verfügbarkeit angeboten
        („as is“). Wartung, Discord-API-Ausfälle oder Fehler können Funktionen
        unterbrechen.
      </p>

      <h2>6. Haftung</h2>
      <p>
        Soweit gesetzlich zulässig, haftet der Betreiber nicht für indirekte Schäden,
        Datenverlust oder Schäden durch Fehlkonfiguration des Servers. Unberührt bleiben
        Haftung bei Vorsatz, grober Fahrlässigkeit und nach zwingendem Recht (z. B.
        Produkthaftung, Verletzung von Leben, Körper, Gesundheit).
      </p>

      <h2>7. Änderungen</h2>
      <p>
        Diese Bedingungen können angepasst werden. Die aktuelle Fassung ist unter dieser
        URL abrufbar. Die weitere Nutzung nach Veröffentlichung gilt als Zustimmung,
        soweit gesetzlich zulässig.
      </p>

      <h2>8. Schlussbestimmungen</h2>
      <p>
        Es gilt das Recht am Sitz des Betreibers, unter Ausschluss des UN-Kaufrechts,
        soweit keine zwingenden Verbraucherschutzvorschriften entgegenstehen. Sollte eine
        Klausel unwirksam sein, bleibt der Rest wirksam.
      </p>

      <h2>9. Kontakt</h2>
      <p>
        Betreiber der Discord-Application <strong>Guildkit</strong>. Kontakt über das
        Dashboard oder den Application-Owner in Discord.
      </p>
    </LegalLayout>
  );
}
