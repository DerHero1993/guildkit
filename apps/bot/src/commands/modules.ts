import { EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { prisma } from "@guildkit/db";
import { MODULES } from "@guildkit/shared";
import type { SlashCommand } from "../client.js";

export const modulesCommand: SlashCommand = {
  data: new SlashCommandBuilder()
    .setName("modules")
    .setDescription("Welche Guildkit-Module auf diesem Server aktiv sind"),

  async execute(interaction) {
    if (!interaction.inCachedGuild()) return;

    const rows = await prisma.guildModule.findMany({
      where: { guildId: interaction.guildId },
    });
    const enabled = new Set(rows.filter((r) => r.enabled).map((r) => r.moduleId));

    const lines = MODULES.map((m) => {
      const on = enabled.has(m.id) ? "an" : "aus";
      const premium = m.free ? "" : " · Premium";
      return `• **${m.name}**: ${on}${premium}`;
    });

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle("Module")
          .setDescription(`${lines.join("\n")}\n\nUmschalten geht im Dashboard.`)
          .setColor(0x7c5cfc),
      ],
      ephemeral: true,
    });
  },
};
