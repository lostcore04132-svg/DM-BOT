const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
} = require('discord.js');
const isAdmin = require('./permissions');
const { buildEmbed, buildChannelButtonRow } = require('./embed');

// How many DMs to send before pausing, and how long to pause (ms).
// Keeps us well under Discord's rate limits on large servers.
const BATCH_SIZE = 25;
const BATCH_DELAY_MS = 3000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = {
  name: 'announce',

  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('ส่ง DM แจ้งเตือนไปยังสมาชิกทุกคนในเซิร์ฟเวอร์ (แอดมินเท่านั้น)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption((opt) =>
      opt.setName('title').setDescription('หัวข้อประกาศ').setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName('message')
        .setDescription('เนื้อหาประกาศ (รองรับขึ้นบรรทัดใหม่ด้วย \\n)')
        .setRequired(true)
    )
    .addChannelOption((opt) =>
      opt
        .setName('channel')
        .setDescription('ช่องที่ต้องการให้ปุ่มลิงก์พาไป')
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setRequired(true)
    )
    .addAttachmentOption((opt) =>
      opt.setName('image').setDescription('รูปภาพประกอบประกาศ').setRequired(false)
    )
    .addStringOption((opt) =>
      opt
        .setName('button_label')
        .setDescription('ข้อความบนปุ่ม (ค่าเริ่มต้น: "สอบถาม-สั่งซื้อ")')
        .setRequired(false)
    ),

  async execute(interaction) {
    // Double-check permission at runtime, not just via Discord's UI gating.
    if (!isAdmin(interaction.member)) {
      return interaction.reply({
        content: 'คำสั่งนี้ใช้ได้เฉพาะแอดมินเท่านั้น',
        ephemeral: true,
      });
    }

    const title = interaction.options.getString('title', true);
    const rawMessage = interaction.options.getString('message', true);
    const message = rawMessage.replace(/\\n/g, '\n');
    const targetChannel = interaction.options.getChannel('channel', true);
    const attachment = interaction.options.getAttachment('image');
    const buttonLabel =
      interaction.options.getString('button_label') || 'สอบถาม-สั่งซื้อ';

    const embed = buildEmbed(title, message, attachment?.url ?? null);
    const row = buildChannelButtonRow(
      interaction.guildId,
      targetChannel.id,
      buttonLabel
    );

    // Sending DMs to a whole guild can take a while, so acknowledge first.
    await interaction.deferReply({ ephemeral: true });

    let members;
    try {
      members = await interaction.guild.members.fetch();
    } catch (err) {
      console.error('Failed to fetch members:', err);
      return interaction.editReply('ไม่สามารถดึงรายชื่อสมาชิกได้ ลองใหม่อีกครั้ง');
    }

    const targets = members.filter((m) => !m.user.bot);

    let sent = 0;
    let failed = 0;
    const batches = [];
    for (let i = 0; i < targets.size; i += BATCH_SIZE) {
      batches.push([...targets.values()].slice(i, i + BATCH_SIZE));
    }

    for (const batch of batches) {
      const results = await Promise.allSettled(
        batch.map((member) => member.send({ embeds: [embed], components: [row] }))
      );
      for (const r of results) {
        if (r.status === 'fulfilled') sent++;
        else failed++;
      }
      await interaction.editReply(
        `กำลังส่ง... สำเร็จ ${sent} / ล้มเหลว ${failed} (จากทั้งหมด ${targets.size})`
      );
      await sleep(BATCH_DELAY_MS);
    }

    await interaction.editReply(
      `ส่งประกาศเสร็จสิ้น ✅\nสำเร็จ: ${sent}\nล้มเหลว (ปิดรับ DM หรือส่งไม่ได้): ${failed}\nรวมสมาชิกที่ไม่ใช่บอท: ${targets.size}`
    );
  },
};
