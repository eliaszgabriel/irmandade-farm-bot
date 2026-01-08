const { reviewRow } = require("../components/buttons");
const { buildReviewEmbed } = require("../utils/buildEmbeds");

async function sendForReview({ client, reviewChannelId, payload }) {
  const ch = await client.channels.fetch(reviewChannelId);
  const embed = buildReviewEmbed(payload);

  const msg = await ch.send({
    content: "Nova entrega aguardando conferência.",
    embeds: [embed],
    components: [reviewRow(payload.submissionId)],
  });

  return msg;
}

module.exports = { sendForReview };
