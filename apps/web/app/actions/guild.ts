"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@guildkit/db";
import { GITHUB_EVENTS, MODULES, hasPremium, limitsFor } from "@guildkit/shared";
import { requireGuildAdmin } from "@/lib/access";
import { editChannelMessage, panelMessagePayload, postChannelMessage } from "@/lib/discord";
import { normalizeProjectUrl, projectListPayload } from "@/lib/projects";

function finish(guildId: string, page: string) {
  revalidatePath(`/dashboard/${guildId}/${page}`);
  redirect(`/dashboard/${guildId}/${page}?saved=1`);
}

export async function setModule(guildId: string, moduleId: string, enabled: boolean) {
  const { session, guild } = await requireGuildAdmin(guildId);
  const meta = MODULES.find((m) => m.id === moduleId);
  if (!meta) return;
  if (!meta.free && !hasPremium(guild, session.user?.discordId)) return;

  await prisma.guildModule.upsert({
    where: { guildId_moduleId: { guildId, moduleId } },
    update: { enabled },
    create: { guildId, moduleId, enabled },
  });
  revalidatePath(`/dashboard/${guildId}/modules`);
}

export async function toggleModule(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const moduleId = String(formData.get("moduleId"));
  const enabled = String(formData.get("enabled")) === "true";
  await setModule(guildId, moduleId, enabled);
  finish(guildId, "modules");
}

