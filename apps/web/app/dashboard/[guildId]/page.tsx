import { prisma } from "@guildkit/db";
import { MODULES, hasPremium } from "@guildkit/shared";
import { auth } from "@/auth";
import Link from "next/link";

export default async function GuildHome({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const session = await auth();
  const [guild, tickets, feeds] = await Promise.all([
    prisma.guild.findUnique({
      where: { id: guildId },
      include: { modules: true, welcome: true },
    }),
    prisma.ticket.count({ where: { guildId, status: { in: ["OPEN", "CLAIMED"] } } }),
    prisma.gitHubFeed.count({ where: { guildId } }),
  ]);

  if (!guild) return null;
  const enabled = new Set(guild.modules.filter((m) => m.enabled).map((m) => m.moduleId));

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#5eead4]">
        {hasPremium(guild, session?.user?.discordId) ? "Premium" : "Free"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold">{guild.name}</h1>
      <p className="mt-2 text-[#9aa0ae]">
        Offene Tickets: {tickets} · GitHub-Feeds: {feeds}
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {MODULES.slice(0, 6).map((mod) => (
          <Link
            key={mod.id}
            href={`/dashboard/${guildId}/${mod.id === "tickets" ? "tickets" : mod.id === "github" ? "github" : mod.id === "welcome" ? "welcome" : mod.id === "logging" ? "logging" : mod.id === "moderation" ? "moderation" : "modules"}`}
            className="rounded-2xl border border-[#2a2c34] bg-[#14151a] p-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-medium">{mod.name}</h2>
              <span className="text-xs text-[#9aa0ae]">{enabled.has(mod.id) ? "an" : "aus"}</span>
            </div>
            <p className="mt-2 text-sm text-[#9aa0ae]">{mod.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
