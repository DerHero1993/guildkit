import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import type { SlashCommand } from "../client.js";
import { listCases, runModAction } from "../modules/moderation.js";

export const modCommand: SlashCommand = {
  data: new SlashCommandBuilder()
    .setName("mod")
    .setDescription("Moderation")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addSubcommand((s) =>
      s
        .setName("warn")
        .setDescription("Verwarnen")
        .addUserOption((o) => o.setName("user").setDescription("Mitglied").setRequired(true))
        .addStringOption((o) => o.setName("grund").setDescription("Grund")),
    )
    .addSubcommand((s) =>
      s
        .setName("timeout")
        .setDescription("Timeout")
        .addUserOption((o) => o.setName("user").setDescription("Mitglied").setRequired(true))
        .addIntegerOption((o) =>
          o.setName("minuten").setDescription("Dauer in Minuten").setMinValue(1).setMaxValue(40320),
        )
        .addStringOption((o) => o.setName("grund").setDescription("Grund")),
    )
    .addSubcommand((s) =>
      s
        .setName("kick")
        .setDescription("Kicken")
        .addUserOption((o) => o.setName("user").setDescription("Mitglied").setRequired(true))
        .addStringOption((o) => o.setName("grund").setDescription("Grund")),
    )
    .addSubcommand((s) =>
      s
        .setName("ban")
        .setDescription("Bannen")
        .addUserOption((o) => o.setName("user").setDescription("Mitglied").setRequired(true))
        .addStringOption((o) => o.setName("grund").setDescription("Grund")),
    )
    .addSubcommand((s) =>
      s
        .setName("cases")
        .setDescription("Cases eines Users anzeigen")
        .addUserOption((o) => o.setName("user").setDescription("Mitglied").setRequired(true)),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === "cases") {
      await listCases(interaction);
      return;
    }
    if (sub === "warn" || sub === "timeout" || sub === "kick" || sub === "ban") {
      await runModAction(interaction, sub.toUpperCase() as "WARN" | "TIMEOUT" | "KICK" | "BAN");
    }
  },
};
