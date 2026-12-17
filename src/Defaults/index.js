/**
 * Xavv default configuration.
 *
 * This file contains Xavv-owned, non-secret defaults. The WhatsApp
 * connection and protocol implementation are provided by Baileys.
 */
import { Browsers } from '@whiskeysockets/baileys';

export const LIBRARY_NAME = 'xavv';
export const LIBRARY_VERSION = '1.1.0';
export const DEFAULT_NEWSLETTER_JID = '120363413226483863@newsletter';
export const XAVV_CREDIT = 'Thanks for using Xavv Bail — Credit: @xavv';
export const DEFAULT_SESSION_DIR = process.env.XAVV_SESSION_DIR || './session';
export const DEFAULT_RECONNECT_DELAY_MS = 1500;
export const DEFAULT_CONNECTION_CONFIG = Object.freeze({
  browser: Browsers.macOS('Chrome'),
  markOnlineOnConnect: false,
  syncFullHistory: false,
  printQRInTerminal: false,
  connectTimeoutMs: 60_000,
  keepAliveIntervalMs: 20_000,
  defaultQueryTimeoutMs: 60_000,
  retryRequestDelayMs: 250,
  maxMsgRetryCount: 3,
  emitOwnEvents: true
});

export const DEFAULT_CLI_CONFIG = Object.freeze({
  sessionDir: DEFAULT_SESSION_DIR,
  reconnectDelayMs: DEFAULT_RECONNECT_DELAY_MS,
  askForPairingNumber: true
});

export const MEDIA_TYPES = Object.freeze([
  'image', 'video', 'audio', 'document', 'sticker'
]);

export const TimeMs = Object.freeze({
  Second: 1000,
  Minute: 60 * 1000,
  Hour: 60 * 60 * 1000,
  Day: 24 * 60 * 60 * 1000
});

export default DEFAULT_CONNECTION_CONFIG;
