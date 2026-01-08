const { ChannelType } = require("discord.js");

function isImageAttachment(att) {
  const type = att.contentType || "";
  if (type.startsWith("image/")) return true;

  const name = (att.name || "").toLowerCase();
  return (
    name.endsWith(".png") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg") ||
    name.endsWith(".webp")
  );
}

async function createPrivateThread(channel, user, submissionId) {
  // Thread privada (dentro do canal de entrega)
  const thread = await channel.threads.create({
    name: `farm-${submissionId}-${user.username}`.slice(0, 100),
    autoArchiveDuration: 60,
    type: ChannelType.PrivateThread,
    reason: "Coleta de prova - entrega de farm",
  });

  await thread.members.add(user.id);
  return thread;
}

async function collectProofImage({
  channel,
  user,
  submissionId,
  timeoutSeconds,
}) {
  const thread = await createPrivateThread(channel, user, submissionId);

  await thread.send(
    [
      `Olá <@${user.id}>.`,
      "Para concluir a entrega, envie a imagem da prova (inventário/farm).",
      `Você tem **${Math.floor(
        timeoutSeconds / 60
      )} minutos** para enviar **1 imagem**.`,
      "",
      "Após o envio, esta conversa será encerrada automaticamente.",
    ].join("\n")
  );

  const collector = thread.createMessageCollector({
    time: timeoutSeconds * 1000,
    filter: (m) => m.author.id === user.id && m.attachments.size > 0,
  });

  return await new Promise((resolve) => {
    collector.on("collect", async (m) => {
      const img = [...m.attachments.values()].find(isImageAttachment);
      if (!img) {
        await thread.send(
          "Recebi um anexo, mas não parece ser uma imagem válida. Envie uma imagem (png, jpg ou webp)."
        );
        return;
      }

      collector.stop("got_image");

      await thread.send(
        "Imagem recebida com sucesso.\nEsta conversa será apagada em **1 minuto**."
      );

      // ⏱ agenda exclusão da thread em 1 minuto
      setTimeout(async () => {
        try {
          await thread.delete("Entrega finalizada - limpeza automática");
        } catch (err) {
          // se já foi apagada ou sem permissão, ignora
        }
      }, 60_000);

      resolve({ thread, imageUrl: img.url });
    });

    collector.on("end", async (_c, reason) => {
      if (reason !== "got_image") {
        await thread.send(
          "Tempo encerrado.\nSe quiser, inicie uma nova entrega pelo botão no canal."
        );

        // também agenda exclusão se expirou
        setTimeout(async () => {
          try {
            await thread.delete("Tempo expirado - limpeza automática");
          } catch {}
        }, 60_000);

        resolve({ thread, imageUrl: null });
      }
    });
  });
}

module.exports = { collectProofImage };
