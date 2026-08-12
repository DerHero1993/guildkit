import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  EmbedBuilder,
  PermissionFlagsBits,
  type ButtonInteraction,
  type Guild,
  type TextChannel,
} from "discord.js";
import { prisma, stringArray, type TicketPanel } from "@guildkit/db";
import { hasPremium, limitsFor } from "@guildkit/shared";
import { isModuleEnabled } from "../lib/guilds.js";

function panelColor(hex: string) {
  const cleaned = hex.replace("#", "");
  const n = Number.parseInt(cleaned, 16);
  return Number.isFinite(n) ? n : 0x5865f2;
}

export function ticketControlRow() {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("ticket:claim")
      .setLabel("Claim")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("ticket:close")
      .setLabel("Schließen")
      .setStyle(ButtonStyle.Danger),
  );
}

export async function publishPanel(guild: Guild, panel: TicketPanel) {
  const channel = await guild.channels.fetch(panel.channelId);
  if (!channel?.isTextBased() || channel.isDMBased()) {
    throw new Error("Panel-Channel nicht gefunden oder kein Textkanal.");
  }

  const embed = new EmbedBuilder()
    .setTitle(panel.title)
    .setDescription(panel.description)
    .setColor(panelColor(panel.color));

  const button = new ButtonBuilder()
    .setCustomId(`ticket:open:${panel.id}`)
    .setLabel(panel.buttonLabel)
    .setStyle(ButtonStyle.Primary);

  if (panel.buttonEmoji) {
    button.setEmoji(panel.buttonEmoji);
  }

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(button);

  if (panel.messageId) {
    try {
      const existing = await channel.messages.fetch(panel.messageId);
      await existing.edit({ embeds: [embed], components: [row] });
      return existing;
    } catch {
      // message was deleted — post a new one
    }
  }

  const message = await channel.send({ embeds: [embed], components: [row] });
  await prisma.ticketPanel.update({
    where: { id: panel.id },
    data: { messageId: message.id },
  });
  return message;
}

export async function handleTicketButton(interaction: ButtonInteraction) {
  if (!interaction.inCachedGuild()) return;

  const enabled = await isModuleEnabled(interaction.guildId, "tickets");
  if (!enabled) {
    await interaction.reply({
      content: "Tickets sind auf diesem Server deaktiviert.",
      ephemeral: true,
    });
    return;
  }

  const [action, panelId] = interaction.customId.split(":").slice(1);

  if (action === "open" && panelId) {
    await openTicket(interaction, panelId);
    return;
  }
  if (action === "claim") {
    await claimTicket(interaction);
    return;
  }
  if (action === "close") {
    await closeTicket(interaction);
  }
}

async function openTicket(interaction: ButtonInteraction, panelId: string) {
  if (!interaction.inCachedGuild()) return;

  const panel = await prisma.ticketPanel.findUnique({ where: { id: panelId } });
  if (!panel || panel.guildId !== interaction.guildId) {
    await interaction.reply({ content: "Dieses Ticket-Panel existiert nicht mehr.", ephemeral: true });
    return;
  }

  const guildRow = await prisma.guild.findUnique({ where: { id: interaction.guildId } });
  const limits = limitsFor(hasPremium(guildRow, interaction.user.id));
  const panelCount = await prisma.ticketPanel.count({ where: { guildId: interaction.guildId } });
  if (panelCount > limits.ticketPanels) {
    // already created panels beyond limit still work; limit is enforced on create
  }

  const openCount = await prisma.ticket.count({
    where: {
      guildId: interaction.guildId,
      userId: interaction.user.id,
      status: { in: ["OPEN", "CLAIMED"] },
    },
  });

  if (openCount >= panel.maxOpenPerUser) {
    await interaction.reply({
      content: `Du hast bereits ${openCount} offene Tickets (Maximum: ${panel.maxOpenPerUser}).`,
      ephemeral: true,
    });
    return;
  }

  await interaction.deferReply({ ephemeral: true });

  const safeName = interaction.user.username
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 16) || "user";
  const channelName = panel.ticketNameFormat
    .replaceAll("{user}", safeName)
    .replaceAll("{id}", interaction.user.id.slice(-4))
    .slice(0, 90);

  const supportOverwrites = stringArray(panel.supportRoleIds).map((roleId) => ({
    id: roleId,
    allow: [
      PermissionFlagsBits.ViewChannel,
      PermissionFlagsBits.SendMessages,
      PermissionFlagsBits.ReadMessageHistory,
      PermissionFlagsBits.AttachFiles,
    ],
  }));

  const channel = await interaction.guild.channels.create({
    name: channelName,
    type: ChannelType.GuildText,
    parent: panel.categoryId || undefined,
    permissionOverwrites: [
      {
        id: interaction.guild.roles.everyone.id,
        deny: [PermissionFlagsBits.ViewChannel],
      },
      {
        id: interaction.user.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.AttachFiles,
        ],
      },
      {
        id: interaction.client.user.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ManageChannels,
          PermissionFlagsBits.ReadMessageHistory,
        ],
      },
      ...supportOverwrites,
    ],
  });

  const ticket = await prisma.ticket.create({
    data: {
      guildId: interaction.guildId,
      panelId: panel.id,
      channelId: channel.id,
      userId: interaction.user.id,
    },
  });

  const openText = panel.openMessage
    .replaceAll("{user}", `<@${interaction.user.id}>`)
    .replaceAll("{server}", interaction.guild.name);

  await channel.send({
    content: openText,
    components: [ticketControlRow()],
  });

  await interaction.editReply({
    content: `Ticket erstellt: ${channel} (\`${ticket.id.slice(0, 8)}\`)`,
  });
}

