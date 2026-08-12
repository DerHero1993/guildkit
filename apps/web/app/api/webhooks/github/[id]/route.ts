import { NextRequest } from "next/server";
import { prisma } from "@guildkit/db";
import { deliverGitHubEvent, verifyGitHubSignature } from "@/lib/github";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const feed = await prisma.gitHubFeed.findUnique({ where: { id } });
  if (!feed) {
    return new Response("not found", { status: 404 });
  }

  const raw = await req.text();
  const signature = req.headers.get("x-hub-signature-256");
  if (!verifyGitHubSignature(raw, signature, feed.secret)) {
    return new Response("invalid signature", { status: 401 });
  }

  const event = req.headers.get("x-github-event") ?? "unknown";
  if (event === "ping") {
    return new Response("pong", { status: 200 });
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return new Response("invalid json", { status: 400 });
  }

  const result = await deliverGitHubEvent(id, event, payload);
  return new Response(result.ok ? "ok" : "failed", { status: result.status });
}
