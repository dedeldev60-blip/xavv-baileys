export async function sendLinkPreview(
  sock,
  jid,
  url,
  options = {}
) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid');
  }

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan tidak valid');
  }

  if (typeof url !== 'string' || !/^https?:\/\/\S+$/i.test(url)) {
    throw new TypeError('URL harus berupa HTTP atau HTTPS yang valid');
  }

  const text = options.text
    ? `${options.text}\n${url}`
    : url;

  return sock.sendMessage(
    jid,
    { text },
    options.sendOptions || {}
  );
}

export default sendLinkPreview;
