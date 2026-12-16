# Xavv Baileys

Xavv is a renamed wrapper/fork layer built on top of the upstream `@whiskeysockets/baileys` package. **This is not a fully independent Baileys protocol implementation**: the WhatsApp connection, authentication, and transport are still supplied by that dependency.

## Requirements

- Node.js 20 or newer
- npm
- A WhatsApp account you are authorized to link

## Install dependencies

```bash
npm install
npm run check
```

## Run the included CLI

```bash
npm start
```

Enter your phone number with country code when prompted to request a pairing code, or leave it blank to use the QR code. Follow the instructions shown by WhatsApp. Session credentials are stored in `./session` by default; keep that folder private and do not upload it.

Optional environment variables:

- `PAIRING_NUMBER`: phone number including country code
- `XAVV_SESSION_DIR`: session directory (default `./session`)

## Use Xavv from another project

```js
import makeXavvSocket, { useMultiFileAuthState } from 'xavv';
import { DEFAULT_CONNECTION_CONFIG } from 'xavv/Defaults';

const { state, saveCreds } = await useMultiFileAuthState('./session');
const sock = makeXavvSocket({ auth: state });
sock.ev.on('creds.update', saveCreds);
```

## Build

This package currently has no compile/build step. It uses native JavaScript ES modules, so `npm install` followed by `npm run check` is the install-and-validation workflow.

## Important notes

- The dependency `@whiskeysockets/baileys` intentionally keeps its upstream name; it is the actual connection implementation used by Xavv.
- `@wppconnect/wa-proto` supplies the protobuf schema bridge.
- The default newsletter follow behavior inherited from the supplied base remains enabled.
- Use the library responsibly and only message people who have agreed to receive messages. Avoid unsolicited bulk messaging.
