export function githubToEmbed(event: string, payload: Record<string, unknown>) {
  const repo = payload.repository as { full_name?: string; html_url?: string } | undefined;
  const sender = payload.sender as { login?: string } | undefined;
  const repoName = repo?.full_name ?? "unbekanntes Repo";

  if (event === "push") {
    const ref = String(payload.ref ?? "").replace("refs/heads/", "");
    const commits = (payload.commits as { id: string; message: string; url: string }[] | undefined) ?? [];
    const compare = String(payload.compare ?? repo?.html_url ?? "");
    const lines = commits
      .slice(0, 8)
      .map((c) => `[\`${c.id.slice(0, 7)}\`](${c.url}) ${c.message.split("\n")[0]}`);
    return {
      title: `Push auf ${repoName}`,
      url: compare,
      description: lines.join("\n") || "_Keine Commits im Payload._",
      color: 0x238636,
      footer: { text: `${ref} · ${sender?.login ?? ""}`.trim() },
    };
  }

  return {
    title: `${event} · ${repoName}`,
    url: repo?.html_url,
    color: 0x8b949e,
    footer: { text: sender?.login ?? "" },
  };
}
