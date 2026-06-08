# Crypto Raptors Bot

Discord giveaway bot plus Next.js launch website.

Short repo description:

```text
Crypto Raptors is a Discord giveaway bot with EVM wallet capture, role-locked winner exports, seeded winner draws, backup winners, and a neon Next.js launch website.
```

```text
bot/  Discord bot worker, deploy to VPS or Railway
web/  Next.js + Tailwind website, deploy to Vercel
```

## Important: Which Message ID For Export?

Use the **main giveaway message ID**.

That means the original giveaway post that contains:

```text
Raptors Giveaway
[ Enter Giveaway ] [ Set Wallet ] [ Check Wallet ]
```

Do **not** use the winner announcement reply message ID.

Example:

```text
/giveaway export message_id:"MAIN_GIVEAWAY_MESSAGE_ID"
```

How to copy it:

1. In Discord, enable **User Settings > Advanced > Developer Mode**.
2. Go to the giveaway channel.
3. Right-click the original giveaway message.
4. Click **Copy Message ID**.
5. Use that ID in `/giveaway export`.

The bot also shows the giveaway message ID in the giveaway embed footer.

## How Winners Are Picked

The bot does not just call a basic random array pick.

When a giveaway ends:

1. Duplicate entries are removed.
2. The bot creates a secure random draw seed with Node `crypto`.
3. Every entrant is ranked with `HMAC-SHA256(seed, discord_user_id)`.
4. The lowest ranked hashes become the winners.
5. The next ranked users become backup winners.
6. The bot stores:

```text
winners
backup winners
draw seed
draw hash
ranked entrant order
```

The bot stores the draw hash and seed internally, but does not post them publicly in Discord. Public giveaway output stays clean: winners and backup winners.

Reroll also creates a new seeded draw and stores new backup winners.

## What You Need

From Discord Developer Portal:

```text
CLIENT_ID      Application ID
DISCORD_TOKEN  Bot token
```

Vercel needs only:

```env
CLIENT_ID=your_discord_application_id
PUBLIC_BASE_URL=https://your-vercel-url.vercel.app
SUPPORT_EMAIL=your_email@example.com
DATABASE_URL=postgresql://...
```

The VPS/Railway bot host needs:

```env
DISCORD_TOKEN=your_bot_token
CLIENT_ID=your_discord_application_id
GUILD_ID=
DATABASE_URL=postgresql://...
```

Leave `GUILD_ID` blank for public/global commands.

Never put `DISCORD_TOKEN` in Vercel.

## PostgreSQL Setup

The bot now uses PostgreSQL instead of JSON files.

Use one PostgreSQL database for:

```text
bot/  required for giveaways, wallets, settings, audit logs
web/  optional but recommended for bot online/offline status
```

The bot creates these tables automatically on startup:

```text
giveaways
wallets
settings
audit_logs
bot_status
```

### Railway PostgreSQL

1. Open Railway.
2. Create a project.
3. Add **PostgreSQL**.
4. Open the PostgreSQL service.
5. Copy `DATABASE_URL`.
6. Add `DATABASE_URL` to the bot service.
7. Add the same `DATABASE_URL` to Vercel if you want the website status badge to show bot online/offline.

### VPS PostgreSQL

Install PostgreSQL:

```bash
apt-get update
apt-get install -y postgresql postgresql-contrib
```

Create database and user:

```bash
sudo -u postgres psql
```

Inside `psql`:

```sql
create database crypto_raptors;
create user crypto_raptors_user with encrypted password 'CHANGE_THIS_PASSWORD';
grant all privileges on database crypto_raptors to crypto_raptors_user;
\q
```

Use this connection string:

```env
DATABASE_URL=postgresql://crypto_raptors_user:CHANGE_THIS_PASSWORD@localhost:5432/crypto_raptors
```

## Get Discord Values

1. Go to <https://discord.com/developers/applications>.
2. Create or open your app.
3. Go to **General Information**.
4. Copy **Application ID**. This is `CLIENT_ID`.
5. Go to **Bot**.
6. Click **Reset Token**.
7. Copy the token. This is `DISCORD_TOKEN`.

In **Bot** settings:

```text
Public Bot: ON
Requires OAuth2 Code Grant: OFF
```

## Local Test

From the project root:

```powershell
cd C:\Users\adeye\Documents\Bots\cBot\raptors-bot
npm.cmd install
```

Create bot env:

```powershell
Copy-Item bot\.env.example bot\.env
```

Fill `bot\.env`:

```env
DISCORD_TOKEN=your_bot_token
CLIENT_ID=your_discord_application_id
GUILD_ID=your_test_server_id
DATABASE_URL=postgresql://...
```

Create web env:

```powershell
Copy-Item web\.env.example web\.env
```

Fill `web\.env`:

```env
CLIENT_ID=your_discord_application_id
PUBLIC_BASE_URL=http://localhost:3000
SUPPORT_EMAIL=your_email@example.com
DATABASE_URL=postgresql://...
```

Install web dependencies:

```powershell
cd web
npm.cmd install
cd ..
```

Run web:

```powershell
npm.cmd run web
```

Open:

