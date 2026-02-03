const { EmbedBuilder } = require('discord.js');
const dataManager = require('../utils/dataManager');
const config = require('../config');

module.exports = {
  async handleVoteModal(interaction) {
    const moderatorId = interaction.customId.split('_')[2];
    const points = parseInt(interaction.fields.getTextInputValue('vote_points'));
    const reason = interaction.fields.getTextInputValue('vote_reason');

    if (isNaN(points) || points < config.limits.minVoteScore || points > config.limits.maxVoteScore) {
      return interaction.reply({
        content: `${config.emojis.cross} Geçersiz puan! Lütfen 1-100 arası bir sayı girin.`,
        ephemeral: true
      });
    }

    const guildId = interaction.guild.id;
    const voterId = interaction.user.id;
    const voterName = interaction.user.username;

    // Yetkililer kendilerine oy veremez
    if (voterId === moderatorId) {
      return interaction.reply({
        content: `${config.emojis.cross} Kendinize oy veremezsiniz!`,
        ephemeral: true
      });
    }

    const result = dataManager.addVote(guildId, moderatorId, voterId, voterName, points, reason);

    if (!result.success) {
      return interaction.reply({
        content: `${config.emojis.cross} ${result.message}`,
        ephemeral: true
      });
    }

    await interaction.reply({
      content: `${config.emojis.checkmark} Oyunuz başarıyla kaydedildi!`,
      ephemeral: true
    });

    try {
      const voter = interaction.user;
      const voterEmbed = new EmbedBuilder()
        .setColor(config.colors.success)
        .setTitle(`${config.emojis.checkmark} Oyunuz Kaydedildi`)
        .setDescription(
          `**<@${moderatorId}>** adlı yetkiliyi **${points}** puan ile oyladınız.\n\n` +
          `**Sebep:** ${reason}\n\n` +
          'Katılımınız için teşekkürler!'
        )
        .setFooter({ text: interaction.guild.name })
        .setTimestamp();

      await voter.send({ embeds: [voterEmbed] }).catch(() => {});
    } catch (error) {
      console.log('DM gönderilemedi:', error.message);
    }

    try {
      const moderator = await interaction.client.users.fetch(moderatorId);
      const modEmbed = new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`${config.emojis.star} Yeni Oy Aldınız!`)
        .setDescription(
          `**${voterName}** tarafından **${points}** puan aldınız.\n\n` +
          `**Sebep:** ${reason}\n\n` +
          `${config.emojis.trophy} **Toplam Puanınız:** ${result.moderator.totalPoints}`
        )
        .setFooter({ text: interaction.guild.name })
        .setTimestamp();

      await moderator.send({ embeds: [modEmbed] }).catch(() => {});
    } catch (error) {
      console.log('Moderator DM gönderilemedi:', error.message);
    }

    const guildData = dataManager.loadGuildData(guildId);

    // Oylama sonucunu belirlenen kanala gönder
    if (config.resultChannelId) {
      try {
        const resultChannel = await interaction.client.channels.fetch(config.resultChannelId);

        const resultEmbed = new EmbedBuilder()
          .setColor(config.colors.success)
          .setTitle(`${config.emojis.vote} Oylama Sonucu`)
          .addFields(
            { name: 'Oy Veren', value: `<@${voterId}>`, inline: true },
            { name: 'Yetkili', value: `<@${moderatorId}>`, inline: true },
            { name: 'Puan', value: `${points}`, inline: true },
            { name: 'Sebep', value: reason, inline: false },
            { name: 'Yetkili Toplam Puan', value: `${result.moderator.totalPoints}`, inline: true }
          )
          .setTimestamp();

        await resultChannel.send({ embeds: [resultEmbed] });
      } catch (error) {
        console.log('Sonuç kanalına mesaj gönderilemedi:', error.message);
      }
    }
  }
};
