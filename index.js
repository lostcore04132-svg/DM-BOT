require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');

const announce = require('./announce');
const readyHandler = require('./ready');
const interactionCreateHandler = require('./interactionCreate');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // required to fetch the full member list for the DM broadcast
  ],
});

// Register slash commands on the client so interactionCreate.js can find them.
client.commands = new Collection();
client.commands.set(announce.name, announce);

client.once('ready', () => readyHandler(client));
client.on('interactionCreate', (interaction) => interactionCreateHandler(interaction));

client.login(process.env.TOKEN);
