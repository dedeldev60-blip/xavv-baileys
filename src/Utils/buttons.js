function validate(sock, jid, text) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid');
  }

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan tidak valid');
  }

  if (typeof text !== 'string' || !text.trim()) {
    throw new TypeError('Teks pesan tidak boleh kosong');
  }
}

function createButton(name, params) {
  return {
    name,
    buttonParamsJson: JSON.stringify(params)
  };
}

async function sendNativeFlow(sock, jid, text, buttons, options = {}) {
  validate(sock, jid, text);

  if (!Array.isArray(buttons) || buttons.length === 0) {
    throw new TypeError('Buttons harus berupa array yang tidak kosong');
  }

  const interactive = {
    body: { text },
    nativeFlow: { buttons }
  };

  if (options.footer) {
    interactive.footer = { text: options.footer };
  }

  return sock.sendMessage(
    jid,
    { interactive },
    options.sendOptions || {}
  );
}

export async function sendQuickReplyButtons(
  sock, jid, text, buttons, options = {}
) {
  if (!Array.isArray(buttons)) {
    throw new TypeError('Buttons harus berupa array');
  }

  const nativeButtons = buttons.map(button => {
    if (!button?.id || !button?.text) {
      throw new TypeError('Setiap tombol membutuhkan id dan text');
    }

    return createButton('quick_reply', {
      display_text: button.text,
      id: button.id
    });
  });

  return sendNativeFlow(sock, jid, text, nativeButtons, options);
}

export async function sendUrlButton(
  sock, jid, text, label, url, options = {}
) {
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
    throw new TypeError('URL harus menggunakan HTTP atau HTTPS');
  }

  const button = createButton('cta_url', {
    display_text: label,
    url
  });

  return sendNativeFlow(sock, jid, text, [button], options);
}

export async function sendCallButton(
  sock, jid, text, label, phoneNumber, options = {}
) {
  if (typeof phoneNumber !== 'string' || !phoneNumber.trim()) {
    throw new TypeError('Nomor telepon tidak valid');
  }

  const button = createButton('cta_call', {
    display_text: label,
    phone_number: phoneNumber
  });

  return sendNativeFlow(sock, jid, text, [button], options);
}

export async function sendCopyButton(
  sock, jid, text, label, copyCode, options = {}
) {
  if (typeof copyCode !== 'string' || !copyCode.length) {
    throw new TypeError('Teks yang akan disalin tidak valid');
  }

  const button = createButton('cta_copy', {
    display_text: label,
    copy_code: copyCode
  });

  return sendNativeFlow(sock, jid, text, [button], options);
}
