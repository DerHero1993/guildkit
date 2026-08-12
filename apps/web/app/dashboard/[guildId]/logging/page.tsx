import { prisma } from "@guildkit/db";
import { saveLogConfig, testLog } from "@/app/actions/test";
import { fetchGuildChannels } from "@/lib/discord";
import { Flash, TestButton } from "@/components/Flash";

export default async function LoggingPage({
  params,
  searchParams,
}: {
  params: Promise<{ guildId: string }>;
  searchParams: Promise<{ saved?: string; tested?: string; error?: string }>;
}) {
  const { guildId } = await params;
  const { saved, tested, error } = await searchParams;
  const [config, channels] = await Promise.all([
    prisma.logConfig.findUnique({ where: { guildId } }),
    fetchGuildChannels(guildId).catch(() => []),
  ]);
  const textChannels = channels.filter((c) => c.type === 0);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Logging</h1>
      <Flash saved={saved} tested={tested} error={error} />
      <p className="mt-2 text-sm text-[#9aa0ae]">
        Löschen, Edits, Joins, Kicks, Bans und optional Voice in einen Channel schreiben.
      </p>
      <div className="mt-4">
        <TestButton action={testLog} guildId={guildId} label="Log testen" />
      </div>

      <form action={saveLogConfig} className="mt-8 space-y-4 rounded-2xl border border-[#2a2c34] bg-[#14151a] p-5">
        <input type="hidden" name="guildId" value={guildId} />
        <label className="block text-xs text-[#9aa0ae]">
          Log-Channel
          <select
            name="channelId"
            defaultValue={config?.channelId ?? ""}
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
        {(
          [
            ["messageDelete", "Nachrichten löschen", config?.messageDelete ?? true],
            ["messageEdit", "Nachrichten bearbeiten", config?.messageEdit ?? true],
            ["memberJoin", "Joins", config?.memberJoin ?? true],
            ["memberLeave", "Leaves", config?.memberLeave ?? true],
            ["memberKick", "Kicks", config?.memberKick ?? true],
            ["memberBan", "Bans", config?.memberBan ?? true],
            ["voice", "Voice-Bewegungen", config?.voice ?? false],
          ] as const
        ).map(([name, label, checked]) => (
          <label key={name} className="flex items-center gap-2 text-sm">
            <input type="checkbox" name={name} defaultChecked={checked} />
            {label}
          </label>
        ))}
        <button className="rounded-full bg-[#8b7cff] px-4 py-2 text-sm font-medium text-black">
          Speichern
        </button>
      </form>
    </div>
  );
}
