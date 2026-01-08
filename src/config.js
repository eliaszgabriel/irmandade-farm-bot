require("dotenv").config();

module.exports = {
  token: process.env.DISCORD_TOKEN,

  guildId: process.env.GUILD_ID,
  deliveryChannelId: process.env.DELIVERY_CHANNEL_ID,
  reviewChannelId: process.env.REVIEW_CHANNEL_ID,
  logChannelId: process.env.LOG_CHANNEL_ID,

  reviewerRoleId: process.env.REVIEWER_ROLE_ID,

  requireReview:
    String(process.env.REQUIRE_REVIEW ?? "true").toLowerCase() === "true",
  proofTimeoutSeconds: Number(process.env.PROOF_TIMEOUT_SECONDS ?? 180),
};
