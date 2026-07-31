module.exports = (client) => {
  console.log(`Logged in as ${client.user?.tag}`);
  console.log(`พร้อมใช้งานใน ${client.guilds.cache.size} เซิร์ฟเวอร์`);
};
