"use server";

import { redirect } from "next/navigation";
import { prisma } from "@guildkit/db";
import { requireGuildAdmin } from "@/lib/access";
import { postChannelMessage } from "@/lib/discord";
import { githubToEmbed } from "@/lib/github";
import { projectListPayload } from "@/lib/projects";

function go(guildId: string, page: string, query: string) {
  redirect(`/dashboard/${guildId}/${page}?${query}`);
}

function render(template: string, vars: Record<string, string>) {
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, value);
  }
  return out;
}

export async function testWelcome(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const { session, discordGuild } = await requireGuildAdmin(guildId);
  const config = await prisma.welcomeConfig.findUnique({ where: { guildId } });
  if (!config?.channelId) go(guildId, "welcome", "error=Kein+Welcome-Channel");

  const userId = session.user?.discordId ?? "0";
  const name = session.user?.name ?? "Admin";
  const text = render(config!.message, {
    user: `<@${userId}>`,
    username: name,
    server: discordGuild.name,
    memberCount: "?",
  });

  await postChannelMessage(config!.channelId!, {
    embeds: [
      {
        color: 0x57f287,
        description: text,
        footer: { text: "Guildkit Test · Welcome" },
      },
    ],
  });
  go(guildId, "welcome", "tested=1");
}

export async function testLeave(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const { session, discordGuild } = await requireGuildAdmin(guildId);
  const config = await prisma.welcomeConfig.findUnique({ where: { guildId } });
  if (!config?.leaveChannelId || !config.leaveMessage) {
    go(guildId, "welcome", "error=Leave+nicht+eingerichtet");
  }
  const name = session.user?.name ?? "Admin";
  await postChannelMessage(config!.leaveChannelId!, {
    embeds: [
      {
        color: 0xed4245,
        description: render(config!.leaveMessage!, {
          user: `<@${session.user?.discordId ?? "0"}>`,
          username: name,
          server: discordGuild.name,
          memberCount: "?",
        }),
        footer: { text: "Guildkit Test · Leave" },
      },
    ],
  });
  go(guildId, "welcome", "tested=1");
}

export async function testGithub(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const feedId = String(formData.get("feedId") || "");
  await requireGuildAdmin(guildId);
  const feed = feedId
    ? await prisma.gitHubFeed.findFirst({ where: { id: feedId, guildId } })
    : await prisma.gitHubFeed.findFirst({ where: { guildId } });
  if (!feed) go(guildId, "github", "error=Kein+Feed");

  const embed = githubToEmbed("push", {
    ref: "refs/heads/main",
    compare: "https://github.com/guildkit/demo",
    repository: { full_name: feed!.repo || "guildkit/demo", html_url: "https://github.com/guildkit/demo" },
    sender: { login: "guildkit-test" },
    commits: [
      {
        id: "abc1234deadbeef",
        message: "Test-Commit von Guildkit",
        url: "https://github.com/guildkit/demo/commit/abc1234",
      },
    ],
  });
  await postChannelMessage(feed!.channelId, {
    embeds: [{ ...embed, footer: { text: `${embed.footer?.text ?? ""} · Test`.trim() } }],
  });
  go(guildId, "github", "tested=1");
}

export async function testGitHubProjects(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  await requireGuildAdmin(guildId);
  const [showcase, projects] = await Promise.all([
    prisma.gitHubShowcase.findUnique({ where: { guildId } }),
    prisma.gitHubProject.findMany({ where: { guildId }, orderBy: { createdAt: "asc" } }),
  ]);
  if (!showcase?.channelId) go(guildId, "github", "error=Kein+Channel+für+die+Projektliste");
  if (projects.length === 0) go(guildId, "github", "error=Noch+keine+Projekte");

  await postChannelMessage(
    showcase!.channelId!,
    projectListPayload(
      {
        title: showcase!.title || "Projekte",
        description: showcase!.description || "",
      },
      projects,
      true,
    ),
  );
  go(guildId, "github", "tested=1");
}

