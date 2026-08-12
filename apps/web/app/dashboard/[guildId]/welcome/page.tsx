import { prisma, stringArray } from "@guildkit/db";
import { saveWelcome } from "@/app/actions/guild";
import { testLeave, testWelcome } from "@/app/actions/test";
import { fetchGuildChannels, fetchGuildRoles } from "@/lib/discord";
import { Flash, TestButton } from "@/components/Flash";

export default async function WelcomePage({
  params,
  searchParams,
}: {
  params: Promise<{ guildId: string }>;
  searchParams: Promise<{ saved?: string; tested?: string; error?: string }>;
}) {
  const { guildId } = await params;
  const { saved, tested, error } = await searchParams;
  const [config, channels, roles] = await Promise.all([
    prisma.welcomeConfig.findUnique({ where: { guildId } }),
    fetchGuildChannels(guildId).catch(() => []),
    fetchGuildRoles(guildId).catch(() => []),
  ]);
  const textChannels = channels.filter((c) => c.type === 0);
  const assignable = roles.filter((r) => r.name !== "@everyone" && !r.managed);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Welcome</h1>
      <Flash saved={saved} tested={tested} error={error} />
      <div className="mt-4 flex flex-wrap gap-2">
        <TestButton action={testWelcome} guildId={guildId} label="Welcome testen" />
        <TestButton action={testLeave} guildId={guildId} label="Leave testen" />
      </div>
      <p className="mt-2 text-sm text-[#9aa0ae]">
        Platzhalter: {"{user}"} {"{username}"} {"{server}"} {"{memberCount}"}
      </p>

      <form action={saveWelcome} className="mt-8 space-y-4 rounded-2xl border border-[#2a2c34] bg-[#14151a] p-5">
        <input type="hidden" name="guildId" value={guildId} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="enabled" defaultChecked={config?.enabled ?? true} />
          Beitrittsnachricht aktiv
        </label>
        <label className="block text-xs text-[#9aa0ae]">
          Channel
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
        <textarea
          name="message"
          defaultValue={config?.message ?? "Willkommen {user} auf **{server}**!"}
          className="h-24 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
        />
        <label className="block text-xs text-[#9aa0ae]">
          Auto-Rollen (IDs, kommagetrennt — oder unten wählen und IDs kopieren)
          <input
            name="autoRoleIds"
            defaultValue={stringArray(config?.autoRoleIds).join(",")}
            className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
          />
        </label>
        <p className="text-xs text-[#9aa0ae]">
          Rollen: {assignable.map((r) => `${r.name} (${r.id})`).join(" · ") || "keine"}
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="dmEnabled" defaultChecked={config?.dmEnabled ?? false} />
          DM beim Join
        </label>
        <textarea
          name="dmMessage"
          defaultValue={config?.dmMessage ?? ""}
          placeholder="Optionale DM"
          className="h-20 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="leaveEnabled" defaultChecked={config?.leaveEnabled ?? false} />
          Leave-Nachricht
        </label>
        <select
          name="leaveChannelId"
          defaultValue={config?.leaveChannelId ?? ""}
          className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
        >
          <option value="">Keiner</option>
          {textChannels.map((c) => (
            <option key={c.id} value={c.id}>
              #{c.name}
            </option>
          ))}
        </select>
        <textarea
          name="leaveMessage"
          defaultValue={config?.leaveMessage ?? "{username} hat den Server verlassen."}
          className="h-20 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
        />
        <button className="rounded-full bg-[#8b7cff] px-4 py-2 text-sm font-medium text-black">
          Speichern
        </button>
      </form>
    </div>
  );
}