```text
http://localhost:3000
```

Use the site to invite the bot to your test server.

Then deploy test commands:

```powershell
npm.cmd run bot:deploy
```

Start bot:

```powershell
npm.cmd run bot:start
```

## Deploy Web To Vercel

Deploy the `web/` app to Vercel.

You can upload the whole GitHub repo to Vercel, but set the Vercel project root to:

```text
web
```

Vercel should not deploy the bot folder.

Steps:

1. Push the project to GitHub.
2. Open Vercel.
3. Click **Add New Project**.
4. Import the GitHub repo.
5. Set **Root Directory** to:

```text
web
```

6. Set Vercel settings:

```text
Framework Preset: Next.js
Build Command: npm run build
Install Command: npm install
Output Directory: leave default
```

7. Add env vars:

```env
CLIENT_ID=your_discord_application_id
PUBLIC_BASE_URL=https://placeholder.com
SUPPORT_EMAIL=your_email@example.com
DATABASE_URL=postgresql://...
```

8. Deploy.
9. Vercel gives you a URL like:

```text
https://crypto-raptors.vercel.app
```

10. Go back to Vercel env vars and update:

```env
PUBLIC_BASE_URL=https://crypto-raptors.vercel.app
```

11. Redeploy.

The website uses `CLIENT_ID` to generate the **Add to Discord** button. Server owners click it and Discord lets them choose which server to install the bot into.

## Deploy Bot To VPS

You have two valid upload options.

Option A, easiest:

```text
Upload/clone the whole repo to the VPS, then cd into bot/
```

Option B, cleaner:

```text
Upload only the bot/ folder to the VPS
```

Do **not** run the bot from the root folder on the VPS. Run it from:

```text
raptors-bot/bot
```

You do not strictly need PM2, but you should use it on a VPS. Without PM2, the bot stops when your SSH terminal closes or when the server reboots. PM2 keeps the bot running and restarts it after crashes.

### VPS Steps

SSH into your VPS:

```bash
ssh root@YOUR_SERVER_IP
```

Install Node.js and Git:

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
apt-get install -y nodejs git
```

Install PM2:

```bash
npm install -g pm2
```

Clone your repo:

```bash
git clone YOUR_GITHUB_REPO_URL
cd YOUR_REPO_FOLDER/bot
```

Install bot dependencies:

```bash
npm install
```

Create `.env`:

```bash
nano .env
```

Add:

```env
DISCORD_TOKEN=your_bot_token
CLIENT_ID=your_discord_application_id
GUILD_ID=
DATABASE_URL=postgresql://...
```

Start the bot:

```bash
npm start
```

If it logs in successfully, stop it with:

```bash
Ctrl+C
```

Start it permanently with PM2:

```bash
pm2 start src/index.js --name crypto-raptors-bot
pm2 save
pm2 startup
```

PM2 will print one extra command. Copy and run that command so the bot restarts after VPS reboot.

Useful PM2 commands:

```bash
pm2 status
pm2 logs crypto-raptors-bot
pm2 restart crypto-raptors-bot
pm2 stop crypto-raptors-bot
```

## Deploy Global Commands

For public launch, make sure `GUILD_ID` is blank in `bot/.env`:

```env
GUILD_ID=
```

Then run from your local project root:

```powershell
npm.cmd run bot:deploy
```

Or run from the VPS inside `bot/`:

```bash
npm run deploy
```

Global commands can take time to appear in Discord.

## Server Owner Flow

1. Server owner visits your Vercel website.
2. They click **Add to Discord**.
3. Discord shows the servers they can manage.
4. They choose a server and approve.
5. In Discord, they run:

```text
/settings export-role role:@GiveawayManager
```

6. They start a giveaway:

```text
/giveaway start prize:"Discord Nitro" duration:"1h" winners:1
```

Optional giveaway requirements:

```text
/giveaway start prize:"NFT" duration:"1h" winners:1 required_role:@Holder min_account_age_days:30 winner_must_have_wallet:true
```

What these options do:

```text
required_role             only members with this role can enter
min_account_age_days      blocks very new Discord accounts
winner_must_have_wallet   winners without saved wallets are skipped for backup winners
```

7. Users click:

```text
Enter Giveaway
Set Wallet
Check Wallet
```

8. Manager exports winners using the **main giveaway message ID**:

```text
/giveaway export message_id:"MAIN_GIVEAWAY_MESSAGE_ID"
```

Manager can export winners missing wallets:

```text
/wallet export-missing message_id:"MAIN_GIVEAWAY_MESSAGE_ID"
```

## Audit Logs

Admin actions are written to PostgreSQL in `audit_logs`.

Logged actions include:

```text
giveaway.start
giveaway.end
giveaway.reroll
giveaway.export
wallet.export_missing
settings.export_role
```

Each log stores the server ID, action, actor ID, giveaway message ID where relevant, timestamp, and metadata.

## Important Production Note

The bot stores launch data in PostgreSQL:

```text
giveaways
wallets
settings
audit_logs
bot_status
```

Do not use local JSON files for public launch wallet data.

Full details are also in [DEPLOYMENT.md](./DEPLOYMENT.md).