async function staffCanManage(interaction: ButtonInteraction, panel: TicketPanel) {
  if (!interaction.inCachedGuild() || !interaction.member) return false;
  if (interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) return true;
  return stringArray(panel.supportRoleIds).some((id) => interaction.member.roles.cache.has(id));
}

async function claimTicket(interaction: ButtonInteraction) {
  if (!interaction.inCachedGuild() || !interaction.channel) return;

  const ticket = await prisma.ticket.findUnique({
    where: { channelId: interaction.channelId },
    include: { panel: true },
  });
  if (!ticket || ticket.status === "CLOSED") {
    await interaction.reply({ content: "Das ist kein offenes Ticket.", ephemeral: true });
    return;
  }
  if (!(await staffCanManage(interaction, ticket.panel))) {
    await interaction.reply({ content: "Nur Support darf Tickets claimen.", ephemeral: true });
    return;
  }

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: { claimedBy: interaction.user.id, status: "CLAIMED" },
  });

  await interaction.reply({
    content: `${interaction.user} kümmert sich um dieses Ticket.`,
  });
}

async function closeTicket(interaction: ButtonInteraction) {
  if (!interaction.inCachedGuild() || !interaction.channel) return;

  const ticket = await prisma.ticket.findUnique({
    where: { channelId: interaction.channelId },
    include: { panel: true },
  });
  if (!ticket || ticket.status === "CLOSED") {
    await interaction.reply({ content: "Das ist kein offenes Ticket.", ephemeral: true });
    return;
  }

  const isOwner = ticket.userId === interaction.user.id;
  if (!isOwner && !(await staffCanManage(interaction, ticket.panel))) {
    await interaction.reply({ content: "Du darfst dieses Ticket nicht schließen.", ephemeral: true });
    return;
  }

  await interaction.deferReply();

  const transcript = await buildTranscript(interaction.channel as TextChannel);

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: { status: "CLOSED", closedAt: new Date() },
  });

  if (ticket.panel.transcriptChannelId) {
    const log = await interaction.guild.channels.fetch(ticket.panel.transcriptChannelId).catch(() => null);
    if (log?.isTextBased() && !log.isDMBased()) {
      await log.send({
        content: `Transcript für Ticket von <@${ticket.userId}> (geschlossen von ${interaction.user}).`,
        files: [{ attachment: Buffer.from(transcript, "utf8"), name: `ticket-${ticket.id}.txt` }],
      });
    }
  }

  await interaction.editReply({ content: "Ticket wird in 5 Sekunden geschlossen." });
  setTimeout(() => {
    void interaction.channel?.delete("Ticket geschlossen").catch(() => undefined);
  }, 5000);
}

async function buildTranscript(channel: TextChannel) {
  const messages = await channel.messages.fetch({ limit: 100 });
  const lines = [...messages.values()]
    .sort((a, b) => a.createdTimestamp - b.createdTimestamp)
    .map((m) => {
      const time = m.createdAt.toISOString();
      return `[${time}] ${m.author.tag}: ${m.cleanContent || "(embed/anhang)"}`;
    });
  return lines.join("\n") || "(keine Nachrichten)";
}
