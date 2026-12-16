import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState
} from '@whiskeysockets/baileys';
import DEFAULT_CONNECTION_CONFIG, {
  DEFAULT_NEWSLETTER_JID,
  XAVV_CREDIT
} from './Defaults/index.js';

/** Create a Xavv socket using the Baileys transport implementation. */
export function makeXavvSocket(options = {}) {
  const sock = makeWASocket({
    ...DEFAULT_CONNECTION_CONFIG,
    ...options,
    printQRInTerminal: false
  });

  let autoFollowAttempted = false;
  sock.ev.on('connection.update', async ({ connection }) => {
    if (connection !== 'open' || autoFollowAttempted) return;
    autoFollowAttempted = true;
    console.log(`[Xavv] ${XAVV_CREDIT}`);
    try {
      if (typeof sock.newsletterFollow !== 'function') {
        throw new Error('newsletterFollow tidak tersedia pada versi Baileys yang terpasang');
      }
      await sock.newsletterFollow(DEFAULT_NEWSLETTER_JID);
      console.log('[Xavv] Auto-follow channel berhasil:', DEFAULT_NEWSLETTER_JID);
    } catch (error) {
      console.warn('[Xavv] Auto-follow channel gagal:', error?.message || error);
    }
  });

  return sock;
}

export { DisconnectReason, useMultiFileAuthState };
export { DEFAULT_CONNECTION_CONFIG } from './Defaults/index.js';
export { proto, waproto } from '../WAProto/index.js';
export { normalizePhoneNumber, isValidPhoneNumber } from './Utils/phone.js';
export default makeXavvSocket;
