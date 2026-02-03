const dataManager = require('../utils/dataManager');
const config = require('../config');

const voiceSessions = new Map();

module.exports = {
  handleVoiceStateUpdate(oldState, newState) {
    const guildId = newState.guild.id;
    const userId = newState.member.id;

    const guildData = dataManager.loadGuildData(guildId);
    if (!guildData || !guildData.setup) return;

    const moderators = dataManager.getModerators(guildId);
    if (!moderators[userId]) return;

    const sessionKey = `${guildId}_${userId}`;

    if (!oldState.channelId && newState.channelId) {
      voiceSessions.set(sessionKey, {
        startTime: Date.now(),
        guildId,
        userId
      });
    } else if (oldState.channelId && !newState.channelId) {
      const session = voiceSessions.get(sessionKey);
      if (session) {
        const duration = Date.now() - session.startTime;
        dataManager.updateVoiceActivity(guildId, userId, duration);
        voiceSessions.delete(sessionKey);

        const hours = Math.floor(duration / (60 * 60 * 1000));
        if (hours > 0) {
          const bonusPoints = hours * config.limits.voicePointsPerHour;
          console.log(`Yetkili ${userId} ses kanalında ${hours} saat geçirdi ve ${bonusPoints} bonus puan kazandı.`);
        }
      }
    }
  },

  checkActiveSessions() {
    const now = Date.now();
    for (const [sessionKey, session] of voiceSessions.entries()) {
      const duration = now - session.startTime;
      const hours = Math.floor(duration / (60 * 60 * 1000));

      if (hours > 0 && duration % (60 * 60 * 1000) < 60000) {
        const bonusPoints = config.limits.voicePointsPerHour;
        dataManager.updateVoiceActivity(session.guildId, session.userId, 0);
        console.log(`Aktif oturum: Yetkili ${session.userId} ses kanalında ${hours} saat geçirdi.`);
      }
    }
  }
};
