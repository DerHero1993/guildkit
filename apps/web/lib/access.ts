import { auth } from "@/auth";
import { prisma } from "@guildkit/db";
import { canManage, fetchUserGuilds } from "@/lib/discord";

export async function requireSession() {
  const session = await auth();
  if (!session?.accessToken) {
    throw new Error("UNAUTHENTICATED");
  }
  return session;
}

export async function requireGuildAdmin(guildId: string) {
  const session = await requireSession();
  const guilds = await fetchUserGuilds(session.accessToken!);
  const match = guilds.find((g) => g.id === guildId);
  if (!match || !canManage(match)) {
    throw new Error("FORBIDDEN");
  }

  const stored = await prisma.guild.findUnique({ where: { id: guildId } });
  if (!stored) {
    throw new Error("BOT_MISSING");
  }

  return { session, guild: stored, discordGuild: match };
}
