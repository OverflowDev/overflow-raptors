const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, "..", ".env"),
});

const requiredEnv = ["DISCORD_TOKEN", "CLIENT_ID"];

function validateConfig() {
  const missing = requiredEnv.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment values: ${missing.join(", ")}`);
  }
}

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  validateConfig,
};
