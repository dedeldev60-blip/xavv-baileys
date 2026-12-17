export async function sendInteractiveMessage(
  sock,
  jid,
  interactive,
  options = {}
) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid');
  }

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan tidak valid');
  }

  if (!interactive || typeof interactive !== 'object') {
    throw new TypeError('Interactive options harus berupa objek');
  }

  const hasNativeFlow = Boolean(interactive.nativeFlow);
  const hasCarousel = Boolean(interactive.carousel);

  if (hasNativeFlow === hasCarousel) {
    throw new TypeError(
      'Isi tepat satu: nativeFlow atau carousel'
    );
  }

  return sock.sendMessage(
    jid,
    { interactive },
    options
  );
}

export default sendInteractiveMessage;
