import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  isJidBroadcast,
  isJidStatusBroadcast,
} from '@whiskeysockets/baileys';
import axios from 'axios';
import express from 'express';
import pino from 'pino';
import qrcodeTerminal from 'qrcode-terminal';
import QRCode from 'qrcode';
import { existsSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const AUTH_DIR = join(__dirname, '../data/sessions/baileys_auth');
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';
const PORT = parseInt(process.env.PORT || '3001');

const logger = pino({ level: 'warn' });

if (!existsSync(AUTH_DIR)) mkdirSync(AUTH_DIR, { recursive: true });

// ─── Express Server ────────────────────────────────────────────────────────────
const app = express();
app.use(express.json());

let sock = null;

app.get('/health', (req, res) => res.json({ status: 'ok', connected: sock !== null }));

app.post('/api/send', async (req, res) => {
  const { to, text } = req.body;
  if (!sock) return res.status(503).json({ error: 'WhatsApp not connected' });
  try {
    const jid = to.includes('@') ? to : `${to}@s.whatsapp.net`;
    await sock.sendMessage(jid, { text });
    res.json({ success: true });
  } catch (err) {
    console.error('Send error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reconnect', async (req, res) => {
  res.json({ message: 'Reconnecting...' });
  startWhatsApp();
});

// ─── Backend Notification Helpers ──────────────────────────────────────────────
async function notifyBackend(path, data) {
  try {
    await axios.post(`${BACKEND_URL}${path}`, data, { timeout: 10000 });
  } catch (err) {
    console.warn(`Failed to notify backend [${path}]:`, err.message);
  }
}

async function sendQR(qr) {
  qrcodeTerminal.generate(qr, { small: true });
  try {
    const qrDataUrl = await QRCode.toDataURL(qr, { errorCorrectionLevel: 'H', width: 400 });
    await notifyBackend('/api/whatsapp/event', { type: 'qr', qr: qrDataUrl });
  } catch (err) {
    console.error('QR generation error:', err.message);
  }
}

// ─── WhatsApp Connection ────────────────────────────────────────────────────────
async function startWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();
  console.log(`Using Baileys v${version.join('.')}`);

  await notifyBackend('/api/whatsapp/event', { type: 'connecting' });

  sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    logger,
    printQRInTerminal: false,
    browser: ['WhatsApp AI Hub', 'Desktop', '1.0.0'],
    syncFullHistory: false,
    markOnlineOnConnect: true,
    connectTimeoutMs: 60000,
    keepAliveIntervalMs: 30000,
    retryRequestDelayMs: 250,
    fireInitQueries: false,
    generateHighQualityLinkPreview: false,
  });

  // ─── Connection Updates ──────────────────────────────────────────────────────
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log('\n📱 Scan this QR code with WhatsApp:\n');
      await sendQR(qr);
    }

    if (connection === 'open') {
      const me = sock.user;
      console.log('✅ WhatsApp connected:', me?.id);
      await notifyBackend('/api/whatsapp/event', {
        type: 'connected',
        phoneNumber: me?.id?.replace(/:.*@/, '@') || '',
        profileName: me?.name || '',
        profilePicture: '',
      });
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.log('❌ Disconnected. Reconnect:', shouldReconnect, '| Code:', statusCode);

      await notifyBackend('/api/whatsapp/event', { type: 'disconnected' });

      if (shouldReconnect) {
        console.log('🔄 Reconnecting in 5 seconds...');
        setTimeout(startWhatsApp, 5000);
      } else {
        console.log('🚫 Logged out. Delete auth folder and restart to reconnect.');
        sock = null;
      }
    }
  });

  // ─── Save Credentials ────────────────────────────────────────────────────────
  sock.ev.on('creds.update', saveCreds);

  // ─── Incoming Messages ───────────────────────────────────────────────────────
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    console.log(`📩 Received messages.upsert event (type: ${type}), count: ${messages.length}`);
    if (type !== 'notify') return;

    for (const msg of messages) {
      console.log(`💬 Processing message JID: ${msg.key.remoteJid}, fromMe: ${msg.key.fromMe}`);
      if (msg.key.fromMe) continue;
      if (isJidBroadcast(msg.key.remoteJid) || isJidStatusBroadcast(msg.key.remoteJid)) continue;

      try {
        const from = msg.key.remoteJid;
        const isGroup = from.endsWith('@g.us');
        const pushName = msg.pushName || '';
        const messageId = msg.key.id;
        const timestamp = msg.messageTimestamp;

        let type = 'text';
        let content = '';
        let mediaUrl = null;
        let mediaType = null;
        let mimeType = null;

        let msgContent = msg.message;
        if (!msgContent) continue;

        // Unwrap common wrapper messages (ephemeral, view-once, etc.)
        if (msgContent.ephemeralMessage) {
          msgContent = msgContent.ephemeralMessage.message;
        }
        if (msgContent.viewOnceMessage) {
          msgContent = msgContent.viewOnceMessage.message;
        }
        if (msgContent.viewOnceMessageV2) {
          msgContent = msgContent.viewOnceMessageV2.message;
        }
        if (msgContent.documentWithCaptionMessage) {
          msgContent = msgContent.documentWithCaptionMessage.message;
        }
        if (!msgContent) continue;

        if (msgContent.conversation) {
          content = msgContent.conversation;
          type = 'text';
        } else if (msgContent.extendedTextMessage) {
          content = msgContent.extendedTextMessage.text;
          type = 'text';
        } else if (msgContent.imageMessage) {
          content = msgContent.imageMessage.caption || '[Image]';
          type = 'image';
          mimeType = msgContent.imageMessage.mimetype;
        } else if (msgContent.audioMessage || msgContent.pttMessage) {
          content = '[Voice Message]';
          type = 'voice';
          mimeType = msgContent.audioMessage?.mimetype || 'audio/ogg';
        } else if (msgContent.documentMessage) {
          content = msgContent.documentMessage.fileName || '[Document]';
          type = 'document';
          mimeType = msgContent.documentMessage.mimetype;
        } else if (msgContent.videoMessage) {
          content = msgContent.videoMessage.caption || '[Video]';
          type = 'video';
        } else if (msgContent.stickerMessage) {
          content = '[Sticker]';
          type = 'sticker';
        } else {
          continue;
        }

        const phoneNumber = from.replace('@s.whatsapp.net', '').replace('@g.us', '');
        const sessionId = isGroup ? from.replace('@g.us', '') : phoneNumber;

        await notifyBackend('/api/whatsapp/message', {
          type,
          from: phoneNumber,
          sessionId,
          messageId,
          content,
          mediaUrl,
          mediaType,
          mimeType,
          pushName,
          isGroup,
          groupId: isGroup ? from : null,
          timestamp,
        });

      } catch (err) {
        console.error('Error processing message:', err.message);
      }
    }
  });
}

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 WhatsApp Service running on port ${PORT}`);
  console.log(`🔗 Backend URL: ${BACKEND_URL}`);
  startWhatsApp();
});
