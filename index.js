const mineflayer = require('mineflayer');
const express = require('express');

// 1. Keep-alive web server for free bot hosts
const app = express();
app.get('/', (req, res) => res.send('Bot is running!'));
app.listen(process.env.PORT || 3000, () => console.log('Keep-alive server ready.'));

// 2. Bot Configuration (Pre-filled for your server)
const CONFIG = {
  host: process.env.MC_HOST || 'gamer1123.play.hosting',
  port: parseInt(process.env.MC_PORT || '25996'),
  username: process.env.MC_USER || 'AFK_Guardian',
  version: process.env.MC_VERSION || '26.1', // Works on 26.3 if ViaVersion is installed
  auth: 'offline' // Change to 'microsoft' if online-mode=true (cracked off)
};

let bot;

function createBot() {
  console.log(`Connecting to ${CONFIG.host}:${CONFIG.port}...`);
  bot = mineflayer.createBot(CONFIG);

  bot.on('spawn', () => {
    console.log('Bot successfully joined gamer1123.play.hosting!');

    // Anti-AFK loop (looks around & jumps every 45s to prevent idle kick)
    const antiAfkInterval = setInterval(() => {
      if (!bot || !bot.entity) return;
      const yaw = Math.random() * Math.PI * 2;
      bot.look(yaw, 0, true);
      bot.setControlState('jump', true);
      setTimeout(() => {
        if (bot) bot.setControlState('jump', false);
      }, 400);
    }, 45000);

    bot.once('end', () => clearInterval(antiAfkInterval));
  });

  bot.on('kicked', (reason) => console.log('Kicked:', reason));
  bot.on('error', (err) => console.log('Error:', err.message));

  // Auto-reconnect after 30 seconds
  bot.on('end', () => {
    console.log('Disconnected. Reconnecting in 30 seconds...');
    setTimeout(createBot, 30000);
  });
}

createBot();
