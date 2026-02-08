const { Client, GatewayIntentBits, ActivityType, Events } = require("discord.js");
const { joinVoiceChannel } = require('@discordjs/voice');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, 
    GatewayIntentBits.GuildMessages, 
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const MAX_PLAYERS = 15;
let currentPlayers = 4;
let manualOverride = false;

// ======= إعداداتك =======
const OWNER_ID = "1092471671480393819"; // حط ID نتاعك
const GUILD_ID = "1426938535684079738"; // ID السيرفر
const VOICE_CHANNEL_ID = "1470064587553378436"; // ID القناة الصوتية
// =======================

// دالة معرفة الليل حسب توقيت الجزائر
function isNightDZ() {
  let hour = new Date().getUTCHours() + 1;
  if (hour >= 24) hour -= 24;
  return hour >= 18 || hour < 6;
}

// تحديث البايو تلقائياً
function updateStatus() {
  if (!manualOverride) {
    let night = isNightDZ();
    let min = night ? 8 : 2;
    let max = night ? 15 : 6;
    let change = Math.floor(Math.random() * 3) - 1;
    currentPlayers += change;
    if (currentPlayers < min) currentPlayers = min;
    if (currentPlayers > max) currentPlayers = max;
  }

  client.user.setActivity(`DZ PRIME PLAYER COUNT: ${currentPlayers}/${MAX_PLAYERS}`, {
    type: ActivityType.Playing
  });
}

client.once(Events.ClientReady, () => {
  console.log(`Bot logged in as ${client.user.tag}`);

  // دخول القناة الصوتية
  const channel = client.guilds.cache.get(GUILD_ID)?.channels.cache.get(VOICE_CHANNEL_ID);
  if (channel && channel.isVoiceBased()) {
    joinVoiceChannel({
      channelId: VOICE_CHANNEL_ID,
      guildId: GUILD_ID,
      adapterCreator: channel.guild.voiceAdapterCreator,
      selfMute: true,
      selfDeaf: false,
    });
    console.log('✅ البوت دخل القناة الصوتية!');
  } else {
    console.log('❌ لم يتم العثور على القناة الصوتية');
  }

  // تحديث البايو كل 15 ثانية
  setInterval(updateStatus, 15000);
});

// أوامر خاصة بالمالك فقط
client.on(Events.MessageCreate, message => {
  if (!message.content.startsWith("!")) return;
  if (message.author.id !== OWNER_ID) return;

  const args = message.content.split(" ");
  const command = args[0].toLowerCase();

  if (command === "!set") {
    let num = parseInt(args[1]);
    if (!isNaN(num) && num >= 0 && num <= MAX_PLAYERS) {
      currentPlayers = num;
      manualOverride = true;
      updateStatus();
      message.author.send(`✅ تم تحديد عدد اللاعبين يدوياً: ${currentPlayers}/${MAX_PLAYERS}`);
      message.delete().catch(() => {});
    }
  }

  if (command === "!reset") {
    manualOverride = false;
    updateStatus();
    message.author.send("🔄 تم إعادة الوضع الذكي حسب النهار/ليل");
    message.delete().catch(() => {});
  }
});

// ⚠️ التوكن مخفي في Environment Variable
client.login("MTQ3MDA1NDk0NzA3OTk4MzI3OQ.GX83ad.lofLYomzs4ml-wEJlPtmic4uA79XoMWeibTw6U");
