import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma, stringArray } from "@guildkit/db";

function hexColor(event: string) {
  switch (event) {
    case "push":
      return 0x238636;
    case "pull_request":
      return 0x1f6feb;
    case "issues":
      return 0xd29922;
    case "release":
      return 0xa371f7;
    case "star":
      return 0xe3b341;
    default:
      return 0x8b949e;
  }
}

export function verifyGitHubSignature(rawBody: string, signature: string | null, secret: string) {
  if (!signature?.startsWith("sha256=")) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`;
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function githubToEmbed(event: string, payload: Record<string, unknown>) {
  const repo = payload.repository as { full_name?: string; html_url?: string } | undefined;
  const sender = payload.sender as { login?: string; html_url?: string } | undefined;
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
      color: hexColor(event),
      footer: { text: `${ref} · ${sender?.login ?? ""}`.trim() },
    };
  }

  if (event === "pull_request") {
    const pr = payload.pull_request as {
      title?: string;
      html_url?: string;
      body?: string;
      user?: { login?: string };
      merged?: boolean;
    };
    const action = String(payload.action ?? "updated");
    return {
      title: `PR ${action}: ${pr?.title ?? ""}`,
      url: pr?.html_url,
      description: (pr?.body ?? "").slice(0, 400) || undefined,
      color: hexColor(event),
      footer: { text: `${repoName} · ${pr?.user?.login ?? sender?.login ?? ""}` },
    };
  }

  if (event === "issues") {
    const issue = payload.issue as { title?: string; html_url?: string; body?: string };
    const action = String(payload.action ?? "updated");
    return {
      title: `Issue ${action}: ${issue?.title ?? ""}`,
      url: issue?.html_url,
      description: (issue?.body ?? "").slice(0, 400) || undefined,
      color: hexColor(event),
      footer: { text: repoName },
    };
  }

  if (event === "release") {
    const release = payload.release as { name?: string; html_url?: string; body?: string; tag_name?: string };
    return {
      title: `Release ${release?.name || release?.tag_name || ""}`,
      url: release?.html_url,
      description: (release?.body ?? "").slice(0, 800) || undefined,
      color: hexColor(event),
      footer: { text: repoName },
    };
  }

  if (event === "star") {
    const action = String(payload.action ?? "created");
    return {
      title: action === "deleted" ? `Unstar ${repoName}` : `Neuer Star: ${repoName}`,
      url: repo?.html_url,
      color: hexColor(event),
      footer: { text: sender?.login ?? "" },
    };
  }

  return {
    title: `${event} · ${repoName}`,
    url: repo?.html_url,
    color: hexColor(event),
    footer: { text: sender?.login ?? "" },
  };
}

export async function deliverGitHubEvent(feedId: string, event: string, payload: Record<string, unknown>) {
  const feed = await prisma.gitHubFeed.findUnique({ where: { id: feedId } });
  if (!feed) return { ok: false, status: 404 as const };

  const events = stringArray(feed.events);
  if (events.length > 0 && !events.includes(event)) {
    return { ok: true, status: 204 as const };
  }

  const repo = payload.repository as { full_name?: string } | undefined;
  if (feed.repo && repo?.full_name && feed.repo.toLowerCase() !== repo.full_name.toLowerCase()) {
    return { ok: true, status: 204 as const };
  }

  const embed = githubToEmbed(event, payload);
  const token = process.env.DISCORD_TOKEN;
  if (!token) return { ok: false, status: 500 as const };

  const res = await fetch(`https://discord.com/api/v10/channels/${feed.channelId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bot ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ embeds: [embed] }),
  });

  if (!res.ok) return { ok: false, status: 502 as const };
  return { ok: true, status: 200 as const };
}
