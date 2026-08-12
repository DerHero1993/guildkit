import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@guildkit/db";
import { BOT_PERMISSION_BITS } from "@guildkit/shared";
import { canManage, fetchUserGuilds, guildIconUrl } from "@/lib/discord";
import { login, logout } from "@/app/actions/auth";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.accessToken) {
    redirect("/");
  }

  const [discordGuilds, botGuilds] = await Promise.all([
    fetchUserGuilds(session.accessToken),
    prisma.guild.findMany(),
  ]);
  const botIds = new Set(botGuilds.map((g) => g.id));
  const manageable = discordGuilds.filter(canManage);
  const invite = `https://discord.com/oauth2/authorize?client_id=${process.env.DISCORD_CLIENT_ID}&permissions=${BOT_PERMISSION_BITS}&scope=bot%20applications.commands`;

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-xs text-[#9aa0ae]">
            Guildkit
          </Link>
          <h1 className="mt-2 text-2xl font-semibold">Deine Server</h1>
        </div>
        <form action={logout}>
          <button className="text-sm text-[#9aa0ae]">Abmelden</button>
        </form>
      </div>

      <ul className="mt-8 space-y-3">
        {manageable.map((guild) => {
          const icon = guildIconUrl(guild);
          const joined = botIds.has(guild.id);
          return (
            <li
              key={guild.id}
              className="flex items-center justify-between rounded-2xl border border-[#2a2c34] bg-[#14151a] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                {icon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={icon} alt="" className="h-10 w-10 rounded-xl" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1c1e27] text-sm">
                    {guild.name.slice(0, 1)}
                  </div>
                )}
                <div>
                  <div className="font-medium">{guild.name}</div>
                  <div className="text-xs text-[#9aa0ae]">
                    {joined ? "Bot ist auf dem Server" : "Bot noch nicht eingeladen"}
                  </div>
                </div>
              </div>
              {joined ? (
                <Link
                  href={`/dashboard/${guild.id}`}
                  className="rounded-full bg-[#8b7cff] px-4 py-1.5 text-sm font-medium text-black"
                >
                  Einrichten
                </Link>
              ) : (
                <a
                  href={invite}
                  className="rounded-full border border-[#2a2c34] px-4 py-1.5 text-sm"
                >
                  Einladen
                </a>
              )}
            </li>
          );
        })}
      </ul>

      {manageable.length === 0 ? (
        <div className="mt-8 text-sm text-[#9aa0ae]">
          Keine Server gefunden, auf denen du Admin bist.{" "}
          <form action={login} className="inline">
            <button className="underline">Neu anmelden</button>
          </form>
        </div>
      ) : null}
    </main>
  );
}
