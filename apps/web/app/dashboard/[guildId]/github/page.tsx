import { prisma, stringArray } from "@guildkit/db";
import { GITHUB_EVENTS } from "@guildkit/shared";
import {
  addGitHubProject,
  createGitHubFeed,
  deleteGitHubFeed,
  deleteGitHubProject,
  publishGitHubProjects,
  saveGitHubShowcase,
  updateGitHubProject,
} from "@/app/actions/guild";
import { testGitHubProjects, testGithub } from "@/app/actions/test";
import { fetchGuildChannels } from "@/lib/discord";
import { Flash, TestButton } from "@/components/Flash";

export default async function GitHubPage({
  params,
  searchParams,
}: {
  params: Promise<{ guildId: string }>;
  searchParams: Promise<{ saved?: string; tested?: string; error?: string }>;
}) {
  const { guildId } = await params;
  const { saved, tested, error } = await searchParams;
  const publicUrl = process.env.PUBLIC_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const [feeds, projects, showcase, channels] = await Promise.all([
    prisma.gitHubFeed.findMany({ where: { guildId }, orderBy: { createdAt: "desc" } }),
    prisma.gitHubProject.findMany({ where: { guildId }, orderBy: { createdAt: "asc" } }),
    prisma.gitHubShowcase.findUnique({ where: { guildId } }),
    fetchGuildChannels(guildId).catch(() => []),
  ]);
  const textChannels = channels.filter((c) => c.type === 0);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">GitHub</h1>
      <Flash saved={saved} tested={tested} error={error} />
      <p className="mt-2 text-sm text-[#9aa0ae]">
        Projekte mit Links in Discord posten, plus Webhooks für Pushes/PRs.
      </p>

      <section className="mt-8 space-y-4 rounded-2xl border border-[#2a2c34] bg-[#14151a] p-5">
        <h2 className="font-medium">Projekt-Links</h2>
        <p className="text-sm text-[#9aa0ae]">
          Name + Link (volle URL oder owner/repo). Ist ein Channel gesetzt und die Liste einmal gepostet,
          aktualisiert Discord sich von allein, wenn du Projekte änderst.
        </p>
        <form action={saveGitHubShowcase} className="space-y-3">
          <input type="hidden" name="guildId" value={guildId} />
          <label className="block text-xs text-[#9aa0ae]">
            Channel für die Liste
            <select
              name="channelId"
              className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm text-white"
              defaultValue={showcase?.channelId ?? ""}
            >
              <option value="">Keiner</option>
              {textChannels.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.name}
                </option>
              ))}
            </select>
          </label>
          <input
            name="title"
            defaultValue={showcase?.title ?? "Projekte"}
            placeholder="Titel"
            className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
          />
          <textarea
            name="description"
            defaultValue={showcase?.description ?? "Unsere Repos — klick auf einen Button oder Link."}
            className="h-16 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
          />
          <button className="rounded-full border border-[#2a2c34] px-4 py-2 text-sm">
            Liste speichern
          </button>
        </form>

        <form action={addGitHubProject} className="space-y-3 border-t border-[#2a2c34] pt-4">
          <input type="hidden" name="guildId" value={guildId} />
          <input
            name="name"
            required
            placeholder="Projektname"
            className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
          />
          <input
            name="url"
            required
            placeholder="https://github.com/owner/repo oder owner/repo"
            className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
          />
          <input
            name="description"
            placeholder="Kurzbeschreibung (optional)"
            className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
          />
          <button className="rounded-full bg-[#8b7cff] px-4 py-2 text-sm font-medium text-black">
            Projekt hinzufügen
          </button>
        </form>

        <ul className="space-y-3">
          {projects.map((project) => (
            <li key={project.id} className="rounded-lg border border-[#2a2c34] p-3">
              <form action={updateGitHubProject} className="space-y-2">
                <input type="hidden" name="guildId" value={guildId} />
                <input type="hidden" name="projectId" value={project.id} />
                <input
                  name="name"
                  defaultValue={project.name}
                  className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
                />
                <input
                  name="url"
                  defaultValue={project.url}
                  className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 font-mono text-xs"
                />
                <input
                  name="description"
                  defaultValue={project.description ?? ""}
                  placeholder="Kurzbeschreibung"
                  className="w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-3">
                  <button className="rounded-full border border-[#2a2c34] px-3 py-1 text-xs">
                    Speichern
                  </button>
                  <a href={project.url} className="text-xs text-[#8b7cff] underline" target="_blank" rel="noreferrer">
                    Öffnen
                  </a>
                </div>
              </form>
              <form action={deleteGitHubProject} className="mt-2">
                <input type="hidden" name="guildId" value={guildId} />
                <input type="hidden" name="projectId" value={project.id} />
                <button className="text-xs text-red-400">Entfernen</button>
              </form>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2">
          <form action={publishGitHubProjects}>
            <input type="hidden" name="guildId" value={guildId} />
            <button className="rounded-full bg-[#8b7cff] px-4 py-2 text-sm font-medium text-black">
              Liste in Discord posten
            </button>
          </form>
          <TestButton action={testGitHubProjects} guildId={guildId} label="Liste testen" />
        </div>
      </section>

      <h2 className="mt-10 font-medium">Webhooks (Pushes / PRs)</h2>

      <form action={createGitHubFeed} className="mt-8 space-y-3 rounded-2xl border border-[#2a2c34] bg-[#14151a] p-5">
        <input type="hidden" name="guildId" value={guildId} />
        <label className="block text-xs text-[#9aa0ae]">
          Channel
          <select name="channelId" required className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm text-white">
            {textChannels.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-[#9aa0ae]">
          Nur dieses Repo (optional, z. B. owner/name)
          <input name="repo" placeholder="owner/repo" className="mt-1 w-full rounded-lg border border-[#2a2c34] bg-[#0c0d10] px-3 py-2 text-sm" />
        </label>
        <fieldset className="grid grid-cols-2 gap-2 text-sm">
          {GITHUB_EVENTS.map((event) => (
            <label key={event} className="flex items-center gap-2">
              <input type="checkbox" name="events" value={event} defaultChecked />
              {event}
            </label>
          ))}
        </fieldset>
        <button className="rounded-full bg-[#8b7cff] px-4 py-2 text-sm font-medium text-black">
          Feed anlegen
        </button>
      </form>

      <ul className="mt-8 space-y-4">
        {feeds.map((feed) => {
          const url = `${publicUrl}/api/webhooks/github/${feed.id}`;
          return (
            <li key={feed.id} className="rounded-2xl border border-[#2a2c34] bg-[#14151a] p-5">
              <div className="text-sm">
                Channel: <span className="font-mono">#{feed.channelId}</span>
                {feed.repo ? ` · ${feed.repo}` : " · alle Repos"}
              </div>
              <p className="mt-3 text-xs text-[#9aa0ae]">Payload URL</p>
              <code className="mt-1 block break-all rounded-lg bg-[#0c0d10] px-3 py-2 font-mono text-xs">
                {url}
              </code>
              <p className="mt-3 text-xs text-[#9aa0ae]">Secret</p>
              <code className="mt-1 block break-all rounded-lg bg-[#0c0d10] px-3 py-2 font-mono text-xs">
                {feed.secret}
              </code>
              <p className="mt-2 text-xs text-[#9aa0ae]">
                Content type: application/json · Events: {stringArray(feed.events).join(", ")}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <TestButton
                  action={testGithub}
                  guildId={guildId}
                  extra={{ feedId: feed.id }}
                  label="Push testen"
                />
                <form action={deleteGitHubFeed}>
                  <input type="hidden" name="guildId" value={guildId} />
                  <input type="hidden" name="feedId" value={feed.id} />
                  <button className="text-xs text-red-400">Feed löschen</button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
