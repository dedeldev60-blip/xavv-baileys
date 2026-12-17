import {
  extractMessageContent,
  getContentType,
  normalizeMessageContent,
  jidDecode,
  areJidsSameUser
} from '@whiskeysockets/baileys';

export function smsg(sock, message) {
  if (!message || typeof message !== 'object') {
    throw new TypeError('smsg membutuhkan objek pesan yang valid');
  }

  const key = message.key || {};
  const rawMessage = message.message || {};
  const content = normalizeMessageContent(rawMessage) || {};
  const extracted = extractMessageContent(content) || content;
  const type = getContentType(extracted);

  const remoteJid = key.remoteJid || '';
  const participant = key.participant || '';
  const sender = participant || remoteJid;

  const body =
    extracted.conversation ||
    extracted.extendedTextMessage?.text ||
    extracted.imageMessage?.caption ||
    extracted.videoMessage?.caption ||
    extracted.documentMessage?.caption ||
    extracted.buttonsResponseMessage?.selectedButtonId ||
    extracted.listResponseMessage?.singleSelectReply?.selectedRowId ||
    extracted.templateButtonReplyMessage?.selectedId ||
    '';

  const context =
    type && extracted[type] && typeof extracted[type] === 'object'
      ? extracted[type].contextInfo || {}
      : {};

  return {
    ...message,
    id: key.id || null,
    chat: remoteJid,
    sender,
    fromMe: Boolean(key.fromMe),
    isGroup: remoteJid.endsWith('@g.us'),
    isNewsletter: remoteJid.endsWith('@newsletter'),
    participant,
    pushName: message.pushName || '',
    message: extracted,
    mtype: type || null,
    msg: type ? extracted[type] : null,
    body,
    text: body,
    mentionedJid: context.mentionedJid || [],
    quoted: context.quotedMessage || null,
    isQuoted: Boolean(context.quotedMessage),
    isOwner: Boolean(
      sock?.user?.id &&
      areJidsSameUser(sender, sock.user.id)
    ),
    decodeJid(jid) {
      if (!jid) return jid;
      const decoded = jidDecode(jid);
      return decoded
        ? `${decoded.user}@${decoded.server}`
        : jid;
    }
  };
}

export default smsg;
