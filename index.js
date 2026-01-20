const { Client, GatewayIntentBits } = require("discord.js");
const cron = require("node-cron");
const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const PREFIX = "!";
const TIEMPO_ESPERA = 68 * 60 * 1000; // 1 hora y 8 minutos

function leerAvisos() {
  return JSON.parse(fs.readFileSync("./avisos.json", "utf8"));
}

function guardarAvisos(data) {
  fs.writeFileSync("./avisos.json", JSON.stringify(data, null, 2));
}

client.once("ready", () => {
  console.log(`✅ Bot conectado como ${client.user.tag}`);
});

client.on("messageCreate", message => {
  if (message.author.bot) return;
  if (message.content !== `${PREFIX}aviso`) return;

  const avisos = leerAvisos();

  avisos.push({
    canal: message.channel.id,
    tiempo: Date.now() + TIEMPO_ESPERA
  });

  guardarAvisos(avisos);

  message.reply("⏳ Aviso programado para **1 hora y 8 minutos**.");
});

cron.schedule("* * * * *", async () => {
  const avisos = leerAvisos();
  const ahora = Date.now();
  const restantes = [];

  for (const aviso of avisos) {
    if (ahora >= aviso.tiempo) {
      const canal = await client.channels.fetch(aviso.canal);
      if (canal) {
        canal.send("@everyone 🚨 **Aviso automático programado**");
      }
    } else {
      restantes.push(aviso);
    }
  }

  guardarAvisos(restantes);
});

client.login("MTQ2MzI3MDY4ODAxMzAyNTMyMA.GOfPMz.Ff7XWWFvVFdbnO0BJanXp36BaoPBbo25oJWjYk");