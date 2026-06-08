const fs = require("fs/promises");
const path = require("path");

const dataDir = path.join(__dirname, "..", "data");
const giveawayStorePath = path.join(dataDir, "giveaways.json");
const settingsStorePath = path.join(dataDir, "settings.json");
const walletStorePath = path.join(dataDir, "wallets.json");

async function ensureStore(storePath, defaultValue) {
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(storePath);
  } catch {
    await fs.writeFile(storePath, `${JSON.stringify(defaultValue, null, 2)}\n`, "utf8");
  }
}

async function readGiveaways() {
  await ensureStore(giveawayStorePath, []);
  const raw = await fs.readFile(giveawayStorePath, "utf8");
  return JSON.parse(raw);
}

async function writeGiveaways(giveaways) {
  await ensureStore(giveawayStorePath, []);
  await fs.writeFile(giveawayStorePath, `${JSON.stringify(giveaways, null, 2)}\n`, "utf8");
}

async function updateGiveaways(updater) {
  const giveaways = await readGiveaways();
  const next = await updater(giveaways);
  await writeGiveaways(next);
  return next;
}

async function readWallets() {
  await ensureStore(walletStorePath, {});
  const raw = await fs.readFile(walletStorePath, "utf8");
  return JSON.parse(raw);
}

async function readSettings() {
  await ensureStore(settingsStorePath, {});
  const raw = await fs.readFile(settingsStorePath, "utf8");
  return JSON.parse(raw);
}

async function writeSettings(settings) {
  await ensureStore(settingsStorePath, {});
  await fs.writeFile(settingsStorePath, `${JSON.stringify(settings, null, 2)}\n`, "utf8");
}

async function updateSettings(updater) {
  const settings = await readSettings();
  const next = await updater(settings);
  await writeSettings(next);
  return next;
}

async function writeWallets(wallets) {
  await ensureStore(walletStorePath, {});
  await fs.writeFile(walletStorePath, `${JSON.stringify(wallets, null, 2)}\n`, "utf8");
}

async function updateWallets(updater) {
  const wallets = await readWallets();
  const next = await updater(wallets);
  await writeWallets(next);
  return next;
}

module.exports = {
  readGiveaways,
  readSettings,
  readWallets,
  updateSettings,
  updateWallets,
  writeGiveaways,
  writeSettings,
  writeWallets,
  updateGiveaways,
};
