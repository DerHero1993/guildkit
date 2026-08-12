export function renderTemplate(
  template: string,
  vars: Record<string, string>,
) {
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, value);
  }
  return out;
}

export function memberVars(member: {
  id?: string;
  username?: string;
  guildName: string;
  memberCount?: number;
}) {
  return {
    user: member.id ? `<@${member.id}>` : "jemand",
    username: member.username ?? "User",
    server: member.guildName,
    memberCount: String(member.memberCount ?? 0),
  };
}
