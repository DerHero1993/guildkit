import { prisma } from "@guildkit/db";
import { MODULES, isBotOwner } from "@guildkit/shared";

export async function ensureGuild(guild: {
  id: string;
  name: string;
  icon: string | null;
  ownerId: string;
}) {
  const ownerPremium = isBotOwner(guild.ownerId);
  const existing = await prisma.guild.findUnique({ where: { id: guild.id } });

  if (!existing) {
    await prisma.guild.create({
      data: {
        id: guild.id,
        name: guild.name,
        icon: guild.icon,
        ownerId: guild.ownerId,
        plan: ownerPremium ? "PREMIUM" : "FREE",
        modules: {
          create: MODULES.map((m) => ({
            moduleId: m.id,
            enabled: ownerPremium
              ? true
              : ["tickets", "github", "welcome"].includes(m.id),
          })),
        },
      },
    });
    return;
  }

  await prisma.guild.update({
    where: { id: guild.id },
    data: {
      name: guild.name,
      icon: guild.icon,
      ownerId: guild.ownerId,
      ...(ownerPremium ? { plan: "PREMIUM" as const } : {}),
    },
  });

  if (ownerPremium) {
    await Promise.all(
      MODULES.map((m) =>
        prisma.guildModule.upsert({
          where: { guildId_moduleId: { guildId: guild.id, moduleId: m.id } },
          update: {},
          create: { guildId: guild.id, moduleId: m.id, enabled: true },
        }),
      ),
    );
  }
}

export async function isModuleEnabled(guildId: string, moduleId: string) {
  const row = await prisma.guildModule.findUnique({
    where: { guildId_moduleId: { guildId, moduleId } },
  });
  return row?.enabled ?? false;
}
