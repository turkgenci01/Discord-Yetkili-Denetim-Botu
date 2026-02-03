const { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, StringSelectMenuBuilder } = require('discord.js');
const dataManager = require('../utils/dataManager');
const config = require('../config');

module.exports = {
  async handleVoteButton(interaction) {
    const guildId = interaction.guild.id;
    const guildData = dataManager.loadGuildData(guildId);

    if (!guildData.setup) {
      return interaction.reply({
        content: `${config.emojis.cross} Sistem henüz kurulmamış!`,
        ephemeral: true
      });
    }

    const moderators = dataManager.getModerators(guildId);
    const modArray = Object.values(moderators);

    if (modArray.length === 0) {
      return interaction.reply({
        content: `${config.emojis.cross} Kayıtlı yetkili bulunamadı!`,
        ephemeral: true
      });
    }

    const options = modArray.map(mod => ({
      label: mod.username,
      description: `Toplam Puan: ${mod.totalPoints}`,
      value: mod.userId,
      emoji: config.emojis.shield
    }));

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('vote_select_moderator')
      .setPlaceholder('Oylamak istediğiniz yetkiliyi seçin')
      .addOptions(options.slice(0, 25));

    const row = new ActionRowBuilder().addComponents(selectMenu);

    await interaction.reply({
      content: `${config.emojis.vote} **Yetkili Seçin**\n\nAşağıdaki menüden oylamak istediğiniz yetkiliyi seçin:`,
      components: [row],
      ephemeral: true
    });
  },

  async handleModeratorSelect(interaction) {
    const selectedModId = interaction.values[0];

    const modal = new ModalBuilder()
      .setCustomId(`vote_modal_${selectedModId}`)
      .setTitle('Yetkili Oylama');

    const pointsInput = new TextInputBuilder()
      .setCustomId('vote_points')
      .setLabel('Puan (1-100)')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('1 ile 100 arası bir sayı girin')
      .setRequired(true)
      .setMinLength(1)
      .setMaxLength(3);

    const reasonInput = new TextInputBuilder()
      .setCustomId('vote_reason')
      .setLabel('Sebep')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('Neden bu puanı verdiğinizi açıklayın')
      .setRequired(true)
      .setMinLength(10)
      .setMaxLength(500);

    const firstRow = new ActionRowBuilder().addComponents(pointsInput);
    const secondRow = new ActionRowBuilder().addComponents(reasonInput);

    modal.addComponents(firstRow, secondRow);

    await interaction.showModal(modal);
  }
};
