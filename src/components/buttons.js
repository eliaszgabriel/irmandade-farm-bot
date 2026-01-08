const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

const IDS = {
  deliver: "farm_deliver_open",
  approve: (submissionId) => `farm_review_approve:${submissionId}`,
  deny: (submissionId) => `farm_review_deny:${submissionId}`,
};

function deliverRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(IDS.deliver)
      .setLabel("Entregar farm")
      .setStyle(ButtonStyle.Primary)
  );
}

function reviewRow(submissionId) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(IDS.approve(submissionId))
      .setLabel("Aprovar")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(IDS.deny(submissionId))
      .setLabel("Reprovar")
      .setStyle(ButtonStyle.Danger)
  );
}

module.exports = { IDS, deliverRow, reviewRow };
