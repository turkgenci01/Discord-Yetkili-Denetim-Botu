const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const dataManager = require('../utils/dataManager');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('uyarı')
    .setDescription('Bir kullanıcıya uyarı verin')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(option =>
      option
        .setName('kullanıcı')
        .setDescription('Uyarı verilecek kullanıcı')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('sebep')
        .setDescription('Uyarı sebebi')
        .setRequired(true)
    ),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const warningGiver = interaction.user;
    const targetUser = interaction.options.getUser('kullanıcı');
    const reason = interaction.options.getString('sebep');

    // Konfigürasyonu kontrol et
    const guildData = dataManager.loadGuildData(guildId);
    if (!guildData.config.warningChannelId) {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(config.colors.error)
            .setTitle('⚠️ Hata')
            .setDescription('Uyarı kanalı ayarlanmamış! `/setup` komutu ile ayarlayın.')
        ],
        ephemeral: true
      });
    }

    try {
      // Uyarı ver
      const warningResult = dataManager.addWarning(
        guildId,
        targetUser.id,
        targetUser.username,
        reason,
        warningGiver.id,
        warningGiver.username
      );

      const warningNumber = warningResult.warningCount;
      const isLastWarning = warningNumber === 5;

      // Kanal mesajını oluştur
      const warningChannel = await interaction.client.channels.fetch(guildData.config.warningChannelId);
      
      const channelEmbed = new EmbedBuilder()
        .setColor(config.colors.warning)
        .setTitle(`⚠️ UYARI VERİLDİ - UYARI #${warningNumber}`)
        .addFields(
          {
            name: '👤 Uyarı Yiyen',
            value: `<@${targetUser.id}> (${targetUser.username})`,
            inline: true
          },
          {
            name: '🛡️ Yetkili',
            value: `<@${warningGiver.id}> (${warningGiver.username})`,
            inline: true
          },
          {
            name: '📋 Sebep',
            value: reason,
            inline: false
          },
          {
            name: '📊 Uyarı Sayısı',
            value: `${warningNumber} / 5`,
            inline: true
          }
        )
        .setFooter({ text: new Date().toLocaleString('tr-TR') })
        .setThumbnail(targetUser.displayAvatarURL());

      if (isLastWarning) {
        channelEmbed.addFields({
          name: '🚫 SON UYARI!',
          value: 'Bir sonraki ihlal halinde kullanıcı sunucudan **DEPORT EDİLECEKTİR**!',
          inline: false
        });
      }

      await warningChannel.send({ embeds: [channelEmbed] });

      // DM gönder
      try {
        const dmEmbed = new EmbedBuilder()
          .setColor(config.colors.warning)
          .setTitle('⚠️ Sunucudan Uyarı Aldınız')
          .setDescription(`Türkçek Gençlik Denetim sunucusundan uyarı almışsınız!`)
          .addFields(
            {
              name: '📋 Sebep',
              value: reason,
              inline: false
            },
            {
              name: '🛡️ Uyarıyı Veren',
              value: `${warningGiver.username}`,
              inline: true
            },
            {
              name: '📊 Uyarı Sayısı',
              value: `${warningNumber} / 5`,
              inline: true
            }
          )
          .setThumbnail(interaction.guild.iconURL());

        if (isLastWarning) {
          dmEmbed.addFields({
            name: '🚫 UYARI!',
            value: 'Bu sizin **SON UYARINIZ**dir! Bir sonraki ihlal halinde sunucudan **DEPORT EDİLECEKSİNİZ**!',
            inline: false
          });
        }

        await targetUser.send({ embeds: [dmEmbed] });
      } catch (error) {
        console.log(`DM gönderilemedi: ${targetUser.username}`);
      }

      // Komut çalıştıran kişiye cevap ver
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle('✅ Uyarı Verildi')
            .addFields(
              {
                name: 'Uyarı Yiyen',
                value: `${targetUser.username}`,
                inline: true
              },
              {
                name: 'Uyarı #',
                value: `${warningNumber} / 5`,
                inline: true
              }
            )
        ],
        ephemeral: true
      });

    } catch (error) {
      console.error('Uyarı verme hatası:', error);
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(config.colors.error)
            .setTitle('❌ Hata')
            .setDescription('Uyarı verilirken bir hata oluştu!')
        ],
        ephemeral: true
      });
    }
  }
};
