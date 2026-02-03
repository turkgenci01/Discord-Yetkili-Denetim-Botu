const { EmbedBuilder } = require('discord.js');
const dataManager = require('./dataManager');
const config = require('../config');

module.exports = {
  async sendDailyPointsReport(client, guildId) {
    try {
      const guildData = dataManager.loadGuildData(guildId);
      if (!guildData || !guildData.setup) return;

      const moderators = dataManager.getModerators(guildId);
      if (!moderators || Object.keys(moderators).length === 0) return;

      const modArray = Object.values(moderators).sort((a, b) => b.dailyPoints - a.dailyPoints);

      let description = '';
      modArray.forEach((mod, index) => {
        description += `**${index + 1}.** <@${mod.userId}> - **${mod.dailyPoints}** puan\n`;
      });

      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(`${config.emojis.calendar} Günlük Puan Tablosu`)
        .setDescription(description || 'Bugün henüz puan kazanılmadı.')
        .setFooter({ text: 'Günlük puan raporu' })
        .setTimestamp();

      const channel = await client.channels.fetch(guildData.config.dailyPointsChannelId);
      if (channel) {
        await channel.send({ embeds: [embed] });
      }
    } catch (error) {
      console.error(`Günlük puan raporu gönderilemedi (Guild: ${guildId}):`, error);
    }
  },

  async sendVoiceActivityReport(client, guildId) {
    try {
      const guildData = dataManager.loadGuildData(guildId);
      if (!guildData || !guildData.setup) return;

      const moderators = dataManager.getModerators(guildId);
      if (!moderators || Object.keys(moderators).length === 0) return;

      const modArray = Object.values(moderators).sort((a, b) => b.voiceTime.daily - a.voiceTime.daily);

      let description = '';
      modArray.forEach((mod, index) => {
        const hours = (mod.voiceTime.daily / (60 * 60 * 1000)).toFixed(1);
        description += `**${index + 1}.** <@${mod.userId}> - **${hours}** saat\n`;
      });

      const embed = new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`${config.emojis.microphone} Günlük Ses Aktivite Raporu`)
        .setDescription(description || 'Bugün henüz ses kanalında aktivite yok.')
        .setFooter({ text: 'Ses kanalı aktivite raporu' })
        .setTimestamp();

      const channel = await client.channels.fetch(guildData.config.voiceActivityChannelId);
      if (channel) {
        await channel.send({ embeds: [embed] });
      }
    } catch (error) {
      console.error(`Ses aktivite raporu gönderilemedi (Guild: ${guildId}):`, error);
    }
  },

  async sendDailyStatusReport(client, guildId) {
    try {
      const guildData = dataManager.loadGuildData(guildId);
      if (!guildData || !guildData.setup) return;

      const moderators = dataManager.getModerators(guildId);
      if (!moderators || Object.keys(moderators).length === 0) return;

      const modArray = Object.values(moderators).sort((a, b) => b.dailyPoints - a.dailyPoints);

      let description = '';
      modArray.forEach((mod, index) => {
        const voiceHours = (mod.voiceTime.daily / (60 * 60 * 1000)).toFixed(1);
        description += `**${index + 1}.** <@${mod.userId}>\n`;
        description += `${config.emojis.star} Günlük Puan: **${mod.dailyPoints}**\n`;
        description += `${config.emojis.microphone} Ses Süresi: **${voiceHours} saat**\n\n`;
      });

      const embed = new EmbedBuilder()
        .setColor(config.colors.success)
        .setTitle(`${config.emojis.shield} Günlük Yetkili Durum Raporu`)
        .setDescription(description || 'Bugün henüz aktivite yok.')
        .setFooter({ text: 'Günlük durum raporu' })
        .setTimestamp();

      const channel = await client.channels.fetch(guildData.config.statusChannelId);
      if (channel) {
        await channel.send({ embeds: [embed] });
      }

      dataManager.resetDailyStats(guildId);
    } catch (error) {
      console.error(`Günlük durum raporu gönderilemedi (Guild: ${guildId}):`, error);
    }
  },

  async sendMonthlyReport(client, guildId) {
    try {
      const guildData = dataManager.loadGuildData(guildId);
      if (!guildData || !guildData.setup) return;

      const moderators = dataManager.getModerators(guildId);
      if (!moderators || Object.keys(moderators).length === 0) return;

      const modArray = Object.values(moderators).sort((a, b) => b.monthlyPoints - a.monthlyPoints);

      let description = '';
      modArray.forEach((mod, index) => {
        const voiceHours = (mod.voiceTime.monthly / (60 * 60 * 1000)).toFixed(1);
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `**${index + 1}.**`;
        description += `${medal} <@${mod.userId}>\n`;
        description += `${config.emojis.star} Aylık Puan: **${mod.monthlyPoints}**\n`;
        description += `${config.emojis.microphone} Ses Süresi: **${voiceHours} saat**\n`;
        description += `${config.emojis.trophy} Toplam Puan: **${mod.totalPoints}**\n\n`;
      });

      const embed = new EmbedBuilder()
        .setColor(config.colors.warning)
        .setTitle(`${config.emojis.trophy} Aylık Yetkili Performans Raporu`)
        .setDescription(description || 'Bu ay henüz aktivite yok.')
        .setFooter({ text: 'Aylık performans raporu' })
        .setTimestamp();

      const channel = await client.channels.fetch(guildData.config.statusChannelId);
      if (channel) {
        await channel.send({ embeds: [embed] });
      }

      dataManager.resetMonthlyStats(guildId);
    } catch (error) {
      console.error(`Aylık rapor gönderilemedi (Guild: ${guildId}):`, error);
    }
  }
};
