const permissions = "115712";
const scopes = "bot+applications.commands";

export function getInviteUrl() {
  const clientId = process.env.CLIENT_ID;

  if (!clientId) {
    return "";
  }

  return `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=${permissions}&integration_type=0&scope=${scopes}`;
}

export function getPublicConfig() {
  return {
    clientId: process.env.CLIENT_ID || "",
    inviteUrl: getInviteUrl(),
    publicBaseUrl: process.env.PUBLIC_BASE_URL || "",
    supportEmail: process.env.SUPPORT_EMAIL || "",
  };
}
