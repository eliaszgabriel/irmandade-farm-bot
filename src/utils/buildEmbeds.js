const { EmbedBuilder } = require("discord.js");

function buildReviewEmbed(payload) {
  const {
    submissionId,
    authorId,
    playerId,
    phone,
    receiverDisplay,
    createdAt,
  } = payload;

  return new EmbedBuilder()
    .setTitle("Entrega de farm - Conferência")
    .setColor(0x2b2d31)
    .addFields(
      { name: "Enviado por", value: `<@${authorId}>`, inline: true },
      { name: "ID", value: String(playerId), inline: true },
      { name: "Telefone", value: String(phone), inline: true },
      { name: "Recebedor", value: receiverDisplay, inline: true },
      { name: "Protocolo", value: `#${submissionId}`, inline: true },
      {
        name: "Data",
        value: `<t:${Math.floor(createdAt / 1000)}:f>`,
        inline: true,
      }
    );
}

function buildResultEmbed(payload, status, reviewerId) {
  const base = buildReviewEmbed(payload);

  if (status === "approved") {
    base.setColor(0x2ecc71);
    base.addFields({
      name: "Status",
      value: `Aprovado por <@${reviewerId}>`,
      inline: false,
    });
    base.setFooter({ text: "Aprovado" });
  } else {
    base.setColor(0xe74c3c);
    base.addFields({
      name: "Status",
      value: `Reprovado por <@${reviewerId}>`,
      inline: false,
    });
    base.setFooter({ text: "Reprovado" });
  }

  return base;
}

module.exports = { buildReviewEmbed, buildResultEmbed };
