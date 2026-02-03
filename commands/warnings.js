const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const dataManager = require('../utils/dataManager');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('uyarılar')
    .setDescription('Kullanıcının uyarılarını kontrol edin')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(option =>
      option
        .setName('kullanıcı')
        .setDescription('Uyarılarını kontrol etmek istediğiniz kullanıcı')
        .setRequired(true)
    ),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const targetUser = interaction.options.getUser('kullanıcı');

    const warnings = dataManager.getWarnings(guildId, targetUser.id);

    if (!warnings || warnings.warningCount === 0) {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle('✅ Uyarı Yok')
            .setDescription(`${targetUser.username} hiç uyarı almamış!`)
        ],
        ephemeral: true
      });
    }

    const embed = new EmbedBuilder()
      .setColor(config.colors.warning)
      .setTitle(`⚠️ ${targetUser.username} - Uyarı Detayları`)
      .setThumbnail(targetUser.displayAvatarURL())
      .addFields(
        {
          name: '📊 Toplam Uyarı',
          value: `${warnings.warningCount} / 5`,
          inline: true
        },
        {
          name: '🚫 Durum',
          value: warnings.warningCount === 5 ? '**DEPORT** (5/5)' : `Normal (${warnings.warningCount}/5)`,
          inline: true
        }
      );

    // Tüm uyarıları ekle
    warnings.warnings.forEach((warning, index) => {
      embed.addFields({
        name: `Uyarı #${warning.warningNumber}`,
        value: `**Sebep:** ${warning.reason}\n**Yetkili:** ${warning.warningGiverName}\n**Zaman:** ${warning.date}`,
        inline: false
      });
    });

    if (warnings.warningCount === 5) {
      embed.addFields({
        name: '⚠️ UYARI',
        value: '**Bu kullanıcı DEPORT EDİLMİŞ OLARAK GEÇERLİDİR!**'
      });
    }

    await interaction.reply({
      embeds: [embed],
      ephemeral: true
    });
  }
};
