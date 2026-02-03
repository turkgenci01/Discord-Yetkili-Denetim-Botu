const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const dataManager = require('../utils/dataManager');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('yetkili-rapor-aylık')
    .setDescription('Aylık yetkili performans raporunu gösterir')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    await interaction.deferReply();

    const guildId = interaction.guild.id;
    const moderators = dataManager.getModerators(guildId);

    if (!moderators || Object.keys(moderators).length === 0) {
      return interaction.editReply({
        content: `${config.emojis.cross} Kayıtlı yetkili bulunamadı!`,
        ephemeral: true
      });
    }

    const modArray = Object.values(moderators).sort((a, b) => b.monthlyPoints - a.monthlyPoints);

    let description = '';
    modArray.forEach((mod, index) => {
      const voiceHours = (mod.voiceTime.monthly / (60 * 60 * 1000)).toFixed(1);
      description += `**${index + 1}.** <@${mod.userId}>\n`;
      description += `${config.emojis.star} Aylık Puan: **${mod.monthlyPoints}**\n`;
      description += `${config.emojis.microphone} Ses Süresi: **${voiceHours} saat**\n`;
      description += `${config.emojis.trophy} Toplam Puan: **${mod.totalPoints}**\n\n`;
    });

    const embed = new EmbedBuilder()
      .setColor(config.colors.warning)
      .setTitle(`${config.emojis.calendar} Aylık Yetkili Performans Raporu`)
      .setDescription(description || 'Henüz veri bulunmuyor.')
      .setFooter({ text: `Toplam ${modArray.length} yetkili` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }
};
