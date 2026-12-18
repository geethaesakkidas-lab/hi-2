const mineflayer = require('mineflayer');

// Bot configuration for gamer1123.play.hosting:25996
const CONFIG = {
  host: process.env.MC_HOST || 'gamer1123.play.hosting',
  port: parseInt(process.env.MC_PORT || '25996', 10),
  username: process.env.MC_USER || 'AFK_Guardian',
  version: process.env.MC_VERSION || '26.1', // Requires ViaVersion on a 26.3 server
  auth: process.env.MC_AUTH || 'offline', // Set to 'microsoft' if online-mode=true
  hideErrors: false
};

let bot = null;
let reconnectTimer = null;
let antiAfkTimer = null;

function clearTimers() {
  if (antiAfkTimer) {
    clearInterval(antiAfkTimer);
    antiAfkTimer = null;
  }
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function scheduleReconnect(delayMs = 30000) {
  if (reconnectTimer) return;
  console.log(`[BOT] Reconnecting in ${delayMs / 1000}s...`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    createBot();
  }, delayMs);
}

function startAntiAfk() {
  if (antiAfkTimer) clearInterval(antiAfkTimer);

  antiAfkTimer = setInterval(() => {
    if (!bot || !bot.entity) return;

    // Look in a random direction and do a quick jump + sneak pulse
    const yaw = Math.random() * Math.PI * 2;
    const pitch = (Math.random() - 0.5) * 0.4;
    bot.look(yaw, pitch, true);

    bot.setControlState('jump', true);
    setTimeout(() => {
      if (bot) bot.setControlState('jump', false);
    }, 350);

    // Occasional arm swing
    if (Math.random() > 0.5) {
      bot.swingArm('right');
    }
  }, 45000); // Every 45 seconds
}

function createBot() {
  clearTimers();
  console.log(`[BOT] Connecting to ${CONFIG.host}:${CONFIG.port} as ${CONFIG.username} (v${CONFIG.version})...`);

  try {
    bot = mineflayer.createBot(CONFIG);
  } catch (err) {
    console.error('[BOT] Failed to create bot:', err.message);
    return scheduleReconnect(30000);
  }

  bot.once('login', () => {
    console.log('[BOT] Logged in successfully.');
  });

  bot.once('spawn', () => {
    console.log(`[BOT] Spawned in ${CONFIG.host}:${CONFIG.port}! Starting Anti-AFK.`);
    startAntiAfk();
  });

  bot.on('death', () => {
    console.log('[BOT] Died. Respawning...');
    bot.respawn();
  });

  bot.on('kicked', (reason) => {
    console.log('[BOT] Kicked:', typeof reason === 'string' ? reason : JSON.stringify(reason));
  });

  bot.on('error', (err) => {
    console.error('[BOT] Error:', err.message);
  });

  bot.once('end', (reason) => {
    console.log(`[BOT] Disconnected (${reason || 'unknown'}).`);
    clearTimers();
    bot = null;
    scheduleReconnect(30000);
  });
}

// Keep process alive on unexpected errors
process.on('uncaughtException', (err) => {
  console.error('[PROCESS] Uncaught exception:', err.message);
});

process.on('unhandledRejection', (reason) => {
  console.error('[PROCESS] Unhandled rejection:', reason);
});

createBot();
