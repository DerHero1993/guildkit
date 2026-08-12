import { REST, Routes } from "discord.js";
import { ticketCommand } from "./commands/ticket.js";
import { modulesCommand } from "./commands/modules.js";
import { testCommand } from "./commands/test.js";
import { modCommand } from "./commands/mod.js";
import { projectsCommand } from "./commands/projects.js";
import type { GuildkitClient, SlashCommand } from "./client.js";

export const commands: SlashCommand[] = [
  ticketCommand,
  modulesCommand,
  testCommand,
  modCommand,
  projectsCommand,
];

export async function registerCommands(client: GuildkitClient) {
  for (const command of commands) {
    client.commands.set(command.data.name, command);
  }

  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!token || !clientId) {
    throw new Error("DISCORD_TOKEN und DISCORD_CLIENT_ID müssen gesetzt sein.");
  }

  const rest = new REST({ version: "10" }).setToken(token);
  await rest.put(Routes.applicationCommands(clientId), {
    body: commands.map((c) => c.data.toJSON()),
  });
}
