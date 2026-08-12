import { prisma } from "@guildkit/db";
import { MODULES, hasPremium } from "@guildkit/shared";
import { toggleModule } from "@/app/actions/guild";
import { auth } from "@/auth";

export default async function ModulesPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const session = await auth();
  const guild = await prisma.guild.findUnique({
    where: { id: guildId },
    include: { modules: true },
  });
  if (!guild) return null;
  const map = new Map(guild.modules.map((m) => [m.moduleId, m.enabled]));

  return (
    <div>
      <h1 className="text-2xl font-semibold">Module</h1>
      <p className="mt-2 text-sm text-[#9aa0ae]">
        Schalte Funktionen pro Server. Als Bot-Besitzer sind Premium-Module bei dir frei.
      </p>
      <ul className="mt-8 space-y-3">
        {MODULES.map((mod) => {
          const on = map.get(mod.id) ?? false;
          const locked = !mod.free && !hasPremium(guild, session?.user?.discordId);
          return (
            <li
              key={mod.id}
              className="flex items-center justify-between rounded-2xl border border-[#2a2c34] bg-[#14151a] px-4 py-3"
            >
              <div>
                <div className="font-medium">
                  {mod.name}
                  {!mod.free ? (
                    <span className="ml-2 text-xs text-[#5eead4]">Premium</span>
                  ) : null}
                </div>
                <p className="text-sm text-[#9aa0ae]">{mod.description}</p>
              </div>
              {locked ? (
                <span className="text-xs text-[#9aa0ae]">gesperrt</span>
              ) : (
                <form action={toggleModule}>
                  <input type="hidden" name="guildId" value={guildId} />
                  <input type="hidden" name="moduleId" value={mod.id} />
                  <input type="hidden" name="enabled" value={on ? "false" : "true"} />
                  <button className="rounded-full border border-[#2a2c34] px-3 py-1 text-sm">
                    {on ? "Aus" : "An"}
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
