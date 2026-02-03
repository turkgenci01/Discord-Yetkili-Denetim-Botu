const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const dataManager = require('../utils/dataManager');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('uyarı-temizle')
    .setDescription('Kullanıcının uyarılarını silin')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(option =>
      option
        .setName('kullanıcı')
        .setDescription('Uyarılarını temizlemek istediğiniz kullanıcı')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('sebep')
        .setDescription('Uyarıların temizlenme sebebi')
        .setRequired(true)
    ),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const targetUser = interaction.options.getUser('kullanıcı');
    const reason = interaction.options.getString('sebep');
    const moderator = interaction.user;

    const warnings = dataManager.getWarnings(guildId, targetUser.id);

    if (!warnings || warnings.warningCount === 0) {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle('ℹ️ Bilgi')
            .setDescription(`${targetUser.username} zaten uyarısı yok!`)
        ],
        ephemeral: true
      });
    }

    const previousCount = warnings.warningCount;
    dataManager.clearWarnings(guildId, targetUser.id);

    // Uyarı kanalına bildiri gönder
    const guildData = dataManager.loadGuildData(guildId);
    if (guildData.config.warningChannelId) {
      try {
        const warningChannel = await interaction.client.channels.fetch(guildData.config.warningChannelId);
        
        const notificationEmbed = new EmbedBuilder()
          .setColor(config.colors.success)
          .setTitle('🧹 UYARILAR TEMIZLENDI')
          .addFields(
            {
              name: '👤 Temizlenen Kullanıcı',
              value: `${targetUser.username}`,
              inline: true
            },
            {
              name: '🛡️ İşlemi Yapan',
              value: `${moderator.username}`,
              inline: true
            },
            {
              name: '📊 Temizlenen Uyarı Sayısı',
              value: `${previousCount} / 5`,
              inline: true
            },
            {
              name: '📋 Sebep',
              value: reason,
              inline: false
            }
          )
          .setFooter({ text: new Date().toLocaleString('tr-TR') });

        await warningChannel.send({ embeds: [notificationEmbed] });
      } catch (error) {
        console.error('Uyarı kanalına mesaj gönderilemedi:', error);
      }
    }

    // DM gönder
    try {
      const dmEmbed = new EmbedBuilder()
        .setColor(config.colors.success)
        .setTitle('✅ Uyarılarınız Temizlendi')
        .setDescription('Tebrikler! Uyarılarınız başarıyla silinmiştir.')
        .addFields(
          {
            name: '📊 Temizlenen Uyarı Sayısı',
            value: `${previousCount} / 5`,
            inline: true
          },
          {
            name: '📋 Sebep',
            value: reason,
            inline: false
          }
        )
        .setThumbnail(interaction.guild.iconURL());

      await targetUser.send({ embeds: [dmEmbed] });
    } catch (error) {
      console.log(`DM gönderilemedi: ${targetUser.username}`);
    }

    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(config.colors.success)
          .setTitle('✅ Uyarılar Temizlendi')
          .addFields(
            {
              name: 'Kullanıcı',
              value: `${targetUser.username}`,
              inline: true
            },
            {
              name: 'Temizlenen',
              value: `${previousCount} uyarı`,
              inline: true
            }
          )
      ],
      ephemeral: true
    });
  }
};
