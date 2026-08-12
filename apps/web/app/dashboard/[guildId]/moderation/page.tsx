import { prisma } from "@guildkit/db";
import { saveModConfig, testModWarn } from "@/app/actions/test";
import { fetchGuildChannels } from "@/lib/discord";
import { Flash, TestButton } from "@/components/Flash";

const TYPE_LABEL: Record<string, string> = {
  WARN: "Warnung",
  TIMEOUT: "Timeout",
  KICK: "Kick",
  BAN: "Ban",
};

export default async function ModerationPage({
  params,
  searchParams,
}: {
  params: Promise<{ guildId: string }>;
  searchParams: Promise<{ saved?: string; tested?: string; error?: string }>;
}) {
  const { guildId } = await params;
  const { saved, tested, error } = await searchParams;
  const [config, channels, cases] = await Promise.all([
    prisma.modConfig.findUnique({ where: { guildId } }),
    fetchGuildChannels(guildId).catch(() => []),
    prisma.modCase.findMany({
      where: { guildId },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);
  const textChannels = channels.filter((c) => c.type === 0);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Moderation</h1>
      <Flash saved={saved} tested={tested} error={error} />
      <p className="mt-2 text-sm text-[#9aa0ae]">
        Slash-Commands: <code>/mod warn</code>, <code>/mod timeout</code>, <code>/mod kick</code>,{" "}
        <code>/mod ban</code>, <code>/mod cases</code>. Test erzeugt eine Warnung ohne Strafe.
      </p>
      <div className="mt-4">
        <TestButton action={testModWarn} guildId={guildId} label="Warnung testen" />
      </div>

      <form action={saveModConfig} className="mt-8 space-y-4 rounded-2xl border border-[#2a2c34] bg-[#14151a] p-5">
        <input type="hidden" name="guildId" value={guildId} />
        <label className="block text-xs text-[#9aa0ae]">
          Mod-Log-Channel
          <select
            name="logChannelId"
            defaultValue={config?.logChannelId ?? ""}
            className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm text-white"
          >
            <option value="">Keiner</option>
            {textChannels.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-[#9aa0ae]">
          Standard-Timeout (Minuten)
          <input
            type="number"
            min={1}
            name="defaultTimeoutMinutes"
            defaultValue={config?.defaultTimeoutMinutes ?? 60}
            className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
          />
        </label>
        <button className="rounded-full bg-[#8b7cff] px-4 py-2 text-sm font-medium text-black">
          Speichern
        </button>
      </form>

      <h2 className="mt-10 text-lg font-medium">Letzte Cases</h2>
      <ul className="mt-3 space-y-2">
        {cases.length === 0 ? (
          <li className="text-sm text-[#9aa0ae]">Noch keine Cases.</li>
        ) : (
          cases.map((c) => (
            <li key={c.id} className="rounded-xl border border-[#2a2c34] bg-[#14151a] px-4 py-3 text-sm">
              <span className="font-medium">{TYPE_LABEL[c.type] ?? c.type}</span>
              {c.test ? <span className="ml-2 text-xs text-[#5eead4]">Test</span> : null}
              <span className="ml-2 text-[#9aa0ae]">
                User {c.userId.slice(-6)} · {c.reason || "kein Grund"}
              </span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
