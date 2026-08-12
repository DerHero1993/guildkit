import { Events } from "discord.js";
import { prisma } from "@guildkit/db";
import { GuildkitClient } from "./client.js";
import { registerCommands } from "./commands.js";
import { ensureGuild } from "./lib/guilds.js";
import { handleTicketButton } from "./modules/tickets.js";
import { handleMemberJoin, handleMemberLeave } from "./modules/welcome.js";
import {
  logBan,
  logMemberJoin,
  logMemberLeave,
  logMessageDelete,
  logMessageEdit,
  logVoice,
} from "./modules/logging.js";

const client = new GuildkitClient();

client.once(Events.ClientReady, async (ready) => {
  await registerCommands(client);
  for (const guild of ready.guilds.cache.values()) {
    await ensureGuild({
      id: guild.id,
      name: guild.name,
      icon: guild.icon,
      ownerId: guild.ownerId,
    });
  }
  console.log(`Guildkit online as ${ready.user.tag} · ${ready.guilds.cache.size} server(s)`);
});

client.on(Events.GuildCreate, async (guild) => {
  await ensureGuild({
    id: guild.id,
    name: guild.name,
    icon: guild.icon,
    ownerId: guild.ownerId,
  });
});

client.on(Events.GuildDelete, async (guild) => {
  await prisma.guild.delete({ where: { id: guild.id } }).catch(() => undefined);
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      await command.execute(interaction);
      return;
    }
    if (interaction.isButton() && interaction.customId.startsWith("ticket:")) {
      await handleTicketButton(interaction);
    }
  } catch (error) {
    console.error(error);
    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "Da ist etwas schiefgelaufen.",
        ephemeral: true,
      }).catch(() => undefined);
    }
  }
});

client.on(Events.GuildMemberAdd, (member) => {
  void handleMemberJoin(member);
  void logMemberJoin(member);
});

client.on(Events.GuildMemberRemove, (member) => {
  void handleMemberLeave(member);
  void logMemberLeave(member);
});

client.on(Events.MessageDelete, (message) => {
  void logMessageDelete(message);
});

client.on(Events.MessageUpdate, (oldMessage, newMessage) => {
  void logMessageEdit(oldMessage, newMessage);
});

client.on(Events.GuildBanAdd, (ban) => {
  void logBan(ban);
});

client.on(Events.VoiceStateUpdate, (oldState, newState) => {
  void logVoice(oldState, newState);
});

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error("DISCORD_TOKEN fehlt. Kopiere .env.example nach .env.");
  process.exit(1);
}

void client.login(token);
