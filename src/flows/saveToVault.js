async function saveToVault({
  client,
  vaultChannelId,
  imageUrl,
  fileName,
  submissionId,
  authorId,
}) {
  if (!vaultChannelId)
    throw new Error("FARM_VAULT_CHANNEL_ID não definido no .env");

  const ch = await client.channels.fetch(vaultChannelId);
  if (!ch) throw new Error("Não consegui acessar o canal cofre (vault).");

  const msg = await ch.send({
    content: `Vault • Protocolo #${submissionId} • Autor <@${authorId}>`,
    files: [{ attachment: imageUrl, name: fileName }],
  });

  const att = msg.attachments.first();
  if (!att)
    throw new Error(
      "Vault: mensagem enviada mas sem attachment (falha ao anexar)."
    );

  return {
    vaultMessageId: msg.id,
    vaultImageUrl: att.url,
    vaultFileName: att.name || fileName,
  };
}

module.exports = { saveToVault };
