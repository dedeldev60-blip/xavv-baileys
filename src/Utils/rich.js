export async function sendRichMessage(sock, jid, text, options = {}) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid');
  }

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan tidak valid');
  }

  if (typeof text !== 'string' || !text.trim()) {
    throw new TypeError('Teks pesan tidak boleh kosong');
  }

  return sock.sendMessage(
    jid,
    { text },
    options
  );
}

export default sendRichMessage;
