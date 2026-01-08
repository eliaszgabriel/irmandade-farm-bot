const crypto = require("crypto");
const {
  createSubmission,
  updateSubmission,
} = require("../storage/submissionsStore");
const { resolveReceiver } = require("../utils/parseUser");
const { collectProofImage } = require("./collectProofImage");
const { sendForReview } = require("./sendForReview");
const { buildReviewEmbed } = require("../utils/buildEmbeds");

function newId() {
  return crypto.randomBytes(6).toString("hex");
}

async function startDeliveryFlow({ interaction, config, client }) {
  const guild = interaction.guild;

  const playerId = interaction.fields.getTextInputValue("player_id")?.trim();
  const phone = interaction.fields.getTextInputValue("phone")?.trim();
  const receiverRaw = interaction.fields.getTextInputValue("receiver")?.trim();

  const submissionId = newId();
  const receiver = await resolveReceiver(guild, receiverRaw);

  // Responde rápido pro modal não expirar
  await interaction.reply({
    ephemeral: true,
    content:
      "Formulário recebido. Vou abrir uma conversa para você enviar a imagem da prova.",
  });

  const payload = {
    submissionId,
    authorId: interaction.user.id,
    playerId,
    phone,
    receiverRaw,
    receiverId: receiver.userId,
    receiverDisplay: receiver.display,

    proofImageUrl: null,

    status: "collecting_proof",
    createdAt: Date.now(),
    reviewedAt: null,
    reviewedBy: null,
  };

  createSubmission(payload);

  const { thread, imageUrl } = await collectProofImage({
    channel: interaction.channel,
    user: interaction.user,
    submissionId,
    timeoutSeconds: config.proofTimeoutSeconds,
  });

  if (!imageUrl) {
    updateSubmission(submissionId, { status: "expired_no_proof" });
    return;
  }

  const updated = updateSubmission(submissionId, {
    proofImageUrl: imageUrl,
    status: config.requireReview ? "pending_review" : "approved_auto",
  });

  if (config.requireReview) {
    await sendForReview({
      client,
      reviewChannelId: config.reviewChannelId,
      payload: updated,
    });

    await thread.send("Pronto. A prova foi enviada para conferência.");
  } else {
    // Auto-aprova: manda direto pro log
    const logCh = await client.channels.fetch(config.logChannelId);
    await logCh.send({
      content: "Entrega registrada (aprovação automática).",
      embeds: [buildReviewEmbed(updated)],
    });
    await thread.send("Pronto. A entrega foi registrada automaticamente.");
  }
}

module.exports = { startDeliveryFlow };
