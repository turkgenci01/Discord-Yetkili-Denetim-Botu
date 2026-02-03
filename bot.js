const { Client, GatewayIntentBits, Collection, ActivityType } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const buttonHandler = require('./handlers/buttonHandler');
const modalHandler = require('./handlers/modalHandler');
const voiceHandler = require('./handlers/voiceHandler');
const scheduler = require('./utils/scheduler');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages
  ]
});

client.commands = new Collection();

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(command.data.name, command);
}

client.once('ready', () => {
  console.log(`Bot aktif: ${client.user.tag}`);

  let currentStatus = 0;
  const statuses = [
    { name: '📊 Yetkili Denetim Aktif', type: ActivityType.Watching },
    { name: '🛡️ Oylama ve Puanlama', type: ActivityType.Playing }
  ];

  setInterval(() => {
    client.user.setPresence({
      activities: [statuses[currentStatus]],
      status: 'online'
    });
    currentStatus = (currentStatus + 1) % statuses.length;
  }, 15000);

  scheduler.init(client);
});

client.on('interactionCreate', async interaction => {
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error('Komut hatası:', error);
      const replyMethod = interaction.replied || interaction.deferred ? 'editReply' : 'reply';
      await interaction[replyMethod]({
        content: '❌ Komut çalıştırılırken bir hata oluştu!',
        ephemeral: true
      }).catch(() => {});
    }
  } else if (interaction.isButton()) {
    try {
      if (interaction.customId === 'vote_button') {
        await buttonHandler.handleVoteButton(interaction);
      }
    } catch (error) {
      console.error('Button hatası:', error);
      await interaction.reply({
        content: '❌ İşlem gerçekleştirilirken bir hata oluştu!',
        ephemeral: true
      }).catch(() => {});
    }
  } else if (interaction.isStringSelectMenu()) {
    try {
      if (interaction.customId === 'vote_select_moderator') {
        await buttonHandler.handleModeratorSelect(interaction);
      }
    } catch (error) {
      console.error('Select menu hatası:', error);
      await interaction.reply({
        content: '❌ İşlem gerçekleştirilirken bir hata oluştu!',
        ephemeral: true
      }).catch(() => {});
    }
  } else if (interaction.isModalSubmit()) {
    try {
      if (interaction.customId.startsWith('vote_modal_')) {
        await modalHandler.handleVoteModal(interaction);
      }
    } catch (error) {
      console.error('Modal hatası:', error);
      await interaction.reply({
        content: '❌ İşlem gerçekleştirilirken bir hata oluştu!',
        ephemeral: true
      }).catch(() => {});
    }
  }
});

client.on('voiceStateUpdate', (oldState, newState) => {
  voiceHandler.handleVoiceStateUpdate(oldState, newState);
});

client.login(config.token);
