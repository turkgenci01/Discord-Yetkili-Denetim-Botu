const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class DataManager {
  constructor() {
    this.cache = new Map();
  }

  getFilePath(guildId) {
    return path.join(DATA_DIR, `${guildId}.json`);
  }

  loadGuildData(guildId) {
    if (this.cache.has(guildId)) {
      return this.cache.get(guildId);
    }

    const filePath = this.getFilePath(guildId);

    if (!fs.existsSync(filePath)) {
      const defaultData = {
        guildId,
        setup: false,
        config: {
          moderatorRoleId: null,
          votingChannelId: null,
          statusChannelId: null,
          dailyPointsChannelId: null,
          voiceActivityChannelId: null,
          warningChannelId: null
        },
        moderators: {},
        votes: [],
        voiceActivity: {},
        dailyVotes: {},
        warnings: {},
        createdAt: Date.now()
      };
      this.saveGuildData(guildId, defaultData);
      return defaultData;
    }

    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      this.cache.set(guildId, data);
      return data;
    } catch (error) {
      console.error(`Error loading data for guild ${guildId}:`, error);
      return null;
    }
  }

  saveGuildData(guildId, data) {
    const filePath = this.getFilePath(guildId);
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      this.cache.set(guildId, data);
      return true;
    } catch (error) {
      console.error(`Error saving data for guild ${guildId}:`, error);
      return false;
    }
  }

  addModerator(guildId, userId, username) {
    const data = this.loadGuildData(guildId);
    if (!data) return false;

    if (!data.moderators[userId]) {
      data.moderators[userId] = {
        userId,
        username,
        totalPoints: 0,
        dailyPoints: 0,
        monthlyPoints: 0,
        votes: [],
        voiceTime: {
          daily: 0,
          monthly: 0,
          lastActive: null
        },
        promotions: [],
        createdAt: Date.now()
      };
      return this.saveGuildData(guildId, data);
    }
    return true;
  }

  addVote(guildId, moderatorId, voterId, voterName, points, reason) {
    const data = this.loadGuildData(guildId);
    if (!data) return { success: false, message: 'Veri yüklenemedi' };

    const today = new Date().toDateString();
    if (!data.dailyVotes[voterId]) {
      data.dailyVotes[voterId] = {};
    }

    if (data.dailyVotes[voterId][moderatorId] === today) {
      return { success: false, message: 'Bu yetkiliyi bugün zaten oyladınız!' };
    }

    if (!data.moderators[moderatorId]) {
      return { success: false, message: 'Yetkili bulunamadı!' };
    }

    const vote = {
      voterId,
      voterName,
      moderatorId,
      points,
      reason,
      timestamp: Date.now()
    };

    data.votes.push(vote);
    data.moderators[moderatorId].votes.push(vote);
    data.moderators[moderatorId].totalPoints += points;
    data.moderators[moderatorId].dailyPoints += points;
    data.moderators[moderatorId].monthlyPoints += points;
    data.dailyVotes[voterId][moderatorId] = today;

    this.saveGuildData(guildId, data);
    return { success: true, moderator: data.moderators[moderatorId] };
  }

  updateVoiceActivity(guildId, userId, duration) {
    const data = this.loadGuildData(guildId);
    if (!data || !data.moderators[userId]) return false;

    data.moderators[userId].voiceTime.daily += duration;
    data.moderators[userId].voiceTime.monthly += duration;
    data.moderators[userId].voiceTime.lastActive = Date.now();

    const hoursSpent = Math.floor(duration / (60 * 60 * 1000));
    if (hoursSpent > 0) {
      const bonusPoints = hoursSpent * 15;
      data.moderators[userId].totalPoints += bonusPoints;
      data.moderators[userId].dailyPoints += bonusPoints;
      data.moderators[userId].monthlyPoints += bonusPoints;
    }

    return this.saveGuildData(guildId, data);
  }

  resetDailyStats(guildId) {
    const data = this.loadGuildData(guildId);
    if (!data) return false;

    Object.keys(data.moderators).forEach(userId => {
      data.moderators[userId].dailyPoints = 0;
      data.moderators[userId].voiceTime.daily = 0;
    });

    data.dailyVotes = {};
    return this.saveGuildData(guildId, data);
  }

  resetMonthlyStats(guildId) {
    const data = this.loadGuildData(guildId);
    if (!data) return false;

    Object.keys(data.moderators).forEach(userId => {
      data.moderators[userId].monthlyPoints = 0;
      data.moderators[userId].voiceTime.monthly = 0;
    });

    return this.saveGuildData(guildId, data);
  }

  getModerators(guildId) {
    const data = this.loadGuildData(guildId);
    return data ? data.moderators : {};
  }

  getConfig(guildId) {
    const data = this.loadGuildData(guildId);
    return data ? data.config : null;
  }

  addWarning(guildId, userId, username, reason, warningGiverId, warningGiverName) {
    const data = this.loadGuildData(guildId);
    if (!data) return null;

    if (!data.warnings[userId]) {
      data.warnings[userId] = {
        userId,
        username,
        warningCount: 0,
        warnings: []
      };
    }

    data.warnings[userId].warningCount += 1;
    const warningNumber = data.warnings[userId].warningCount;

    const warning = {
      warningNumber,
      reason,
      warningGiverId,
      warningGiverName,
      timestamp: Date.now(),
      date: new Date().toLocaleString('tr-TR')
    };

    data.warnings[userId].warnings.push(warning);
    this.saveGuildData(guildId, data);

    return {
      warningCount: warningNumber,
      warning,
      userData: data.warnings[userId]
    };
  }

  getWarnings(guildId, userId) {
    const data = this.loadGuildData(guildId);
    if (!data || !data.warnings[userId]) return null;
    return data.warnings[userId];
  }

  getAllWarnings(guildId) {
    const data = this.loadGuildData(guildId);
    return data ? data.warnings : {};
  }

  clearWarnings(guildId, userId) {
    const data = this.loadGuildData(guildId);
    if (data && data.warnings[userId]) {
      delete data.warnings[userId];
      return this.saveGuildData(guildId, data);
    }
    return false;
  }
}

module.exports = new DataManager();
