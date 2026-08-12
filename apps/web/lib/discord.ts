const MANAGE_GUILD = 0x20;
const ADMINISTRATOR = 0x8;

export type DiscordGuild = {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
};

export function guildIconUrl(guild: Pick<DiscordGuild, "id" | "icon">) {
  if (!guild.icon) return null;
  return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=64`;
}

export function canManage(guild: DiscordGuild) {
  const perms = BigInt(guild.permissions);
  return guild.owner || Boolean(perms & BigInt(ADMINISTRATOR)) || Boolean(perms & BigInt(MANAGE_GUILD));
}

const guildCache = new Map<string, { at: number; guilds: DiscordGuild[] }>();

export async function fetchUserGuilds(accessToken: string) {
  const cached = guildCache.get(accessToken);
  if (cached && Date.now() - cached.at < 45_000) {
    return cached.guilds;
  }

  const res = await fetch("https://discord.com/api/v10/users/@me/guilds", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    if (cached) return cached.guilds;
    throw new Error("DISCORD_GUILDS");
  }
  const guilds = (await res.json()) as DiscordGuild[];
  guildCache.set(accessToken, { at: Date.now(), guilds });
  return guilds;
}

export type DiscordChannel = {
  id: string;
  name: string;
  type: number;
  parent_id?: string | null;
};

export async function fetchGuildChannels(guildId: string) {
  const token = process.env.DISCORD_TOKEN;
  if (!token) throw new Error("DISCORD_TOKEN fehlt.");
  const res = await fetch(`https://discord.com/api/v10/guilds/${guildId}/channels`, {
    headers: { Authorization: `Bot ${token}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Channels konnten nicht geladen werden. Ist der Bot auf dem Server?");
  }
  return (await res.json()) as DiscordChannel[];
}

export type DiscordRole = {
  id: string;
  name: string;
  managed: boolean;
};

export async function fetchGuildRoles(guildId: string) {
  const token = process.env.DISCORD_TOKEN;
  if (!token) throw new Error("DISCORD_TOKEN fehlt.");
  const res = await fetch(`https://discord.com/api/v10/guilds/${guildId}/roles`, {
    headers: { Authorization: `Bot ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return [] as DiscordRole[];
  return (await res.json()) as DiscordRole[];
}

export async function postChannelMessage(
  channelId: string,
  body: Record<string, unknown>,
) {
  const token = process.env.DISCORD_TOKEN;
  if (!token) throw new Error("DISCORD_TOKEN fehlt.");
  const res = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bot ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Discord-Nachricht fehlgeschlagen: ${text}`);
  }
  return res.json() as Promise<{ id: string }>;
}

export async function editChannelMessage(
  channelId: string,
  messageId: string,
  body: Record<string, unknown>,
) {
  const token = process.env.DISCORD_TOKEN;
  if (!token) throw new Error("DISCORD_TOKEN fehlt.");
  const res = await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
  if (!res.ok) return null;
  return res.json() as Promise<{ id: string }>;
}

export function panelMessagePayload(panel: {
  id: string;
  title: string;
  description: string;
  buttonLabel: string;
  buttonEmoji: string | null;
  color: string;
}) {
  const color = Number.parseInt(panel.color.replace("#", ""), 16) || 0x5865f2;
  const button: Record<string, unknown> = {
    type: 2,
    style: 1,
    label: panel.buttonLabel,
    custom_id: `ticket:open:${panel.id}`,
  };
  if (panel.buttonEmoji) button.emoji = { name: panel.buttonEmoji };

  return {
    embeds: [
      {
        title: panel.title,
        description: panel.description,
        color,
      },
    ],
    components: [{ type: 1, components: [button] }],
  };
}
