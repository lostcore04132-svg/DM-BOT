const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

/**
 * Build the announcement embed.
 * @param {string} title
 * @param {string} description
 * @param {string|null} image  - image URL (attachment URL works fine here)
 * @param {string|null} color  - hex color, e.g. '#5865F2'
 */
function buildEmbed(title, description, image, color = '#5865F2') {
  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color)
    .setTimestamp();

  if (image) embed.setImage(image);

  return embed;
}

/**
 * Build a Link-style button that jumps straight to a channel.
 * Discord doesn't have a native "channel" button type, so we use
 * the canonical channel URL: https://discord.com/channels/<guildId>/<channelId>
 * @param {string} guildId
 * @param {string} channelId
 * @param {string} label
 */
function buildChannelButtonRow(guildId, channelId, label = 'ไปที่ช่อง') {
  const url = `https://discord.com/channels/${guildId}/${channelId}`;
  const button = new ButtonBuilder()
    .setLabel(label)
    .setStyle(ButtonStyle.Link)
    .setURL(url);

  return new ActionRowBuilder().addComponents(button);
}

module.exports = { buildEmbed, buildChannelButtonRow };
