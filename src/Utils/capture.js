import { smsg } from './smsg.js';

export function captureUnifiedResponse(sock, handler, options = {}) {
  if (!sock?.ev?.on || typeof handler !== 'function') {
    throw new TypeError('Socket atau handler tidak valid');
  }

  const event = options.event || 'messages.upsert';
  const messageType = options.type || 'notify';

  const listener = ({ messages = [], type } = {}) => {
    if (type !== messageType) return;

    for (const message of messages) {
      if (!message?.message) continue;
      if (options.ignoreFromMe !== false && message.key?.fromMe) continue;

      try {
        const response = smsg(sock, message);

        Promise.resolve(handler(response)).catch(error => {
          if (typeof options.onError === 'function') {
            options.onError(error, message);
          }
        });
      } catch (error) {
        if (typeof options.onError === 'function') {
          options.onError(error, message);
        }
      }
    }
  };

  sock.ev.on(event, listener);

  return function stopCapture() {
    if (typeof sock.ev.off === 'function') {
      sock.ev.off(event, listener);
    } else if (typeof sock.ev.removeListener === 'function') {
      sock.ev.removeListener(event, listener);
    }
  };
}

export default captureUnifiedResponse;
