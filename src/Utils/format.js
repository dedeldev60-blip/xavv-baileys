function validateSocket(sock) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid');
  }
}

function validateJid(jid) {
  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan tidak valid');
  }
}

export async function sendList(sock, jid, items, options = {}) {
  validateSocket(sock);
  validateJid(jid);

  if (!Array.isArray(items) || items.length === 0) {
    throw new TypeError('Items harus berupa array yang tidak kosong');
  }

  const title = options.title || 'Daftar';
  const lines = items.map((item, index) => {
    const value = typeof item === 'object' && item !== null
      ? item.title ?? item.text ?? JSON.stringify(item)
      : String(item);

    return `${index + 1}. ${value}`;
  });

  const text = [title, '', ...lines].join('\n');

  return sock.sendMessage(jid, { text }, options.sendOptions || {});
}

export async function sendTable(sock, jid, rows, options = {}) {
  validateSocket(sock);
  validateJid(jid);

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new TypeError('Rows harus berupa array yang tidak kosong');
  }

  const headers = options.headers ||
    (Array.isArray(rows[0]) ? rows[0].map((_, i) => `Kolom ${i + 1}`) : Object.keys(rows[0]));

  if (!headers.length) {
    throw new TypeError('Header tabel tidak boleh kosong');
  }

  const data = rows.map(row =>
    Array.isArray(row)
      ? row
      : headers.map(header => row?.[header] ?? '')
  );

  const widths = headers.map((header, i) =>
    Math.max(
      String(header).length,
      ...data.map(row => String(row[i] ?? '').length)
    )
  );

  const formatRow = values =>
    '| ' + headers.map((_, i) =>
      String(values[i] ?? '').padEnd(widths[i])
    ).join(' | ') + ' |';

  const separator =
    '|-' + widths.map(width => '-'.repeat(width)).join('-|-') + '-|';

  const table = [
    formatRow(headers),
    separator,
    ...data.map(formatRow)
  ].join('\n');

  const text = [
    options.title || 'Tabel',
    '',
    '```',
    table,
    '```'
  ].join('\n');

  return sock.sendMessage(jid, { text }, options.sendOptions || {});
}

export async function sendCodeBlock(sock, jid, code, options = {}) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid');
  }

  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tujuan tidak valid');
  }

  if (typeof code !== 'string' || !code.length) {
    throw new TypeError('Kode harus berupa string');
  }

  const language = options.language || '';
  const text = `\`\`\`${language}\n${code}\n\`\`\``;

  return sock.sendMessage(
    jid,
    { text },
    options.sendOptions || {}
  );
}
