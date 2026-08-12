export function normalizeProjectUrl(input: string) {
  const trimmed = input.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[\w.-]+\/[\w.-]+$/.test(trimmed)) return `https://github.com/${trimmed}`;
  return trimmed;
}

export function projectListPayload(
  showcase: { title: string; description: string },
  projects: { name: string; url: string; description: string | null }[],
  test = false,
) {
  const fields = projects.slice(0, 25).map((project) => ({
    name: project.name.slice(0, 256),
    value: `${project.description ? `${project.description.slice(0, 180)}\n` : ""}[Repository](${project.url})`,
    inline: true,
  }));

  const components: { type: number; components: Record<string, unknown>[] }[] = [];
  for (let i = 0; i < Math.min(projects.length, 25); i += 5) {
    components.push({
      type: 1,
      components: projects.slice(i, i + 5).map((project) => ({
        type: 2,
        style: 5,
        label: project.name.slice(0, 80),
        url: project.url,
      })),
    });
  }

  return {
    embeds: [
      {
        title: test ? `Test · ${showcase.title}` : showcase.title,
        description: showcase.description || undefined,
        color: 0x238636,
        fields,
        footer: test ? { text: "Guildkit Test · Projekte" } : undefined,
      },
    ],
    components,
  };
}
