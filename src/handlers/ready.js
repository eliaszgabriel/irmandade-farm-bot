const { deliverRow } = require("../components/buttons");
const { EmbedBuilder } = require("discord.js");

module.exports = async function ready(client, config) {
  console.log(`✅ Logado como ${client.user.tag}`);

  const ch = await client.channels.fetch(config.deliveryChannelId);

  const msgs = await ch.messages.fetch({ limit: 20 });
  const existing = msgs.find(
    (m) => m.author.id === client.user.id && m.components?.length
  );

  if (existing) return;

  const embed = new EmbedBuilder()
    .setTitle("Entrega de farm")
    .setDescription(
      [
        "Use o botão abaixo para iniciar a entrega.",
        "",
        "Após o envio do formulário, será solicitado o envio de uma imagem de prova",
        "(inventário ou farm).",
        "",
        "Caso a imagem não seja enviada dentro do prazo, a entrega será cancelada.",
        "",
        "Preencha todas as informações com atenção.",
      ].join("\n")
    )
    .setColor(0x2b2d31)
    // 👇 logo do próprio bot
    .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
    .setFooter({
      text: "Sistema de entrega • Irmandade • Developed by 44els",
      iconURL: client.user.displayAvatarURL({ size: 64 }),
    });

  const message = await ch.send({
    embeds: [embed],
    components: [deliverRow()],
  });

  await message.pin().catch(() => {});
};
