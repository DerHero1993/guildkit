import { prisma, stringArray } from "@guildkit/db";
import { createTicketPanel, deleteTicketPanel, updateTicketPanel } from "@/app/actions/guild";
import { testTicketPanel } from "@/app/actions/test";
import { fetchGuildChannels, fetchGuildRoles } from "@/lib/discord";
import { Flash, TestButton } from "@/components/Flash";

const TEXT = 0;
const CATEGORY = 4;

function options(channels: { id: string; name: string; type: number }[], type: number) {
  return channels
    .filter((c) => c.type === type)
    .map((c) => (
      <option key={c.id} value={c.id}>
        {c.name}
      </option>
    ));
}

export default async function TicketsPage({
  params,
  searchParams,
}: {
  params: Promise<{ guildId: string }>;
  searchParams: Promise<{ saved?: string; tested?: string; error?: string }>;
}) {
  const { guildId } = await params;
  const { saved, tested, error } = await searchParams;
  const [panels, channels, roles] = await Promise.all([
    prisma.ticketPanel.findMany({ where: { guildId }, orderBy: { createdAt: "desc" } }),
    fetchGuildChannels(guildId).catch(() => []),
    fetchGuildRoles(guildId).catch(() => []),
  ]);
  const staffRoles = roles.filter((r) => r.name !== "@everyone" && !r.managed);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Tickets</h1>
      <Flash saved={saved} tested={tested} error={error} />
      <p className="mt-2 text-sm text-[#9aa0ae]">
        Panel-Text, Button, Kategorie und Support-Rollen — genau so, wie du den Support haben willst.
      </p>

      <form action={createTicketPanel} className="mt-8 space-y-3 rounded-2xl border border-[#2a2c34] bg-[#14151a] p-5">
        <h2 className="font-medium">Neues Panel</h2>
        <input type="hidden" name="guildId" value={guildId} />
        <input
          name="title"
          required
          placeholder="Titel"
          className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
        />
        <textarea
          name="description"
          required
          placeholder="Beschreibung"
          className="h-24 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-[#9aa0ae]">
            Channel fürs Panel
            <select name="channelId" required className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm text-white">
              {options(channels, TEXT)}
            </select>
          </label>
          <label className="text-xs text-[#9aa0ae]">
            Ticket-Kategorie
            <select name="categoryId" className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm text-white">
              <option value="">Keine</option>
              {options(channels, CATEGORY)}
            </select>
          </label>
          <label className="text-xs text-[#9aa0ae]">
            Transcript-Channel
            <select name="transcriptChannelId" className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm text-white">
              <option value="">Keins</option>
              {options(channels, TEXT)}
            </select>
          </label>
          <label className="text-xs text-[#9aa0ae]">
            Button-Text
            <input name="buttonLabel" defaultValue="Ticket erstellen" className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm" />
          </label>
        </div>
        <label className="block text-xs text-[#9aa0ae]">
          Support-Rollen
          <select
            name="supportRoleIds"
            multiple
            className="mt-1 h-28 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm text-white"
          >
            {staffRoles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <textarea
          name="openMessage"
          defaultValue="{user} danke fürs Öffnen. Ein Teammitglied ist gleich da."
          className="h-20 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
        />
        <button className="rounded-full bg-[#8b7cff] px-4 py-2 text-sm font-medium text-black">
          Panel posten
        </button>
      </form>

      <ul className="mt-8 space-y-4">
        {panels.map((panel) => (
          <li key={panel.id} className="rounded-2xl border border-[#2a2c34] bg-[#14151a] p-5">
            <form action={updateTicketPanel} className="space-y-3">
              <input type="hidden" name="guildId" value={guildId} />
              <input type="hidden" name="panelId" value={panel.id} />
              <input
                name="title"
                defaultValue={panel.title}
                className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
              />
              <textarea
                name="description"
                defaultValue={panel.description}
                className="h-20 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <select name="channelId" defaultValue={panel.channelId} className="rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm">
                  {options(channels, TEXT)}
                </select>
                <select name="categoryId" defaultValue={panel.categoryId ?? ""} className="rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm">
                  <option value="">Keine Kategorie</option>
                  {options(channels, CATEGORY)}
                </select>
                <select
                  name="transcriptChannelId"
                  defaultValue={panel.transcriptChannelId ?? ""}
                  className="rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
                >
                  <option value="">Kein Transcript</option>
                  {options(channels, TEXT)}
                </select>
                <input
                  name="buttonLabel"
                  defaultValue={panel.buttonLabel}
                  className="rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
                />
                <input
                  name="color"
                  defaultValue={panel.color}
                  className="rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
                />
                <input
                  name="maxOpenPerUser"
                  type="number"
                  min={1}
                  defaultValue={panel.maxOpenPerUser}
                  className="rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
                />
              </div>
              <select
                name="supportRoleIds"
                multiple
                defaultValue={stringArray(panel.supportRoleIds)}
                className="h-24 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
              >
                {staffRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <textarea
                name="openMessage"
                defaultValue={panel.openMessage}
                className="h-16 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button className="rounded-full bg-[#8b7cff] px-4 py-1.5 text-sm font-medium text-black">
                  Speichern & Panel aktualisieren
                </button>
              </div>
            </form>
            <div className="mt-2 flex items-center gap-3">
              <TestButton
                action={testTicketPanel}
                guildId={guildId}
                extra={{ panelId: panel.id }}
                label="Panel testen"
              />
              <form action={deleteTicketPanel}>
                <input type="hidden" name="guildId" value={guildId} />
                <input type="hidden" name="panelId" value={panel.id} />
                <button className="text-xs text-red-400">Panel löschen</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
