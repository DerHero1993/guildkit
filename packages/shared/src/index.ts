export const MODULES = [
  {
    id: "tickets",
    name: "Tickets",
    description: "Support-Panels, private Kanäle, Claim, Transcripts.",
    free: true,
  },
  {
    id: "github",
    name: "GitHub",
    description: "Pushes, PRs, Issues und Releases in einen Channel.",
    free: true,
  },
  {
    id: "welcome",
    name: "Welcome",
    description: "Beitritt, Leave, Auto-Rollen und optionale DMs.",
    free: true,
  },
  {
    id: "moderation",
    name: "Moderation",
    description: "Warn, Timeout, Kick, Ban und Fall-Historie.",
    free: true,
  },
  {
    id: "automod",
    name: "Auto-Mod",
    description: "Spam, Links, Wortfilter, Raid-Schutz.",
    free: true,
  },
  {
    id: "logging",
    name: "Logging",
    description: "Nachrichten, Mitglieder, Rollen und Voice protokollieren.",
    free: true,
  },
  {
    id: "roles",
    name: "Rollen",
    description: "Button-, Select- und Reaktionsrollen.",
    free: true,
  },
  {
    id: "leveling",
    name: "Leveling",
    description: "XP, Ränge und Belohnungsrollen.",
    free: true,
  },
  {
    id: "commands",
    name: "Custom Commands",
    description: "Eigene Slash-Befehle und Auto-Antworten.",
    free: true,
  },
  {
    id: "scheduler",
    name: "Scheduler",
    description: "Geplante und wiederkehrende Nachrichten.",
    free: true,
  },
  {
    id: "automations",
    name: "Automationen",
    description: "Wenn-dann-Regeln ohne Commands.",
    free: false,
  },
  {
    id: "ai",
    name: "KI",
    description: "Ticket-Zusammenfassungen und kontextbezogene Moderation.",
    free: false,
  },
] as const;

export type ModuleId = (typeof MODULES)[number]["id"];

export const FREE_LIMITS = {
  ticketPanels: 3,
  githubFeeds: 2,
  customCommands: 15,
  automations: 0,
} as const;

export const PREMIUM_LIMITS = {
  ticketPanels: 50,
  githubFeeds: 25,
  customCommands: 200,
  automations: 100,
} as const;

export function botOwnerIds(): string[] {
  return (process.env.BOT_OWNER_IDS ?? "")
    .split(/[,;\s]+/)
    .map((id) => id.trim())
    .filter(Boolean);
}

export function isBotOwner(userId: string | null | undefined): boolean {
  if (!userId) return false;
  return botOwnerIds().includes(userId);
}

export function hasPremium(
  guild: { plan: string; ownerId: string } | null | undefined,
  userId?: string | null,
): boolean {
  if (isBotOwner(userId)) return true;
  if (!guild) return false;
  return guild.plan === "PREMIUM" || isBotOwner(guild.ownerId);
}

export function limitsFor(premium: boolean) {
  return premium ? PREMIUM_LIMITS : FREE_LIMITS;
}

export const GITHUB_EVENTS = [
  "push",
  "pull_request",
  "issues",
  "release",
  "star",
  "fork",
  "create",
  "delete",
] as const;

export type GitHubEvent = (typeof GITHUB_EVENTS)[number];

export const BOT_PERMISSIONS = [
  "ViewChannel",
  "SendMessages",
  "EmbedLinks",
  "AttachFiles",
  "ReadMessageHistory",
  "ManageChannels",
  "ManageRoles",
  "ManageWebhooks",
  "ModerateMembers",
  "KickMembers",
  "BanMembers",
  "AddReactions",
  "UseExternalEmojis",
].join(" ");

/** Permission bitfield for the invite URL (moderate but not Administrator). */
export const BOT_PERMISSION_BITS = String(
  0x40n | // Add Reactions
    0x400n | // View Channel
    0x800n | // Send Messages
    0x4000n | // Embed Links
    0x8000n | // Attach Files
    0x10000n | // Read Message History
    0x40000n | // Use External Emojis
    0x10n | // Manage Channels
    0x10000000n | // Manage Roles
    0x20000000n | // Manage Webhooks
    0x2n | // Kick Members
    0x4n | // Ban Members
    0x10000000000n, // Moderate Members (timeout)
);
