const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require("discord.js");

const MODAL_ID = "farm_deliver_modal";

function buildDeliverModal() {
  const modal = new ModalBuilder()
    .setCustomId(MODAL_ID)
    .setTitle("Entrega de farm");

  const idInput = new TextInputBuilder()
    .setCustomId("player_id")
    .setLabel("ID do personagem")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder("Ex: 1234");

  const phoneInput = new TextInputBuilder()
    .setCustomId("phone")
    .setLabel("Telefone")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder("Ex: 224-123");

  const receiverInput = new TextInputBuilder()
    .setCustomId("receiver")
    .setLabel("Quem vai receber (marque @ ou cole o nome)")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder("Ex: @Fulano ou nome");

  modal.addComponents(
    new ActionRowBuilder().addComponents(idInput),
    new ActionRowBuilder().addComponents(phoneInput),
    new ActionRowBuilder().addComponents(receiverInput)
  );

  return modal;
}

module.exports = { MODAL_ID, buildDeliverModal };
