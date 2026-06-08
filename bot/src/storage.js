const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Use PostgreSQL for bot storage.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes("localhost") ? false : { rejectUnauthorized: false },
});

let schemaReady = false;

async function ensureSchema() {
  if (schemaReady) {
    return;
  }

  await pool.query(`
    create table if not exists giveaways (
      message_id text primary key,
      guild_id text not null,
      channel_id text not null,
      data jsonb not null,
      created_at timestamptz default now(),
      updated_at timestamptz default now()
    );

    create table if not exists wallets (
      user_id text primary key,
      address text not null,
      data jsonb not null,
      updated_at timestamptz default now()
    );

    create table if not exists settings (
      guild_id text primary key,
      data jsonb not null,
      updated_at timestamptz default now()
    );

    create table if not exists audit_logs (
      id bigserial primary key,
      guild_id text,
      action text not null,
      actor_id text,
      message_id text,
      data jsonb not null default '{}'::jsonb,
      created_at timestamptz default now()
    );

    create table if not exists bot_status (
      service text primary key,
      data jsonb not null,
      updated_at timestamptz default now()
    );
  `);

  schemaReady = true;
}

async function readGiveaways() {
  await ensureSchema();
  const result = await pool.query("select data from giveaways order by created_at asc");
  return result.rows.map((row) => row.data);
}

async function writeGiveaways(giveaways) {
  await ensureSchema();
  const client = await pool.connect();

  try {
    await client.query("begin");
    await client.query("delete from giveaways");

    for (const giveaway of giveaways) {
      await client.query(
        `insert into giveaways (message_id, guild_id, channel_id, data, updated_at)
         values ($1, $2, $3, $4, now())
         on conflict (message_id)
         do update set guild_id = excluded.guild_id, channel_id = excluded.channel_id, data = excluded.data, updated_at = now()`,
        [giveaway.messageId, giveaway.guildId, giveaway.channelId, JSON.stringify(giveaway)],
      );
    }

    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

async function updateGiveaways(updater) {
  const giveaways = await readGiveaways();
  const next = await updater(giveaways);
  await writeGiveaways(next);
  return next;
}

async function readWallets() {
  await ensureSchema();
  const result = await pool.query("select user_id, data from wallets");
  return Object.fromEntries(result.rows.map((row) => [row.user_id, row.data]));
}

async function writeWallets(wallets) {
  await ensureSchema();
  const client = await pool.connect();

  try {
    await client.query("begin");
    await client.query("delete from wallets");

    for (const [userId, wallet] of Object.entries(wallets)) {
      await client.query(
        `insert into wallets (user_id, address, data, updated_at)
         values ($1, $2, $3, now())
         on conflict (user_id)
         do update set address = excluded.address, data = excluded.data, updated_at = now()`,
        [userId, wallet.address, JSON.stringify(wallet)],
      );
    }

    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

async function updateWallets(updater) {
  const wallets = await readWallets();
  const next = await updater(wallets);
  await writeWallets(next);
  return next;
}

async function readSettings() {
  await ensureSchema();
  const result = await pool.query("select guild_id, data from settings");
  return Object.fromEntries(result.rows.map((row) => [row.guild_id, row.data]));
}

async function writeSettings(settings) {
  await ensureSchema();
  const client = await pool.connect();

  try {
    await client.query("begin");
    await client.query("delete from settings");

    for (const [guildId, data] of Object.entries(settings)) {
      await client.query(
        `insert into settings (guild_id, data, updated_at)
         values ($1, $2, now())
         on conflict (guild_id)
         do update set data = excluded.data, updated_at = now()`,
        [guildId, JSON.stringify(data)],
      );
    }

    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

async function updateSettings(updater) {
  const settings = await readSettings();
  const next = await updater(settings);
  await writeSettings(next);
  return next;
}

async function appendAuditLog({ guildId, action, actorId, messageId, data = {} }) {
  await ensureSchema();
  await pool.query(
    `insert into audit_logs (guild_id, action, actor_id, message_id, data)
     values ($1, $2, $3, $4, $5)`,
    [guildId, action, actorId, messageId, JSON.stringify(data)],
  );
}

async function updateBotStatus(data) {
  await ensureSchema();
  await pool.query(
    `insert into bot_status (service, data, updated_at)
     values ('discord-worker', $1, now())
     on conflict (service)
     do update set data = excluded.data, updated_at = now()`,
    [JSON.stringify(data)],
  );
}

module.exports = {
  appendAuditLog,
  readGiveaways,
  readSettings,
  readWallets,
  updateBotStatus,
  updateGiveaways,
  updateSettings,
  updateWallets,
  writeGiveaways,
  writeSettings,
  writeWallets,
};
