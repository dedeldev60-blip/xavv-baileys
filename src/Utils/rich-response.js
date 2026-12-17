export async function sendRichResponse(
  sock,
  jid,
  content,
  options = {}
) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid');
  }

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan tidak valid');
  }

  let message;

  if (typeof content === 'string' && content.trim()) {
    message = { text: content };
  } else if (
    content &&
    typeof content === 'object' &&
    !Array.isArray(content)
  ) {
    message = content;
  } else {
    throw new TypeError('Content harus berupa teks atau objek pesan');
  }

  return sock.sendMessage(
    jid,
    message,
    options.sendOptions || {}
  );
}

export default sendRichResponse;