export async function saveWelcome(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  await requireGuildAdmin(guildId);

  await prisma.welcomeConfig.upsert({
    where: { guildId },
    update: {
      enabled: formData.get("enabled") === "on",
      channelId: String(formData.get("channelId") || "") || null,
      message: String(formData.get("message") || "Willkommen {user} auf **{server}**!"),
      dmEnabled: formData.get("dmEnabled") === "on",
      dmMessage: String(formData.get("dmMessage") || "") || null,
      leaveEnabled: formData.get("leaveEnabled") === "on",
      leaveChannelId: String(formData.get("leaveChannelId") || "") || null,
      leaveMessage: String(formData.get("leaveMessage") || "") || null,
      autoRoleIds: String(formData.get("autoRoleIds") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    },
    create: {
      guildId,
      enabled: formData.get("enabled") === "on",
      channelId: String(formData.get("channelId") || "") || null,
      message: String(formData.get("message") || "Willkommen {user} auf **{server}**!"),
      dmEnabled: formData.get("dmEnabled") === "on",
      dmMessage: String(formData.get("dmMessage") || "") || null,
      leaveEnabled: formData.get("leaveEnabled") === "on",
      leaveChannelId: String(formData.get("leaveChannelId") || "") || null,
      leaveMessage: String(formData.get("leaveMessage") || "") || null,
      autoRoleIds: String(formData.get("autoRoleIds") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    },
  });

  await prisma.guildModule.upsert({
    where: { guildId_moduleId: { guildId, moduleId: "welcome" } },
    update: { enabled: true },
    create: { guildId, moduleId: "welcome", enabled: true },
  });

  revalidatePath(`/dashboard/${guildId}/welcome`);
  redirect(`/dashboard/${guildId}/welcome?saved=1`);
}

export async function createTicketPanel(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const { guild, session } = await requireGuildAdmin(guildId);
  const limits = limitsFor(hasPremium(guild, session.user?.discordId));
  const count = await prisma.ticketPanel.count({ where: { guildId } });
  if (count >= limits.ticketPanels) {
    throw new Error(`Limit: ${limits.ticketPanels} Panels`);
  }

  const supportRoleIds = formData.getAll("supportRoleIds").map(String).filter(Boolean);

  const panel = await prisma.ticketPanel.create({
    data: {
      guildId,
      channelId: String(formData.get("channelId")),
      categoryId: String(formData.get("categoryId") || "") || null,
      title: String(formData.get("title") || "Support"),
      description: String(formData.get("description") || "Klicke auf den Button, um ein Ticket zu öffnen."),
      buttonLabel: String(formData.get("buttonLabel") || "Ticket erstellen"),
      color: String(formData.get("color") || "#5865F2"),
      supportRoleIds,
      openMessage: String(
        formData.get("openMessage") || "{user} danke fürs Öffnen. Ein Teammitglied ist gleich da.",
      ),
      maxOpenPerUser: Number(formData.get("maxOpenPerUser") || 1),
      transcriptChannelId: String(formData.get("transcriptChannelId") || "") || null,
    },
  });

  const payload = panelMessagePayload(panel);
  const message = await postChannelMessage(panel.channelId, payload);
  await prisma.ticketPanel.update({
    where: { id: panel.id },
    data: { messageId: message.id },
  });

  await prisma.guildModule.upsert({
    where: { guildId_moduleId: { guildId, moduleId: "tickets" } },
    update: { enabled: true },
    create: { guildId, moduleId: "tickets", enabled: true },
  });

  finish(guildId, "tickets");
}

export async function updateTicketPanel(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const panelId = String(formData.get("panelId"));
  await requireGuildAdmin(guildId);

  const supportRoleIds = formData.getAll("supportRoleIds").map(String).filter(Boolean);
  const panel = await prisma.ticketPanel.update({
    where: { id: panelId },
    data: {
      channelId: String(formData.get("channelId")),
      categoryId: String(formData.get("categoryId") || "") || null,
      title: String(formData.get("title")),
      description: String(formData.get("description")),
      buttonLabel: String(formData.get("buttonLabel")),
      color: String(formData.get("color") || "#5865F2"),
      supportRoleIds,
      openMessage: String(formData.get("openMessage")),
      maxOpenPerUser: Number(formData.get("maxOpenPerUser") || 1),
      transcriptChannelId: String(formData.get("transcriptChannelId") || "") || null,
    },
  });

  const payload = panelMessagePayload(panel);
  if (panel.messageId) {
    const edited = await editChannelMessage(panel.channelId, panel.messageId, payload);
    if (!edited) {
      const message = await postChannelMessage(panel.channelId, payload);
      await prisma.ticketPanel.update({
        where: { id: panel.id },
        data: { messageId: message.id },
      });
    }
  } else {
    const message = await postChannelMessage(panel.channelId, payload);
    await prisma.ticketPanel.update({
      where: { id: panel.id },
      data: { messageId: message.id },
    });
  }

  finish(guildId, "tickets");
}

export async function deleteTicketPanel(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const panelId = String(formData.get("panelId"));
  await requireGuildAdmin(guildId);
  await prisma.ticketPanel.delete({ where: { id: panelId } });
  finish(guildId, "tickets");
}

export async function createGitHubFeed(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const { guild, session } = await requireGuildAdmin(guildId);
  const limits = limitsFor(hasPremium(guild, session.user?.discordId));
  const count = await prisma.gitHubFeed.count({ where: { guildId } });
  if (count >= limits.githubFeeds) {
    throw new Error(`Limit: ${limits.githubFeeds} GitHub-Feeds`);
  }

  const events = formData.getAll("events").map(String).filter((e) =>
    (GITHUB_EVENTS as readonly string[]).includes(e),
  );

  await prisma.gitHubFeed.create({
    data: {
      guildId,
      channelId: String(formData.get("channelId")),
      repo: String(formData.get("repo") || "") || null,
      secret: randomBytes(24).toString("hex"),
      events: events.length ? events : [...GITHUB_EVENTS],
    },
  });

  await prisma.guildModule.upsert({
    where: { guildId_moduleId: { guildId, moduleId: "github" } },
    update: { enabled: true },
    create: { guildId, moduleId: "github", enabled: true },
  });

  finish(guildId, "github");
}

export async function deleteGitHubFeed(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const feedId = String(formData.get("feedId"));
  await requireGuildAdmin(guildId);
  await prisma.gitHubFeed.delete({ where: { id: feedId } });
  finish(guildId, "github");
}

export async function addGitHubProject(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  await requireGuildAdmin(guildId);
  const name = String(formData.get("name") || "").trim();
  const url = normalizeProjectUrl(String(formData.get("url") || ""));
  const description = String(formData.get("description") || "").trim() || null;
  if (!name || !url) {
    redirect(`/dashboard/${guildId}/github?error=Name+und+Link+werden+gebraucht`);
  }

  await prisma.gitHubProject.create({
    data: { guildId, name, url, description },
  });
  await prisma.guildModule.upsert({
    where: { guildId_moduleId: { guildId, moduleId: "github" } },
    update: { enabled: true },
    create: { guildId, moduleId: "github", enabled: true },
  });
  await syncProjectList(guildId);
  finish(guildId, "github");
}

export async function deleteGitHubProject(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const projectId = String(formData.get("projectId"));
  await requireGuildAdmin(guildId);
  await prisma.gitHubProject.delete({ where: { id: projectId } });
  await syncProjectList(guildId);
  finish(guildId, "github");
}

export async function updateGitHubProject(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  const projectId = String(formData.get("projectId"));
  await requireGuildAdmin(guildId);
  const name = String(formData.get("name") || "").trim();
  const url = normalizeProjectUrl(String(formData.get("url") || ""));
  const description = String(formData.get("description") || "").trim() || null;
  if (!name || !url) {
    redirect(`/dashboard/${guildId}/github?error=Name+und+Link+werden+gebraucht`);
  }
  await prisma.gitHubProject.update({
    where: { id: projectId },
    data: { name, url, description },
  });
  await syncProjectList(guildId);
  finish(guildId, "github");
}

async function syncProjectList(guildId: string) {
  const [showcase, projects] = await Promise.all([
    prisma.gitHubShowcase.findUnique({ where: { guildId } }),
    prisma.gitHubProject.findMany({ where: { guildId }, orderBy: { createdAt: "asc" } }),
  ]);
  if (!showcase?.channelId) return;

  const payload = projectListPayload(
    {
      title: showcase.title || "Projekte",
      description: showcase.description || "Unsere Repos — klick auf einen Button oder Link.",
    },
    projects,
    false,
  );

  if (projects.length === 0) {
    payload.embeds[0]!.description = "Aktuell keine Projekte eingetragen.";
    payload.embeds[0]!.fields = [];
    payload.components = [];
  }

  if (showcase.messageId) {
    const edited = await editChannelMessage(showcase.channelId, showcase.messageId, payload);
    if (edited) return;
  }

  if (projects.length === 0) return;

  const message = await postChannelMessage(showcase.channelId, payload);
  await prisma.gitHubShowcase.update({
    where: { guildId },
    data: { messageId: message.id },
  });
}

async function publishProjectList(guildId: string, test: boolean) {
  const [showcase, projects] = await Promise.all([
    prisma.gitHubShowcase.findUnique({ where: { guildId } }),
    prisma.gitHubProject.findMany({ where: { guildId }, orderBy: { createdAt: "asc" } }),
  ]);
  const channelId = String(showcase?.channelId || "");
  if (!channelId) {
    redirect(`/dashboard/${guildId}/github?error=Kein+Channel+für+die+Projektliste`);
  }
  if (projects.length === 0) {
    redirect(`/dashboard/${guildId}/github?error=Noch+keine+Projekte`);
  }

  const payload = projectListPayload(
    {
      title: showcase?.title || "Projekte",
      description: showcase?.description || "Unsere Repos — klick auf einen Button oder Link.",
    },
    projects,
    test,
  );

  if (!test && showcase?.messageId) {
    const edited = await editChannelMessage(channelId, showcase.messageId, payload);
    if (edited) return;
  }

  const message = await postChannelMessage(channelId, payload);
  if (!test) {
    await prisma.gitHubShowcase.upsert({
      where: { guildId },
      update: { messageId: message.id, channelId },
      create: { guildId, channelId, messageId: message.id },
    });
  }
}

export async function saveGitHubShowcase(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  await requireGuildAdmin(guildId);
  const channelId = String(formData.get("channelId") || "") || null;
  const existing = await prisma.gitHubShowcase.findUnique({ where: { guildId } });
  const channelChanged = existing?.channelId !== channelId;

  await prisma.gitHubShowcase.upsert({
    where: { guildId },
    update: {
      channelId,
      title: String(formData.get("title") || "Projekte"),
      description: String(formData.get("description") || ""),
      ...(channelChanged ? { messageId: null } : {}),
    },
    create: {
      guildId,
      channelId,
      title: String(formData.get("title") || "Projekte"),
      description: String(formData.get("description") || ""),
    },
  });
  await syncProjectList(guildId);
  finish(guildId, "github");
}

export async function publishGitHubProjects(formData: FormData) {
  const guildId = String(formData.get("guildId"));
  await requireGuildAdmin(guildId);
  await publishProjectList(guildId, false);
  redirect(`/dashboard/${guildId}/github?tested=1`);
}
