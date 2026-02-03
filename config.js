require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  resultChannelId: process.env.OYLAMA_SONUCU_KANALI,

  colors: {
    primary: parseInt(process.env.COLOR_PRIMARY || '5865F2', 16),
    success: parseInt(process.env.COLOR_SUCCESS || '57F287', 16),
    warning: parseInt(process.env.COLOR_WARNING || 'FEE75C', 16),
    error: parseInt(process.env.COLOR_ERROR || 'ED4245', 16),
    info: parseInt(process.env.COLOR_INFO || '3498DB', 16)
  },

  limits: {
    minVoteScore: 1,
    maxVoteScore: 100,
    maxDailyVotesPerUser: 10,
    voicePointsPerHour: 15
  },

  emojis: {
    vote: '📊',
    shield: '🛡️',
    star: '⭐',
    trophy: '🏆',
    microphone: '🎤',
    calendar: '📅',
    checkmark: '✅',
    cross: '❌',
    warning: '⚠️'
  }
};
