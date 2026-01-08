const { Client, GatewayIntentBits, Partials } = require("discord.js");
const config = require("./config");

const onReady = require("./handlers/ready");
const onInteractionCreate = require("./handlers/interactionCreate");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent, // necessário pra coletar a imagem na thread
  ],
  partials: [Partials.Channel, Partials.Message],
});

client.once("ready", () => onReady(client, config));
client.on("interactionCreate", (i) => onInteractionCreate(i, client, config));

client.login(config.token);
