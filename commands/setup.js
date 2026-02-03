const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const dataManager = require('../utils/dataManager');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('yetkili-denetim-kur')
    .setDescription('Yetkili denetim sistemini kurar')
    .addRoleOption(option =>
      option.setName('yetkili-rol')
        .setDescription('Sistemde puanlanacak yetkili rolü')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('yetkili-oylama-kanal')
        .setDescription('Yetkililerin oylanacağı kanal')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('yetkili-durum-kanal')
        .setDescription('Günlük ve aylık raporların gönderileceği kanal')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('günlük-puan-kanal')
        .setDescription('Günlük toplam puanların gönderileceği kanal')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('ses-aktivite-kanal')
        .setDescription('Ses kanalı aktivitelerinin gönderileceği kanal')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('uyarı-kanal')
        .setDescription('Uyarı mesajlarının gönderileceği kanal')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const moderatorRole = interaction.options.getRole('yetkili-rol');
    const votingChannel = interaction.options.getChannel('yetkili-oylama-kanal');
    const statusChannel = interaction.options.getChannel('yetkili-durum-kanal');
    const dailyPointsChannel = interaction.options.getChannel('günlük-puan-kanal');
    const voiceActivityChannel = interaction.options.getChannel('ses-aktivite-kanal');
    const warningChannel = interaction.options.getChannel('uyarı-kanal');

    const guildId = interaction.guild.id;
    const data = dataManager.loadGuildData(guildId);

    data.setup = true;
    data.config = {
      moderatorRoleId: moderatorRole.id,
      votingChannelId: votingChannel.id,
      statusChannelId: statusChannel.id,
      dailyPointsChannelId: dailyPointsChannel.id,
      voiceActivityChannelId: voiceActivityChannel.id,
      warningChannelId: warningChannel.id
    };

    const members = await interaction.guild.members.fetch();
    let addedCount = 0;

    members.forEach(member => {
      if (member.roles.cache.has(moderatorRole.id) && !member.user.bot) {
        dataManager.addModerator(guildId, member.id, member.user.username);
        addedCount++;
      }
    });

    dataManager.saveGuildData(guildId, data);

    const setupEmbed = new EmbedBuilder()
      .setColor(config.colors.success)
      .setTitle(`${config.emojis.checkmark} Yetkili Denetim Sistemi Kuruldu`)
      .setDescription('Sistem başarıyla kuruldu ve aktif edildi!')
      .addFields(
        { name: 'Yetkili Rolü', value: `<@&${moderatorRole.id}>`, inline: true },
        { name: 'Kayıtlı Yetkili', value: `${addedCount} kişi`, inline: true },
        { name: 'Oylama Kanalı', value: `<#${votingChannel.id}>`, inline: false },
        { name: 'Durum Kanalı', value: `<#${statusChannel.id}>`, inline: true },
        { name: 'Günlük Puan Kanalı', value: `<#${dailyPointsChannel.id}>`, inline: true },,
        { name: 'Uyarı Kanalı', value: `<#${warningChannel.id}>`, inline: true }
        { name: 'Ses Aktivite Kanalı', value: `<#${voiceActivityChannel.id}>`, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [setupEmbed] });

    const votingEmbed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`${config.emojis.vote} Yetkili Oylama Sistemi`)
      .setDescription(
        '**Hoş geldiniz!**\n\n' +
        'Bu kanalda sunucumuzun yetkili ekibini değerlendirebilirsiniz.\n\n' +
        '**Nasıl Oy Verilir?**\n' +
        `${config.emojis.star} Aşağıdaki "Oy Ver" butonuna tıklayın\n` +
        `${config.emojis.star} Yetkili seçin ve puan verin (1-100)\n` +
        `${config.emojis.star} Puanlama sebebinizi yazın\n\n` +
        '**Kurallar:**\n' +
        `${config.emojis.warning} Her yetkiliyi günde 1 kez oylayabilirsiniz\n` +
        `${config.emojis.warning} En düşük puan: 1, En yüksek puan: 100\n` +
        `${config.emojis.warning} Objektif ve adil olun\n\n` +
        `${config.emojis.trophy} Yetkililer puanlara göre terfi edebilir!`
      )
      .setFooter({ text: 'Düşünceleriniz bizim için değerlidir!' })
      .setTimestamp();

    await votingChannel.send({
      embeds: [votingEmbed],
      components: [{
        type: 1,
        components: [{
          type: 2,
          label: 'Oy Ver',
          style: 1,
          custom_id: 'vote_button',
          emoji: config.emojis.vote
        }]
      }]
    });
  }
};
