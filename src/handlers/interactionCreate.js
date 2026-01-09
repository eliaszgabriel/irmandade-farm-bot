const { IDS } = require("../components/buttons");
const { MODAL_ID, buildDeliverModal } = require("../components/modals");
const { startDeliveryFlow } = require("../flows/startDeliveryFlow");
const {
  getSubmission,
  updateSubmission,
} = require("../storage/submissionsStore");
const { hasReviewerRole } = require("../utils/permissions");
const { buildResultEmbed } = require("../utils/buildEmbeds");
const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

function disabledReviewRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("disabled1")
      .setLabel("Aprovar")
      .setStyle(ButtonStyle.Success)
      .setDisabled(true),
    new ButtonBuilder()
      .setCustomId("disabled2")
      .setLabel("Reprovar")
      .setStyle(ButtonStyle.Danger)
      .setDisabled(true)
  );
}

module.exports = async function interactionCreate(interaction, client, config) {
  try {
    // Botão: abrir modal
    if (interaction.isButton() && interaction.customId === IDS.deliver) {
      return interaction.showModal(buildDeliverModal());
    }

    // Modal submit: inicia fluxo
    if (interaction.isModalSubmit() && interaction.customId === MODAL_ID) {
      return startDeliveryFlow({ interaction, config, client });
    }

    // Aprovar/Reprovar
    if (
      interaction.isButton() &&
      interaction.customId.startsWith("farm_review_")
    ) {
      const member = interaction.member;

      if (!hasReviewerRole(member, config.reviewerRoleId)) {
        return interaction.reply({
          ephemeral: true,
          content: "Você não tem permissão para aprovar ou reprovar entregas.",
        });
      }

      const [action, submissionId] = interaction.customId.split(":");
      const sub = getSubmission(submissionId);

      if (!sub) {
        return interaction.reply({
          ephemeral: true,
          content: "Não encontrei essa entrega no banco.",
        });
      }

      if (sub.status !== "pending_review") {
        return interaction.reply({
          ephemeral: true,
          content:
            "Essa entrega já foi finalizada (ou não está pendente de conferência).",
        });
      }

      const approved = action.includes("approve");
      const reviewerId = interaction.user.id;

      const updated = updateSubmission(submissionId, {
        status: approved ? "approved" : "denied",
        reviewedAt: Date.now(),
        reviewedBy: reviewerId,
      });

      const fileName = updated.proofFileName || "prova.png";

      // ✅ Atualiza a mensagem de conferência e mantém a imagem (attachment://)
      const resultEmbed = buildResultEmbed(
        updated,
        approved ? "approved" : "denied",
        reviewerId
      );
      resultEmbed.setImage(`attachment://${fileName}`);

      await interaction.update({
        content: approved ? "Entrega aprovada." : "Entrega reprovada.",
        embeds: [resultEmbed],
        components: [disabledReviewRow()],
      });

      // ✅ Se aprovado, manda pro canal de logs COM imagem anexada
      if (approved) {
        const logCh = await client.channels.fetch(config.logChannelId);

        // 🔥 Usa sempre a imagem do cofre (mais confiável, não some)
        const sourceUrl = updated.vaultImageUrl || updated.proofImageUrl;
        if (!sourceUrl) {
          console.log(
            "[LOG] Sem vaultImageUrl/proofImageUrl para anexar no log:",
            updated.submissionId
          );
        }

        const logEmbed = buildResultEmbed(updated, "approved", reviewerId);
        logEmbed.setImage(`attachment://${fileName}`);

        await logCh.send({
          content: "Entrega aprovada e registrada.",
          embeds: [logEmbed],
          files: sourceUrl ? [{ attachment: sourceUrl, name: fileName }] : [],
        });
      }

      return;
    }
  } catch (err) {
    console.error(err);

    if (interaction.isRepliable()) {
      const msg =
        "Deu um erro interno ao processar essa ação. Verifique o log do bot.";
      if (interaction.deferred || interaction.replied) {
        return interaction
          .followUp({ ephemeral: true, content: msg })
          .catch(() => {});
      }
      return interaction
        .reply({ ephemeral: true, content: msg })
        .catch(() => {});
    }
  }
};
