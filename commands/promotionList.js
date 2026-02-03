const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dataManager = require('../utils/dataManager');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('yetkili-terfi-liste')
    .setDescription('Yetkililerin toplam puanlarına göre terfi sıralamasını gösterir'),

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

    const modArray = Object.values(moderators).sort((a, b) => b.totalPoints - a.totalPoints);

    let description = '';
    modArray.forEach((mod, index) => {
      const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `**${index + 1}.**`;
      description += `${medal} <@${mod.userId}> - **${mod.totalPoints}** puan\n`;
    });

    const embed = new EmbedBuilder()
      .setColor(config.colors.warning)
      .setTitle(`${config.emojis.trophy} Yetkili Terfi Sıralaması`)
      .setDescription(description || 'Henüz veri bulunmuyor.')
      .setFooter({ text: 'Toplam puanlara göre sıralama' })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }
};
