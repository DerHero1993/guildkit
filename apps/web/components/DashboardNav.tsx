import Link from "next/link";
import { logout } from "@/app/actions/auth";

const links = [
  ["Übersicht", ""],
  ["Module", "/modules"],
  ["Tickets", "/tickets"],
  ["GitHub", "/github"],
  ["Welcome", "/welcome"],
  ["Logging", "/logging"],
  ["Moderation", "/moderation"],
] as const;

export function DashboardNav({
  guildId,
  guildName,
}: {
  guildId: string;
  guildName: string;
}) {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-[#2a2c34] bg-[#101116] px-4 py-6">
      <Link href="/dashboard" className="text-xs text-[#9aa0ae]">
        ← Server
      </Link>
      <div className="mt-3 truncate text-sm font-semibold">{guildName}</div>
      <nav className="mt-8 flex flex-col gap-1 text-sm">
        {links.map(([label, suffix]) => (
          <Link
            key={label}
            href={`/dashboard/${guildId}${suffix}`}
            className="rounded-lg px-3 py-2 text-[#c5c8d2] hover:bg-[#1c1e27]"
          >
            {label}
          </Link>
        ))}
      </nav>
      <form action={logout} className="mt-auto">
        <button className="text-xs text-[#9aa0ae]">Abmelden</button>
      </form>
    </aside>
  );
}
