export async function sendUnifiedResponse(sock, jid, content, options = {}) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid atau sendMessage tidak tersedia');
  }

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan harus berupa string');
  }

  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    throw new TypeError('Content harus berupa objek pesan');
  }

  return await sock.sendMessage(jid, content, options);
}

export default sendUnifiedResponse;
