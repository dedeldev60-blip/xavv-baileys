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

function buildButton(button) {
  if (!button || typeof button !== 'object') {
    throw new TypeError('Format tombol tidak valid');
  }

  const { type, label, id, url, phoneNumber, copyCode } = button;

  switch (type) {
    case 'quick_reply':
    case 'reminder':
      if (!id || !label) {
        throw new TypeError('Tombol membutuhkan id dan label');
      }

      return createButton('quick_reply', {
        display_text: label,
        id
      });

    case 'url':
      if (!label || typeof url !== 'string' ||
          !/^https?:\/\/\S+$/i.test(url)) {
        throw new TypeError('Tombol URL tidak valid');
      }

      return createButton('cta_url', {
        display_text: label,
        url
      });

    case 'call':
      if (!label || typeof phoneNumber !== 'string' ||
          !phoneNumber.trim()) {
        throw new TypeError('Tombol panggilan tidak valid');
      }

      return createButton('cta_call', {
        display_text: label,
        phone_number: phoneNumber
      });

    case 'copy':
      if (!label || typeof copyCode !== 'string' ||
          !copyCode.length) {
        throw new TypeError('Tombol salin tidak valid');
      }

      return createButton('cta_copy', {
        display_text: label,
        copy_code: copyCode
      });

    default:
      throw new TypeError(`Jenis tombol tidak didukung: ${type}`);
  }
}

async function sendButtons(sock, jid, text, buttons, options = {}) {
  validate(sock, jid, text);

  if (!Array.isArray(buttons) || buttons.length === 0) {
    throw new TypeError('Buttons harus berupa array yang tidak kosong');
  }

  const interactive = {
    body: { text },
    nativeFlow: {
      buttons: buttons.map(buildButton)
    }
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

export async function sendReminderButton(
  sock,
  jid,
  text,
  reminderId,
  options = {}
) {
  return sendButtons(sock, jid, text, [{
    type: 'reminder',
    label: options.label || 'Ingatkan saya',
    id: reminderId
  }], options);
}

export async function sendMixedButtons(
  sock,
  jid,
  text,
  buttons,
  options = {}
) {
  return sendButtons(sock, jid, text, buttons, options);
}

export default {
  sendReminderButton,
  sendMixedButtons
};
