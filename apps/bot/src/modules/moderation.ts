import {
  EmbedBuilder,
  type ChatInputCommandInteraction,
  type GuildMember,
} from "discord.js";
import { prisma } from "@guildkit/db";
import { isModuleEnabled } from "../lib/guilds.js";

const TYPES: Record<string, string> = {
  WARN: "Warnung",
  TIMEOUT: "Timeout",
  KICK: "Kick",
  BAN: "Ban",
};

export async function createCase(input: {
  guildId: string;
  userId: string;
  moderatorId: string;
  type: string;
  reason?: string | null;
  durationMin?: number | null;
  test?: boolean;
}) {
  return prisma.modCase.create({
    data: {
      guildId: input.guildId,
      userId: input.userId,
      moderatorId: input.moderatorId,
      type: input.type,
      reason: input.reason ?? null,
      durationMin: input.durationMin ?? null,
      test: input.test ?? false,
    },
  });
}

export function caseEmbed(input: {
  type: string;
  userTag: string;
  userId: string;
  moderatorTag: string;
  reason?: string | null;
  durationMin?: number | null;
  test?: boolean;
  caseId?: string;
}) {
  const embed = new EmbedBuilder()
    .setColor(input.type === "WARN" ? 0xfee75c : 0xed4245)
    .setTitle(`${input.test ? "Test · " : ""}${TYPES[input.type] ?? input.type}`)
    .addFields(
      { name: "User", value: `${input.userTag} (${input.userId})`, inline: true },
      { name: "Von", value: input.moderatorTag, inline: true },
      { name: "Grund", value: input.reason || "—", inline: false },
    )
    .setTimestamp();
  if (input.durationMin) {
    embed.addFields({ name: "Dauer", value: `${input.durationMin} Minuten`, inline: true });
  }
  if (input.caseId) embed.setFooter({ text: `Case ${input.caseId.slice(0, 8)}` });
  return embed;
}

async function postModLog(guildId: string, embed: EmbedBuilder) {
  const config = await prisma.modConfig.findUnique({ where: { guildId } });
  if (!config?.logChannelId) return;
  const token = process.env.DISCORD_TOKEN;
  if (!token) return;
  await fetch(`https://discord.com/api/v10/channels/${config.logChannelId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bot ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ embeds: [embed.toJSON()] }),
  }).catch(() => undefined);
}

export async function sendModTest(member: GuildMember) {
  if (!(await isModuleEnabled(member.guild.id, "moderation"))) {
    throw new Error("Moderation ist deaktiviert.");
  }
  const record = await createCase({
    guildId: member.guild.id,
    userId: member.id,
    moderatorId: member.client.user.id,
    type: "WARN",
    reason: "Testwarnung — keine echte Strafe.",
    test: true,
  });
  const embed = caseEmbed({
    type: "WARN",
    userTag: member.user.tag,
    userId: member.id,
    moderatorTag: "Guildkit Test",
    reason: "Testwarnung — keine echte Strafe.",
    test: true,
    caseId: record.id,
  });
  await postModLog(member.guild.id, embed);
  return record;
}

export async function runModAction(
  interaction: ChatInputCommandInteraction,
  type: "WARN" | "TIMEOUT" | "KICK" | "BAN",
) {
  if (!interaction.inCachedGuild()) return;
  if (!(await isModuleEnabled(interaction.guildId, "moderation"))) {
    await interaction.reply({ content: "Moderation ist auf diesem Server aus.", ephemeral: true });
    return;
  }

  const target = interaction.options.getMember("user");
  const reason = interaction.options.getString("grund") ?? "Kein Grund angegeben";
  const minutes = interaction.options.getInteger("minuten");

  if (!target || !("moderatable" in target)) {
    await interaction.reply({ content: "User nicht gefunden oder kein Mitglied.", ephemeral: true });
    return;
  }
  if (target.id === interaction.user.id) {
    await interaction.reply({ content: "Du kannst das nicht an dir selbst ausführen. Nutze `/test warn`.", ephemeral: true });
    return;
  }
  if (!target.moderatable && type !== "WARN") {
    await interaction.reply({ content: "Ich darf dieses Mitglied nicht moderieren (Rolle zu hoch).", ephemeral: true });
    return;
  }

  if (type === "TIMEOUT") {
    const duration = minutes ?? 60;
    await target.timeout(duration * 60_000, reason);
  } else if (type === "KICK") {
    await target.kick(reason);
  } else if (type === "BAN") {
    await target.ban({ reason });
  }

  const record = await createCase({
    guildId: interaction.guildId,
    userId: target.id,
    moderatorId: interaction.user.id,
    type,
    reason,
    durationMin: type === "TIMEOUT" ? (minutes ?? 60) : null,
  });

  const embed = caseEmbed({
    type,
    userTag: target.user.tag,
    userId: target.id,
    moderatorTag: interaction.user.tag,
    reason,
    durationMin: type === "TIMEOUT" ? (minutes ?? 60) : null,
    caseId: record.id,
  });

  await postModLog(interaction.guildId, embed);
  await interaction.reply({ embeds: [embed], ephemeral: true });
}

export async function listCases(interaction: ChatInputCommandInteraction) {
  if (!interaction.inCachedGuild()) return;
  const user = interaction.options.getUser("user", true);
  const cases = await prisma.modCase.findMany({
    where: { guildId: interaction.guildId, userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  if (cases.length === 0) {
    await interaction.reply({ content: `Keine Cases für ${user.tag}.`, ephemeral: true });
    return;
  }
  const lines = cases.map(
    (c) =>
      `• ${c.test ? "[Test] " : ""}**${TYPES[c.type] ?? c.type}** <t:${Math.floor(c.createdAt.getTime() / 1000)}:R> — ${c.reason || "—"}`,
  );
  await interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setTitle(`Cases · ${user.tag}`)
        .setDescription(lines.join("\n"))
        .setColor(0x5865f2),
    ],
    ephemeral: true,
  });
}
