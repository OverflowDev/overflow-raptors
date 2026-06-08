# Raptors Bot Full Launch Guide

Recommended production setup:

```text
Vercel: Next.js website, invite page, docs, privacy policy
Railway: always-on Discord bot worker
Railway PostgreSQL later: production database
Discord Developer Portal: bot token, client ID, install link
```

The code is separated like this:

```text
raptors-bot/
  bot/      Discord bot worker for Railway
  web/      Next.js + Tailwind website for Vercel
```

## 1. Discord Account

You can use your normal Discord account. You do not need a new account.

Your account owns the Developer Portal application. The bot itself is a separate bot user inside that application.

## 2. Create The Discord Application

1. Go to <https://discord.com/developers/applications>.
2. Click **New Application**.
3. Name it, for example `Raptors Bot`.
4. Open the new application.

## 3. Get `CLIENT_ID`

1. In the application, open **General Information**.
2. Copy **Application ID**.
3. Use that value as `CLIENT_ID`.

Example:

```env
CLIENT_ID=123456789012345678
```

Discord sometimes calls this the Application ID or Client ID. For this project, they are the same value.

## 4. Get `DISCORD_TOKEN`

1. In the application, open **Bot**.
2. Click **Add Bot** if no bot exists.
3. Click **Reset Token**.
4. Copy the token.
5. Use that value as `DISCORD_TOKEN`.

Example:

```env
DISCORD_TOKEN=your_real_bot_token_here
```

Keep this private. Never put it in the website, GitHub, Discord chat, or screenshots. If it leaks, reset it immediately.

## 5. Configure Bot Settings

In **Bot** settings:

1. Enable **Public Bot**.
2. Disable **Requires OAuth2 Code Grant**.
3. Leave privileged gateway intents off. This bot does not need them right now.

## 6. Create The Invite Link

The website creates the invite link automatically from `CLIENT_ID`.

The final invite URL looks like this:

```text
https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=115712&integration_type=0&scope=bot+applications.commands
```

When a server owner clicks it, Discord opens a native screen where they choose which server to add the bot to.

Required scopes:

```text
bot
applications.commands
```

Required bot permissions:

```text
View Channels
Send Messages
Embed Links
Attach Files
Read Message History
```

Permission integer:

```text
115712
```

## 7. Test Locally

From:

```text
C:\Users\adeye\Documents\Bots\cBot\raptors-bot
```

Install dependencies:

```powershell
npm.cmd install
```

Create bot env:

```powershell
Copy-Item bot\.env.example bot\.env
```

Fill `bot\.env`:

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_client_id_here
GUILD_ID=your_test_server_id_here
```

To get your test server ID:

1. Discord **User Settings > Advanced**.
2. Enable **Developer Mode**.
3. Right-click your server icon.
4. Click **Copy Server ID**.

Deploy slash commands to your test server:

```powershell
npm.cmd run bot:deploy
```

Start the bot:

```powershell
npm.cmd run bot:start
```

Create web env:

```powershell
Copy-Item web\.env.example web\.env
```

Fill `web\.env`:

```env
CLIENT_ID=your_application_client_id_here
PUBLIC_BASE_URL=http://localhost:3000
SUPPORT_EMAIL=support@example.com
WEB_PORT=3000
```

Start the website:

```powershell
npm.cmd run web
```

Open:

```text
http://localhost:3000
```

## 8. Deploy Website To Vercel

Use Vercel for the `web/` folder only.

### Option A: GitHub + Vercel

1. Push this project to GitHub.
2. Go to <https://vercel.com>.
3. Click **Add New Project**.
4. Import your GitHub repo.
5. Set **Root Directory** to:

```text
web
```

6. Framework preset:

```text
Next.js
```

7. Add Environment Variables:

```env
CLIENT_ID=your_application_client_id_here
PUBLIC_BASE_URL=https://your-vercel-domain.vercel.app
SUPPORT_EMAIL=support@your-domain.com
```

8. Deploy.

After deploy, visit your Vercel URL. The **Add to Discord** button should open Discord's server selector.

### Custom Domain

In Vercel:

1. Open the project.
2. Go to **Settings > Domains**.
3. Add your domain.
4. Follow Vercel's DNS instructions.
5. Update `PUBLIC_BASE_URL` to your real domain.

## 9. Deploy Bot To Railway

Use Railway for the `bot/` folder only.

1. Go to <https://railway.app>.
2. Create a new project.
3. Choose **Deploy from GitHub repo**.
4. Select your repo.
5. Set the service **Root Directory** to:

```text
bot
```

6. Add Environment Variables:

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_client_id_here
GUILD_ID=
```

Leave `GUILD_ID` blank for public/global commands.

7. Set start command:

```bash
npm start
```

8. Deploy.

Railway will run the Discord bot as an always-on worker.

## 10. Deploy Global Discord Commands

After the Railway env vars are set, deploy global commands once.

You can do this locally:

```powershell
cd C:\Users\adeye\Documents\Bots\cBot\raptors-bot
npm.cmd run bot:deploy
```

Make sure `bot\.env` has:

```env
GUILD_ID=
```

You can also run this from Railway if you use Railway's command runner:

```bash
npm run deploy
```

Global commands can take time to appear in Discord.

## 11. How Server Owners Use It

1. Server owner visits your Vercel website.
2. They click **Add to Discord**.
3. Discord shows servers they can manage.
4. They choose a server and approve.
5. In their Discord server, they run:

```text
/settings export-role role:@GiveawayManager
```

6. They start a giveaway:

```text
/giveaway start prize:"Discord Nitro" duration:"1h" winners:1
```

7. Users click:

```text
Enter Giveaway
Set Wallet
Check Wallet
```

8. A manager exports winners:

```text
/giveaway export message_id:"123456789012345678"
```

## 12. What You Still Need For A Serious Launch

The current bot stores data in JSON files:

```text
bot/data/giveaways.json
bot/data/settings.json
bot/data/wallets.json
```

This is okay for testing. For public launch, change storage to a database. Railway PostgreSQL is a good choice.

Why:

- JSON files can be lost on redeploy.
- JSON files are weak for many servers.
- Wallet addresses are sensitive enough to deserve more careful storage.

Recommended next step:

```text
Railway PostgreSQL
```

Then add:

```env
DATABASE_URL=postgresql://...
```

and replace the file storage in `bot/src/storage.js`.

## 13. Launch Checklist

- Discord app created.
- Bot token copied into Railway only.
- Client ID added to Railway and Vercel.
- Public Bot enabled.
- Requires OAuth2 Code Grant disabled.
- Vercel website deployed from `web/`.
- Railway bot deployed from `bot/`.
- Global slash commands deployed with blank `GUILD_ID`.
- Privacy page has a real support email.
- Test server can invite the bot.
- Test server can run `/settings export-role`.
- Giveaway starts, users enter, wallets save, export works.
