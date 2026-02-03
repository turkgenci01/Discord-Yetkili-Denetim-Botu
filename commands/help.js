const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Yetkili denetim sistemi hakkında bilgi ve komut listesi'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`${config.emojis.shield} Yetkili Denetim Sistemi`)
      .setDescription(
        '**Hoş geldiniz!**\n\n' +
        'Bu bot, Discord sunucularında yetkililerin performansını ölçmek, puanlamak ve raporlamak için tasarlanmıştır.\n\n' +
        '**Özellikler:**\n' +
        `${config.emojis.vote} Yetkili oylama ve puanlama sistemi\n` +
        `${config.emojis.microphone} Ses kanalı aktivite takibi\n` +
        `${config.emojis.calendar} Günlük ve aylık otomatik raporlar\n` +
        `${config.emojis.trophy} Puanlara göre terfi sistemi\n\n` +
        '**Komutlar:**\n' +
        '`/yetkili-denetim-kur` - Sistemi kurulumu yapar\n' +
        '`/yetkili-rapor-günlük` - Günlük rapor gösterir\n' +
        '`/yetkili-rapor-aylık` - Aylık rapor gösterir\n' +
        '`/yetkili-terfi-liste` - Terfi sıralaması gösterir\n' +
        '`/uyarı` - Kullanıcıya uyarı verir\n' +
        '`/help` - Bu yardım mesajını gösterir\n\n' +
        '**Puanlama:**\n' +
        `${config.emojis.star} Her oy 1-100 arası puan içerir\n` +
        `${config.emojis.microphone} Her 1 saat ses kanalında: +15 puan\n` +
        `${config.emojis.warning} Her yetkiliyi günde 1 kez oylayabilirsiniz\n\n` +
        '**Uyarı Sistemi:**\n' +
        `${config.emojis.warning} Uyarılar sırayla sayılır (1/5, 2/5, vs.)\n` +
        `${config.emojis.cross} 5. uyarıda kullanıcı sunucudan **DEPORT** edilir\n` +
        `${config.emojis.mail} Uyarı yiyen kişiye DM mesajı gönderilir`
      )
      .setFooter({ text: 'Yetkili Denetim Botu v1.0' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
