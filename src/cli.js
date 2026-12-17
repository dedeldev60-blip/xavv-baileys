import * as baileys from '@whiskeysockets/baileys';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import qrcode from 'qrcode-terminal';
import {
  makeXavvSocket,
  useMultiFileAuthState,
  DisconnectReason,
  normalizePhoneNumber,
  isValidPhoneNumber
} from './index.js';
import {
  DEFAULT_CLI_CONFIG,
  XAVV_CREDIT
} from './Defaults/index.js';

const rl = readline.createInterface({ input, output });
const sessionDir = DEFAULT_CLI_CONFIG.sessionDir;
let pairingNumber = normalizePhoneNumber(process.env.PAIRING_NUMBER || '');
let reconnectTimer;
let reconnectAttempts = 0;
let stopping = false;
let pairingRequested = false;

const CYAN = '\x1b[36m';
const RESET = '\x1b[0m';

console.log(CYAN + `
__   __   ___   __   __   __
\\ \ / /  / _ \  \ \ / /  \ \ / /
 \ V /  / /_\ \  \ V /    \ V /
  | |   |  _  |   | |      | |
  |_|   |_| |_|   |_|      |_|

              XAVV BAILEYS
          WhatsApp Library Framework

          DEVELOPER : @xavv
          CREDIT    : ${XAVV_CREDIT}
          STATUS    : INITIALIZING

====================================================
` + RESET);

async function getPairingNumber() {
  if (pairingNumber) return pairingNumber;
  console.log('\nXavv login');
  console.log('Masukkan nomor dengan kode negara, contoh: 628xxxxxxxxxx.');
  console.log('Kosongkan untuk login menggunakan QR.\n');
  pairingNumber = normalizePhoneNumber(await rl.question('Nomor WhatsApp: '));
  return pairingNumber;
}

function scheduleReconnect() {
  if (stopping || reconnectTimer) return;

  const delay = Math.min(
    DEFAULT_CLI_CONFIG.reconnectDelayMs * (2 ** reconnectAttempts),
    30_000
  );

  reconnectAttempts += 1;
  console.log(`[Xavv] Mencoba reconnect dalam ${delay / 1000} detik...`);

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = undefined;

    try {
      await start();
    } catch (error) {
      console.error('[Xavv] Reconnect gagal:', error?.stack || error);
      scheduleReconnect();
    }
  }, delay);
}

async function start() {
  if (stopping) return;
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
  const sock = makeXavvSocket({ auth: state });
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !pairingNumber) {
      console.log('\nScan QR melalui WhatsApp > Perangkat tertaut > Tautkan perangkat:\n');
      qrcode.generate(qr, { small: true });
    }
    if (connection === 'connecting') console.log('[Xavv] Menghubungkan...');
    if (
      connection === 'connecting' &&
      pairingNumber &&
      !state.creds.registered &&
      !pairingRequested
    ) {
      if (!isValidPhoneNumber(pairingNumber)) {
        console.error('[Xavv] Nomor tidak valid. Gunakan 8–15 digit termasuk kode negara.');
        stopping = true;
        return;
      }

      pairingRequested = true;
      try {
        console.log('[Xavv] Menunggu koneksi WhatsApp siap...');
        await new Promise(resolve => setTimeout(resolve, 3000));

        if (stopping) return;

        const code = await sock.requestPairingCode(pairingNumber);
        console.log('\n================================');
        console.log(' XAVV PAIRING CODE:', code);
        console.log('================================');
        console.log('Masukkan kode melalui menu Perangkat tertaut di WhatsApp.');
      } catch (error) {
        pairingRequested = false;
        console.error('[Xavv] Gagal meminta pairing code:', error?.stack || error);
      }
    }
    if (connection === 'open') {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = undefined;
      reconnectAttempts = 0;
      console.log('[Xavv] Terhubung. Session:', sessionDir);
      console.log('[Xavv] ' + XAVV_CREDIT);
    }
    if (connection !== 'close' || stopping) return;

    const statusCode = lastDisconnect?.error?.output?.statusCode;
    const disconnectError = lastDisconnect?.error;

    console.log('[Xavv] Koneksi terputus:', statusCode ?? 'unknown');
    console.error('[Xavv] Detail:', disconnectError?.message || 'Tidak ada detail error');

    if (statusCode === DisconnectReason.loggedOut) {
      console.log('[Xavv] Session logout. Login ulang diperlukan.');
      stopping = true;
      return;
    }

    scheduleReconnect();
  });



  sock.ev.on('messages.upsert', ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const message of messages) {
      if (!message.message || message.key?.fromMe) continue;

      const jid = message.key?.remoteJid || 'unknown';
      const content = baileys.extractMessageContent(message.message);
      const messageType = baileys.getContentType(content);

      if (!messageType) {
        console.log(`[Pesan masuk] ${jid}: Tipe pesan tidak dikenal`);
        continue;
      }

      const data = content[messageType];
      const text = content.conversation
        ?? content.extendedTextMessage?.text
        ?? data?.caption
        ?? data?.text
        ?? '';

      console.log(`[Pesan masuk] ${jid}`);
      console.log(`Tipe: ${messageType}`);

      if (text) console.log(`Isi: ${text}`);

      switch (messageType) {
        case 'imageMessage':
        case 'videoMessage':
        case 'documentMessage':
          if (data?.fileName) console.log(`File: ${data.fileName}`);
          if (data?.mimetype) console.log(`MIME: ${data.mimetype}`);
          break;

        case 'audioMessage':
          console.log(`Voice note: ${Boolean(data?.ptt)}`);
          if (data?.mimetype) console.log(`MIME: ${data.mimetype}`);
          break;

        case 'stickerMessage':
          if (data?.mimetype) console.log(`MIME: ${data.mimetype}`);
          break;

        case 'locationMessage':
        case 'liveLocationMessage':
          console.log('Informasi lokasi diterima.');
          break;

        case 'contactMessage':
        case 'contactsArrayMessage':
          console.log('Informasi kontak diterima.');
          break;

        case 'reactionMessage':
          console.log(`Reaksi: ${data?.text || '(kosong)'}`);
          break;

        case 'pollCreationMessage':
        case 'pollCreationMessageV2':
        case 'pollCreationMessageV3':
          console.log('Pesan polling diterima.');
          break;

        default: {
          console.log('Konten pesan berhasil dikenali.');

          if (data && typeof data === 'object') {
            const fields = Object.keys(data);
            if (fields.length) {
              console.log(`Field tersedia: ${fields.join(', ')}`);
            }

            for (const key of [
              'title', 'caption', 'fileName', 'mimetype',
              'name', 'selectedDisplayText',
              'selectedButtonId', 'selectedRowId'
            ]) {
              const value = data[key];
              if (typeof value === 'string' && value.length) {
                console.log(`${key}: ${value}`);
              }
            }
          }

          break;
        }
      }
    }
  });
}

async function main() {
  const { state } = await useMultiFileAuthState(sessionDir);

  if (!state.creds.registered) {
    await getPairingNumber();
  } else {
    console.log('[Xavv] Session terdaftar ditemukan. Menggunakan session lama...');
  }

  rl.close();
  await start();
}

process.on('SIGINT', () => {
  stopping = true;
  if (reconnectTimer) clearTimeout(reconnectTimer);
  rl.close();
  process.exit(0);
});

main().catch((error) => {
  console.error('[Xavv] Startup error:', error?.message || error);
  stopping = true;
  rl.close();
  process.exitCode = 1;
});
