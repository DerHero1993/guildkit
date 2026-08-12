import {
  EmbedBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
  ChannelType,
} from "discord.js";
import { prisma } from "@guildkit/db";
import { hasPremium, limitsFor } from "@guildkit/shared";
import type { SlashCommand } from "../client.js";
import { publishPanel } from "../modules/tickets.js";

export const ticketCommand: SlashCommand = {
  data: new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Ticket-System verwalten")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) =>
      s
        .setName("panel")
        .setDescription("Ein Ticket-Panel in diesem Channel posten")
        .addStringOption((o) =>
          o.setName("titel").setDescription("Überschrift").setRequired(true),
        )
        .addStringOption((o) =>
          o.setName("text").setDescription("Beschreibung unter der Überschrift").setRequired(true),
        )
        .addChannelOption((o) =>
          o
            .setName("kategorie")
            .setDescription("Kategorie, in der Tickets erstellt werden")
            .addChannelTypes(ChannelType.GuildCategory),
        )
        .addRoleOption((o) =>
          o.setName("support").setDescription("Rolle, die Tickets sieht"),
        )
        .addStringOption((o) =>
          o.setName("button").setDescription("Button-Text").setMaxLength(80),
        ),
    )
    .addSubcommand((s) =>
      s.setName("list").setDescription("Alle Ticket-Panels dieses Servers"),
    ),

  async execute(interaction) {
    if (!interaction.inCachedGuild()) return;

    const sub = interaction.options.getSubcommand();
    if (sub === "list") {
      const panels = await prisma.ticketPanel.findMany({
        where: { guildId: interaction.guildId },
      });
      if (panels.length === 0) {
        await interaction.reply({
          content: "Noch keine Panels. Nutze `/ticket panel` oder das Dashboard.",
          ephemeral: true,
        });
        return;
      }
      await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle("Ticket-Panels")
            .setDescription(
              panels
                .map((p) => `• **${p.title}** in <#${p.channelId}> (\`${p.id.slice(0, 8)}\`)`)
                .join("\n"),
            ),
        ],
        ephemeral: true,
      });
      return;
    }

    const guildRow = await prisma.guild.findUnique({ where: { id: interaction.guildId } });
    const premium = hasPremium(guildRow, interaction.user.id);
    const limits = limitsFor(premium);
    const count = await prisma.ticketPanel.count({ where: { guildId: interaction.guildId } });
    if (count >= limits.ticketPanels) {
      await interaction.reply({
        content: `Limit erreicht (${limits.ticketPanels} Panels auf ${premium ? "PREMIUM" : "FREE"}).`,
        ephemeral: true,
      });
      return;
    }

    const title = interaction.options.getString("titel", true);
    const description = interaction.options.getString("text", true);
    const category = interaction.options.getChannel("kategorie");
    const support = interaction.options.getRole("support");
    const buttonLabel = interaction.options.getString("button") ?? "Ticket erstellen";

    const panel = await prisma.ticketPanel.create({
      data: {
        guildId: interaction.guildId,
        channelId: interaction.channelId,
        categoryId: category?.id,
        title,
        description,
        buttonLabel,
        supportRoleIds: support ? [support.id] : [],
        openMessage: "{user} danke fürs Öffnen. Ein Teammitglied ist gleich da.",
      },
    });

    await publishPanel(interaction.guild, panel);
    await interaction.reply({
      content: "Panel gepostet. Feintuning (Transcript, Limits, Farbe) geht im Dashboard.",
      ephemeral: true,
    });
  },
};
