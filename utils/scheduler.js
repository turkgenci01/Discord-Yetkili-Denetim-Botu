const cron = require('node-cron');
const reportManager = require('./reportManager');
const voiceHandler = require('../handlers/voiceHandler');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

module.exports = {
  init(client) {
    cron.schedule('0 23 * * *', async () => {
      console.log('Günlük raporlar gönderiliyor...');
      await this.sendAllDailyReports(client);
    });

    cron.schedule('0 0 1 * *', async () => {
      console.log('Aylık raporlar gönderiliyor...');
      await this.sendAllMonthlyReports(client);
    });

    cron.schedule('*/5 * * * *', () => {
      voiceHandler.checkActiveSessions();
    });

    console.log('Zamanlayıcılar başlatıldı.');
  },

  async sendAllDailyReports(client) {
    try {
      if (!fs.existsSync(DATA_DIR)) return;

      const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));

      for (const file of files) {
        const guildId = file.replace('.json', '');

        await reportManager.sendDailyPointsReport(client, guildId);
        await reportManager.sendVoiceActivityReport(client, guildId);
        await reportManager.sendDailyStatusReport(client, guildId);

        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      console.log(`Günlük raporlar ${files.length} sunucu için gönderildi.`);
    } catch (error) {
      console.error('Günlük raporlar gönderilirken hata:', error);
    }
  },

  async sendAllMonthlyReports(client) {
    try {
      if (!fs.existsSync(DATA_DIR)) return;

      const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));

      for (const file of files) {
        const guildId = file.replace('.json', '');
        await reportManager.sendMonthlyReport(client, guildId);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      console.log(`Aylık raporlar ${files.length} sunucu için gönderildi.`);
    } catch (error) {
      console.error('Aylık raporlar gönderilirken hata:', error);
    }
  }
};
