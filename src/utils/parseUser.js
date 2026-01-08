function extractUserId(text) {
  if (!text) return null;

  // <@123> ou <@!123>
  const mentionMatch = text.match(/^<@!?(\d+)>$/);
  if (mentionMatch) return mentionMatch[1];

  // só números
  const idMatch = text.match(/^(\d{15,25})$/);
  if (idMatch) return idMatch[1];

  // tenta achar dentro do texto
  const anyMatch = text.match(/(\d{15,25})/);
  return anyMatch ? anyMatch[1] : null;
}

async function resolveReceiver(guild, receiverRaw) {
  const id = extractUserId(receiverRaw);
  if (!id) return { userId: null, display: receiverRaw };

  try {
    const member = await guild.members.fetch(id);
    return { userId: id, display: `<@${id}>`, member };
  } catch {
    return { userId: id, display: `<@${id}>` };
  }
}

module.exports = { extractUserId, resolveReceiver };
