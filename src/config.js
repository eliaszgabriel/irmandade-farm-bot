require("dotenv").config();

function asBool(v, def = false) {
  if (v === undefined || v === null) return def;
  const s = String(v).trim().toLowerCase();
  return s === "true" || s === "1" || s === "yes" || s === "y";
}

module.exports = {
  token: process.env.DISCORD_TOKEN,

  guildId: process.env.GUILD_ID,
  deliveryChannelId: process.env.DELIVERY_CHANNEL_ID,
  reviewChannelId: process.env.REVIEW_CHANNEL_ID,
  logChannelId: process.env.LOG_CHANNEL_ID,

  reviewerRoleId: process.env.REVIEWER_ROLE_ID,

  requireReview: asBool(process.env.REQUIRE_REVIEW, true),
  proofTimeoutSeconds: Number(process.env.PROOF_TIMEOUT_SECONDS || 180),

  // ✅ novo
  vaultChannelId: process.env.FARM_VAULT_CHANNEL_ID,
};