export async function testTicketPanel(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const panelId = String(formData.get("panelId"));
  await requireGuildAdmin(guildId);
  const panel = await prisma.ticketPanel.findFirst({ where: { id: panelId, guildId } });
  if (!panel) go(guildId, "tickets", "error=Panel+fehlt");

  await postChannelMessage(panel!.channelId, {
    embeds: [
      {
        title: `Test · ${panel!.title}`,
        description: `${panel!.description}\n\n_Nur eine Vorschau — es wurde kein Ticket eröffnet._\nÖffnen-Text: ${panel!.openMessage}`,
        color: Number.parseInt(panel!.color.replace("#", ""), 16) || 0x5865f2,
        footer: { text: "Guildkit Test · Tickets" },
      },
    ],
  });
  go(guildId, "tickets", "tested=1");
}

export async function testLog(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  await requireGuildAdmin(guildId);
  const config = await prisma.logConfig.findUnique({ where: { guildId } });
  if (!config?.channelId) go(guildId, "logging", "error=Kein+Log-Channel");

  await postChannelMessage(config!.channelId!, {
    embeds: [
      {
        color: 0x5865f2,
        title: "Test · Logging",
        description: "So sieht ein Log-Eintrag aus. Nichts wurde wirklich gelöscht.",
        fields: [{ name: "Beispiel", value: "Nachricht gelöscht in #allgemein" }],
        footer: { text: "Guildkit Test · Logging" },
      },
    ],
  });
  go(guildId, "logging", "tested=1");
}

export async function testModWarn(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const { session } = await requireGuildAdmin(guildId);
  const config = await prisma.modConfig.findUnique({ where: { guildId } });
  const userId = session.user?.discordId ?? "0";
  const record = await prisma.modCase.create({
    data: {
      guildId,
      userId,
      moderatorId: userId,
      type: "WARN",
      reason: "Testwarnung — keine echte Strafe.",
      test: true,
    },
  });

  if (config?.logChannelId) {
    await postChannelMessage(config.logChannelId, {
      embeds: [
        {
          color: 0xfee75c,
          title: "Test · Warnung",
          fields: [
            { name: "User", value: `<@${userId}>`, inline: true },
            { name: "Grund", value: "Testwarnung — keine echte Strafe." },
          ],
          footer: { text: `Case ${record.id.slice(0, 8)} · kein echter Case` },
        },
      ],
    });
  }
  go(guildId, "moderation", "tested=1");
}

export async function saveLogConfig(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  await requireGuildAdmin(guildId);
  await prisma.logConfig.upsert({
    where: { guildId },
    update: {
      channelId: String(formData.get("channelId") || "") || null,
      messageDelete: formData.get("messageDelete") === "on",
      messageEdit: formData.get("messageEdit") === "on",
      memberJoin: formData.get("memberJoin") === "on",
      memberLeave: formData.get("memberLeave") === "on",
      memberBan: formData.get("memberBan") === "on",
      memberKick: formData.get("memberKick") === "on",
      voice: formData.get("voice") === "on",
    },
    create: {
      guildId,
      channelId: String(formData.get("channelId") || "") || null,
      messageDelete: formData.get("messageDelete") === "on",
      messageEdit: formData.get("messageEdit") === "on",
      memberJoin: formData.get("memberJoin") === "on",
      memberLeave: formData.get("memberLeave") === "on",
      memberBan: formData.get("memberBan") === "on",
      memberKick: formData.get("memberKick") === "on",
      voice: formData.get("voice") === "on",
    },
  });
  await prisma.guildModule.upsert({
    where: { guildId_moduleId: { guildId, moduleId: "logging" } },
    update: { enabled: true },
    create: { guildId, moduleId: "logging", enabled: true },
  });
  go(guildId, "logging", "saved=1");
}

export async function saveModConfig(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  await requireGuildAdmin(guildId);
  await prisma.modConfig.upsert({
    where: { guildId },
    update: {
      logChannelId: String(formData.get("logChannelId") || "") || null,
      defaultTimeoutMinutes: Number(formData.get("defaultTimeoutMinutes") || 60),
    },
    create: {
      guildId,
      logChannelId: String(formData.get("logChannelId") || "") || null,
      defaultTimeoutMinutes: Number(formData.get("defaultTimeoutMinutes") || 60),
    },
  });
  await prisma.guildModule.upsert({
    where: { guildId_moduleId: { guildId, moduleId: "moderation" } },
    update: { enabled: true },
    create: { guildId, moduleId: "moderation", enabled: true },
  });
  go(guildId, "moderation", "saved=1");
}
