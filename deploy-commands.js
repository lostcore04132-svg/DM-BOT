require('dotenv').config();
const { REST, Routes } = require('discord.js');
const announce = require('./announce');

const commands = [announce.data.toJSON()];

const rest = new REST().setToken(process.env.TOKEN);

(async () => {
  try {
    console.log(`กำลังลงทะเบียน ${commands.length} slash command...`);

    // Guild-scoped registration = instant. Switch to Routes.applicationCommands
    // (no guildId) for global commands, which take up to ~1 hour to propagate.
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );

    console.log('ลงทะเบียน slash command สำเร็จ ✅');
  } catch (err) {
    console.error('ลงทะเบียนคำสั่งล้มเหลว:', err);
  }
})();
