const crypto = require("crypto");
const {
  createSubmission,
  updateSubmission,
} = require("../storage/submissionsStore");
const { resolveReceiver } = require("../utils/parseUser");
const { collectProofImage } = require("./collectProofImage");
const { sendForReview } = require("./sendForReview");
const { saveToVault } = require("./saveToVault");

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
    proofFileName: null,

    // ✅ vault
    vaultImageUrl: null,
    vaultMessageId: null,

    status: "collecting_proof",
    createdAt: Date.now(),
    reviewedAt: null,
    reviewedBy: null,
  };

  createSubmission(payload);

  const { thread, imageUrl, fileName } = await collectProofImage({
    channel: interaction.channel,
    user: interaction.user,
    submissionId,
    timeoutSeconds: config.proofTimeoutSeconds,
  });

  if (!imageUrl) {
    updateSubmission(submissionId, { status: "expired_no_proof" });
    return;
  }

  // ✅ checkpoints pra você ver onde para
  await thread.send("Checklist: imagem capturada. Salvando em cofre...");

  let vault;
  try {
    vault = await saveToVault({
      client,
      vaultChannelId: config.vaultChannelId,
      imageUrl,
      fileName: fileName || "prova.png",
      submissionId,
      authorId: interaction.user.id,
    });
  } catch (err) {
    console.error("[VAULT_ERROR]", err);
    await thread.send("Falha ao salvar a imagem no cofre. Avise a staff.");
    updateSubmission(submissionId, { status: "vault_error" });
    return;
  }

  await thread.send(
    "Checklist: imagem salva no cofre. Encaminhando para conferência..."
  );

  const updated = updateSubmission(submissionId, {
    proofImageUrl: imageUrl,
    proofFileName: vault.vaultFileName || fileName || "prova.png",
    vaultImageUrl: vault.vaultImageUrl,
    vaultMessageId: vault.vaultMessageId,
    status: config.requireReview ? "pending_review" : "approved_auto",
  });

  try {
    if (config.requireReview) {
      await sendForReview({
        client,
        reviewChannelId: config.reviewChannelId,
        payload: updated,
      });

      await thread.send("Checklist: enviado para conferência com sucesso.");
      return;
    }

    // Se você quiser aprovação automática no futuro, aqui você manda pro log direto usando vaultImageUrl
    await thread.send(
      "Checklist: modo automático ainda não habilitado neste build."
    );
  } catch (err) {
    console.error("[FORWARD_ERROR]", err);
    await thread.send(
      [
        "Recebi sua imagem, mas não consegui encaminhar para conferência.",
        "Mesmo assim ela foi salva no cofre (não será perdida).",
        `Protocolo: #${submissionId}`,
      ].join("\n")
    );
    updateSubmission(submissionId, { status: "forward_error" });
  }
}

module.exports = { startDeliveryFlow };
