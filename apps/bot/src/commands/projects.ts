import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { prisma } from "@guildkit/db";
import type { SlashCommand } from "../client.js";

export const projectsCommand: SlashCommand = {
  data: new SlashCommandBuilder()
    .setName("projekte")
    .setDescription("GitHub-Projektliste in diesen Channel posten")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    if (!interaction.inCachedGuild()) return;
    const [showcase, projects] = await Promise.all([
      prisma.gitHubShowcase.findUnique({ where: { guildId: interaction.guildId } }),
      prisma.gitHubProject.findMany({
        where: { guildId: interaction.guildId },
        orderBy: { createdAt: "asc" },
      }),
    ]);
    if (projects.length === 0) {
      await interaction.reply({
        content: "Noch keine Projekte. Im Dashboard unter GitHub Links eintragen.",
        ephemeral: true,
      });
      return;
    }

    const title = showcase?.title || "Projekte";
    const description = showcase?.description || "Unsere Repos — klick auf einen Button oder Link.";
    const fields = projects.slice(0, 25).map((project) => ({
      name: project.name.slice(0, 256),
      value: `${project.description ? `${project.description.slice(0, 180)}\n` : ""}[Repository](${project.url})`,
      inline: true,
    }));
    const components = [];
    for (let i = 0; i < Math.min(projects.length, 25); i += 5) {
      components.push({
        type: 1 as const,
        components: projects.slice(i, i + 5).map((project) => ({
          type: 2 as const,
          style: 5 as const,
          label: project.name.slice(0, 80),
          url: project.url,
        })),
      });
    }

    await interaction.reply({
      embeds: [
        {
          title,
          description,
          color: 0x238636,
          fields,
        },
      ],
      components,
    });
  },
};
