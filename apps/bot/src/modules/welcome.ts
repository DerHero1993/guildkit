import { EmbedBuilder, type GuildMember, type PartialGuildMember } from "discord.js";
import { prisma, stringArray } from "@guildkit/db";
import { isModuleEnabled } from "../lib/guilds.js";
import { memberVars, renderTemplate } from "../lib/format.js";

function varsFor(member: GuildMember | PartialGuildMember) {
  return memberVars({
    id: member.user?.id,
    username: member.user?.username,
    guildName: member.guild.name,
    memberCount: member.guild.memberCount,
  });
}

export function welcomeEmbed(description: string, avatarUrl?: string | null, test = false) {
  const embed = new EmbedBuilder()
    .setColor(0x57f287)
    .setDescription(description);
  if (avatarUrl) embed.setThumbnail(avatarUrl);
  if (test) embed.setFooter({ text: "Guildkit Test · Welcome" });
  return embed;
}

export function leaveEmbed(description: string, test = false) {
  const embed = new EmbedBuilder().setColor(0xed4245).setDescription(description);
  if (test) embed.setFooter({ text: "Guildkit Test · Leave" });
  return embed;
}

export async function handleMemberJoin(member: GuildMember) {
  if (!(await isModuleEnabled(member.guild.id, "welcome"))) return;

  const config = await prisma.welcomeConfig.findUnique({ where: { guildId: member.guild.id } });
  if (!config?.enabled) return;

  const autoRoleIds = stringArray(config.autoRoleIds);
  if (autoRoleIds.length > 0) {
    await member.roles.add(autoRoleIds).catch(() => undefined);
  }

  if (config.channelId) {
    const channel = await member.guild.channels.fetch(config.channelId).catch(() => null);
    if (channel?.isTextBased() && !channel.isDMBased()) {
      await channel.send({
        embeds: [
          welcomeEmbed(
            renderTemplate(config.message, varsFor(member)),
            member.user.displayAvatarURL(),
          ),
        ],
      });
    }
  }

  if (config.dmEnabled && config.dmMessage && member.user) {
    await member.send(renderTemplate(config.dmMessage, varsFor(member))).catch(() => undefined);
  }
}

export async function handleMemberLeave(member: GuildMember | PartialGuildMember) {
  if (!(await isModuleEnabled(member.guild.id, "welcome"))) return;

  const config = await prisma.welcomeConfig.findUnique({ where: { guildId: member.guild.id } });
  if (!config?.leaveEnabled || !config.leaveChannelId || !config.leaveMessage) return;

  const channel = await member.guild.channels.fetch(config.leaveChannelId).catch(() => null);
  if (channel?.isTextBased() && !channel.isDMBased()) {
    await channel.send({
      embeds: [leaveEmbed(renderTemplate(config.leaveMessage, varsFor(member)))],
    });
  }
}

export async function sendWelcomeTest(member: GuildMember) {
  const config = await prisma.welcomeConfig.findUnique({ where: { guildId: member.guild.id } });
  if (!config?.channelId) {
    throw new Error("Kein Welcome-Channel eingestellt.");
  }
  const channel = await member.guild.channels.fetch(config.channelId);
  if (!channel?.isTextBased() || channel.isDMBased()) {
    throw new Error("Welcome-Channel nicht gefunden.");
  }
  await channel.send({
    embeds: [
      welcomeEmbed(
        renderTemplate(config.message, varsFor(member)),
        member.user.displayAvatarURL(),
        true,
      ),
    ],
  });
}

export async function sendLeaveTest(member: GuildMember) {
  const config = await prisma.welcomeConfig.findUnique({ where: { guildId: member.guild.id } });
  if (!config?.leaveChannelId || !config.leaveMessage) {
    throw new Error("Leave-Nachricht oder Channel fehlt.");
  }
  const channel = await member.guild.channels.fetch(config.leaveChannelId);
  if (!channel?.isTextBased() || channel.isDMBased()) {
    throw new Error("Leave-Channel nicht gefunden.");
  }
  await channel.send({
    embeds: [leaveEmbed(renderTemplate(config.leaveMessage, varsFor(member)), true)],
  });
}
