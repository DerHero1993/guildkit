import {
  AuditLogEvent,
  EmbedBuilder,
  PermissionFlagsBits,
  type GuildBan,
  type GuildMember,
  type Message,
  type PartialGuildMember,
  type PartialMessage,
  type VoiceState,
} from "discord.js";
import { prisma } from "@guildkit/db";
import { isModuleEnabled } from "../lib/guilds.js";

async function logChannel(guildId: string) {
  if (!(await isModuleEnabled(guildId, "logging"))) return null;
  const config = await prisma.logConfig.findUnique({ where: { guildId } });
  if (!config?.channelId) return null;
  return config;
}

async function post(guildId: string, channelId: string, embed: EmbedBuilder) {
  const guild = await prisma.guild.findUnique({ where: { id: guildId } });
  if (!guild) return;
  const token = process.env.DISCORD_TOKEN;
  if (!token) return;
  await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bot ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ embeds: [embed.toJSON()] }),
  }).catch(() => undefined);
}

export function sampleLogEmbed() {
  return new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("Test · Logging")
    .setDescription("So sieht ein Log-Eintrag aus. Dieses Event ist nur ein Test, nichts wurde gelöscht.")
    .addFields({ name: "Beispiel", value: "Nachricht gelöscht in #allgemein" })
    .setTimestamp();
}

export async function sendLogTest(guildId: string) {
  const config = await logChannel(guildId);
  if (!config?.channelId) throw new Error("Kein Log-Channel eingestellt.");
  await post(guildId, config.channelId, sampleLogEmbed());
}

export async function logMessageDelete(message: Message | PartialMessage) {
  if (!message.guildId) return;
  const config = await logChannel(message.guildId);
  if (!config?.messageDelete) return;
  const author = message.author ? `${message.author.tag} (${message.author.id})` : "unbekannt";
  const content = message.partial || !message.content ? "_(Inhalt nicht im Cache)_" : message.content.slice(0, 1000);
  const embed = new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle("Nachricht gelöscht")
    .setDescription(content)
    .addFields(
      { name: "Autor", value: author, inline: true },
      { name: "Channel", value: message.channelId ? `<#${message.channelId}>` : "?", inline: true },
    )
    .setTimestamp();
  await post(message.guildId, config.channelId!, embed);
}

export async function logMessageEdit(oldMsg: Message | PartialMessage, newMsg: Message | PartialMessage) {
  if (!newMsg.guildId || newMsg.author?.bot) return;
  const config = await logChannel(newMsg.guildId);
  if (!config?.messageEdit) return;
  const before = oldMsg.partial || !oldMsg.content ? "_(nicht im Cache)_" : oldMsg.content.slice(0, 500);
  const after = newMsg.partial || !newMsg.content ? "_(leer)_" : newMsg.content.slice(0, 500);
  if (before === after) return;
  const embed = new EmbedBuilder()
    .setColor(0xfee75c)
    .setTitle("Nachricht bearbeitet")
    .addFields(
      { name: "Vorher", value: before || "—" },
      { name: "Nachher", value: after || "—" },
      { name: "Autor", value: newMsg.author ? `${newMsg.author.tag}` : "?", inline: true },
      { name: "Channel", value: `<#${newMsg.channelId}>`, inline: true },
    )
    .setTimestamp();
  await post(newMsg.guildId, config.channelId!, embed);
}

export async function logMemberJoin(member: GuildMember) {
  const config = await logChannel(member.guild.id);
  if (!config?.memberJoin) return;
  const embed = new EmbedBuilder()
    .setColor(0x57f287)
    .setTitle("Mitglied beigetreten")
    .setDescription(`${member.user} (${member.user.tag})`)
    .setThumbnail(member.user.displayAvatarURL())
    .addFields({ name: "Account erstellt", value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>` })
    .setTimestamp();
  await post(member.guild.id, config.channelId!, embed);
}

export async function logMemberLeave(member: GuildMember | PartialGuildMember) {
  const config = await logChannel(member.guild.id);
  if (!config) return;

  let kicked = false;
  if (config.memberKick && member.guild.members.me?.permissions.has(PermissionFlagsBits.ViewAuditLog)) {
    const logs = await member.guild.fetchAuditLogs({ type: AuditLogEvent.MemberKick, limit: 1 }).catch(() => null);
    const entry = logs?.entries.first();
    if (entry && entry.targetId === member.id && Date.now() - entry.createdTimestamp < 8000) {
      kicked = true;
      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setTitle("Mitglied gekickt")
        .setDescription(`${member.user?.tag ?? member.id}`)
        .addFields(
          { name: "Von", value: entry.executor ? `${entry.executor.tag}` : "?", inline: true },
          { name: "Grund", value: entry.reason || "—", inline: true },
        )
        .setTimestamp();
      await post(member.guild.id, config.channelId!, embed);
    }
  }

  if (!kicked && config.memberLeave) {
    const embed = new EmbedBuilder()
      .setColor(0x99aab5)
      .setTitle("Mitglied verlassen")
      .setDescription(`${member.user?.tag ?? member.id}`)
      .setTimestamp();
    await post(member.guild.id, config.channelId!, embed);
  }
}

export async function logBan(ban: GuildBan) {
  const config = await logChannel(ban.guild.id);
  if (!config?.memberBan) return;
  const embed = new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle("Mitglied gebannt")
    .setDescription(`${ban.user.tag} (${ban.user.id})`)
    .addFields({ name: "Grund", value: ban.reason || "—" })
    .setTimestamp();
  await post(ban.guild.id, config.channelId!, embed);
}

export async function logVoice(oldState: VoiceState, newState: VoiceState) {
  if (!newState.guild.id) return;
  const config = await logChannel(newState.guild.id);
  if (!config?.voice) return;
  const user = newState.member?.user ?? oldState.member?.user;
  if (!user) return;

  let text = "";
  if (!oldState.channelId && newState.channelId) text = `Join in <#${newState.channelId}>`;
  else if (oldState.channelId && !newState.channelId) text = `Leave aus <#${oldState.channelId}>`;
  else if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
    text = `<#${oldState.channelId}> → <#${newState.channelId}>`;
  }
  if (!text) return;

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("Voice")
    .setDescription(`${user.tag}: ${text}`)
    .setTimestamp();
  await post(newState.guild.id, config.channelId!, embed);
}
