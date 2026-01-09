const { reviewRow } = require("../components/buttons");
const { buildReviewEmbed } = require("../utils/buildEmbeds");

async function sendForReview({ client, reviewChannelId, payload }) {
  const ch = await client.channels.fetch(reviewChannelId);

  const fileName = payload.proofFileName || "prova.png";
  const embed = buildReviewEmbed(payload);

  // ✅ prende no post usando attachment://
  embed.setImage(`attachment://${fileName}`);

  // ✅ usa a imagem do cofre (não some)
  const sourceUrl = payload.vaultImageUrl || payload.proofImageUrl;

  return await ch.send({
    content: "Nova entrega aguardando conferência.",
    embeds: [embed],
    components: [reviewRow(payload.submissionId)],
    files: [{ attachment: sourceUrl, name: fileName }],
  });
}

module.exports = { sendForReview };
