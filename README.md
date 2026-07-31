# Discord Announcement Bot

Slash command bot that lets **admins only** broadcast an announcement (title, message, optional image, and a link button to a chosen channel) via **DM to every member** of the server.

## Setup

1. `cp _env.example .env` and fill in:
   - `TOKEN` — your bot token
   - `CLIENT_ID` — your application's client ID
   - `GUILD_ID` — the server ID to register the command in (dev/guild-scoped registration is instant)

2. In the [Discord Developer Portal](https://discord.com/developers/applications) → your app → **Bot**, enable the **Server Members Intent** (required to fetch and DM all members). This must match the `GatewayIntentBits.GuildMembers` intent used in `index.js`.

3. Install dependencies and register the slash command:
   ```
   npm install
   node deploy-commands.js
   ```

4. Start the bot:
   ```
   npm start
   ```

## Usage

In your server, run:

```
/announce title:<หัวข้อ> message:<เนื้อหา> channel:<#ช่องปลายทาง> image:<แนบไฟล์ (ไม่บังคับ)> button_label:<ข้อความปุ่ม (ไม่บังคับ)>
```

- Only members with **Administrator** permission can see/run this command (enforced both by Discord's command permissions and a runtime check).
- The bot builds an embed with the title/message/image and a **Link button** that jumps straight to the channel you chose.
- It DMs every non-bot member of the server in small batches (to stay under Discord's rate limits) and reports how many succeeded/failed (members with DMs disabled will show as failed — this is expected and unavoidable).

## Files

| File | Purpose |
|---|---|
| `index.js` | Bot entrypoint: client setup, intents, command registration on the client, event wiring |
| `deploy-commands.js` | Registers the `/announce` slash command with Discord |
| `announce.js` | The `/announce` command: options, permission check, embed + button build, batched DM broadcast |
| `embed.js` | Helpers to build the announcement embed and the channel-link button |
| `permissions.js` | Admin-only permission check |
| `interactionCreate.js` | Routes slash command interactions to the right handler |
| `ready.js` | Logs when the bot is online |
| `config.js` | Loads `.env` |
