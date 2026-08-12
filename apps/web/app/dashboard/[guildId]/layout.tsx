import { notFound, redirect } from "next/navigation";
import { prisma } from "@guildkit/db";
import { DashboardNav } from "@/components/DashboardNav";
import { requireGuildAdmin } from "@/lib/access";

export const dynamic = "force-dynamic";

export default async function GuildLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  try {
    await requireGuildAdmin(guildId);
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "UNAUTHENTICATED") redirect("/");
    redirect("/dashboard");
  }

  const guild = await prisma.guild.findUnique({ where: { id: guildId } });
  if (!guild) notFound();

  return (
    <div className="flex min-h-screen">
      <DashboardNav guildId={guildId} guildName={guild.name} />
      <div className="flex-1 px-8 py-8">{children}</div>
    </div>
  );
}
