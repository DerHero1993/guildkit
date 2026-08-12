import {
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import type { SlashCommand } from "../client.js";
import { sendLeaveTest, sendWelcomeTest } from "../modules/welcome.js";
import { sendLogTest } from "../modules/logging.js";
import { sendModTest } from "../modules/moderation.js";
import { prisma } from "@guildkit/db";
import { githubToEmbed } from "../lib/github-embed.js";

export const testCommand: SlashCommand = {
  data: new SlashCommandBuilder()
    .setName("test")
    .setDescription("Funktionen testen, ohne echten Schaden")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) => s.setName("welcome").setDescription("Welcome-Nachricht als Test senden"))
    .addSubcommand((s) => s.setName("leave").setDescription("Leave-Nachricht als Test senden"))
    .addSubcommand((s) => s.setName("github").setDescription("Beispiel-GitHub-Push in den Feed-Channel"))
    .addSubcommand((s) => s.setName("log").setDescription("Beispiel-Log in den Log-Channel"))
    .addSubcommand((s) => s.setName("warn").setDescription("Test-Warnung über dich selbst (keine Strafe)")),

  async execute(interaction) {
    if (!interaction.inCachedGuild() || !interaction.member) return;
    const sub = interaction.options.getSubcommand();
    await interaction.deferReply({ ephemeral: true });

    try {
      if (sub === "welcome") {
        await sendWelcomeTest(interaction.member);
        await interaction.editReply("Test-Welcome wurde in den Welcome-Channel geschickt.");
        return;
      }
      if (sub === "leave") {
        await sendLeaveTest(interaction.member);
        await interaction.editReply("Test-Leave wurde in den Leave-Channel geschickt.");
        return;
      }
      if (sub === "github") {
        const feed = await prisma.gitHubFeed.findFirst({ where: { guildId: interaction.guildId } });
        if (!feed) {
          await interaction.editReply("Kein GitHub-Feed eingerichtet.");
          return;
        }
        const embed = githubToEmbed("push", {
          ref: "refs/heads/main",
          compare: "https://github.com/guildkit/demo",
          repository: { full_name: "guildkit/demo", html_url: "https://github.com/guildkit/demo" },
          sender: { login: "guildkit-test" },
          commits: [
            {
              id: "abc1234deadbeef",
              message: "Test-Commit von Guildkit",
              url: "https://github.com/guildkit/demo/commit/abc1234",
            },
          ],
        });
        const channel = await interaction.guild.channels.fetch(feed.channelId);
        if (!channel?.isTextBased() || channel.isDMBased()) {
          await interaction.editReply("Feed-Channel nicht gefunden.");
          return;
        }
        await channel.send({
          embeds: [
            {
              ...embed,
              footer: { text: `${embed.footer?.text ?? ""} · Test`.trim() },
            },
          ],
        });
        await interaction.editReply(`Test-Push nach ${channel} gesendet.`);
        return;
      }
      if (sub === "log") {
        await sendLogTest(interaction.guildId);
        await interaction.editReply("Test-Log wurde in den Log-Channel geschickt.");
        return;
      }
      if (sub === "warn") {
        await sendModTest(interaction.member);
        await interaction.editReply("Test-Warnung erstellt (keine echte Strafe). Schau in den Mod-Log-Channel.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Test fehlgeschlagen.";
      await interaction.editReply(message);
    }
  },
};
