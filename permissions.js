const { PermissionsBitField } = require('discord.js');

/**
 * Returns true only if the member has Administrator permission.
 * Used to lock the announce command down to admins only.
 */
module.exports = function isAdmin(member) {
  if (!member) return false;
  return member.permissions.has(PermissionsBitField.Flags.Administrator);
};
