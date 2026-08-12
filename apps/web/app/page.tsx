import { BOT_PERMISSION_BITS } from "@guildkit/shared";
import { login } from "@/app/actions/auth";
import { auth } from "@/auth";
import Link from "next/link";

function inviteUrl() {
  const id = process.env.DISCORD_CLIENT_ID;
  if (!id) return "https://discord.com/developers/applications";
  return `https://discord.com/oauth2/authorize?client_id=${id}&permissions=${BOT_PERMISSION_BITS}&scope=bot%20applications.commands`;
}

export default async function HomePage() {
  const session = await auth();

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10">
      <header className="flex items-center justify-between">
        <div className="text-lg font-semibold tracking-tight">Guildkit</div>
        {session ? (
          <Link
            href="/dashboard"
            className="rounded-full bg-[#8b7cff] px-4 py-2 text-sm font-medium text-black"
          >
            Dashboard
          </Link>
        ) : (
          <form action={login}>
            <button className="rounded-full border border-[#2a2c34] px-4 py-2 text-sm">
              Mit Discord anmelden
            </button>
          </form>
        )}
      </header>

      <section className="mt-24 max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#5eead4]">
          Multi-Server · Free-first · Dashboard
        </p>
        <h1 className="mt-4 text-5xl font-semibold leading-[1.05] tracking-tight">
          Dein Server, automatisiert — ohne dass die Basics Premium kosten.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-[#9aa0ae]">
          Tickets, die du als Admin selbst baust. GitHub-Pushes in einen Channel.
          Welcome, Moderation und später Wenn-dann-Automationen. Andere Server
          können denselben Bot nutzen, jeder mit eigenen Einstellungen.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={inviteUrl()}
            className="rounded-full bg-[#8b7cff] px-5 py-2.5 text-sm font-semibold text-black"
          >
            Bot einladen
          </a>
          {session ? (
            <Link
              href="/dashboard"
              className="rounded-full border border-[#2a2c34] px-5 py-2.5 text-sm"
            >
              Server einrichten
            </Link>
          ) : (
            <form action={login}>
              <button className="rounded-full border border-[#2a2c34] px-5 py-2.5 text-sm">
                Dashboard öffnen
              </button>
            </form>
          )}
        </div>
      </section>

      <section className="mt-24 grid gap-4 sm:grid-cols-3">
        {[
          ["Tickets", "Panels, Support-Rollen, Claim, Transcript — alles im Dashboard anpassbar."],
          ["GitHub", "Push, PR, Issue, Release als Embed. Webhook-URL + Secret fertig zum Eintragen."],
          ["Module", "Pro Server an/aus. Free-Limits klar, Premium für Automationen und KI."],
        ].map(([title, text]) => (
          <article key={title} className="rounded-2xl border border-[#2a2c34] bg-[#14151a] p-5">
            <h2 className="font-medium">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#9aa0ae]">{text}</p>
          </article>
        ))}
      </section>

      <footer className="mt-auto flex gap-4 pt-16 text-xs text-[#9aa0ae]">
        <Link href="/privacy">Datenschutz</Link>
        <Link href="/terms">Nutzungsbedingungen</Link>
      </footer>
    </main>
  );
}
