const http = require('http');
http.createServer((req, res) => { res.end('NovaBot online'); }).listen(process.env.PORT || 10000);

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');

const REGLAS = `🩸 REGLAS | LEGADO CARMESÍ.\n\n⚜️ 01. No flamear: Si alguien no te agrada, ignóralo. Queremos que todos estén cómodos.\n\n⚜️ 02. 600 puntos semanales: Lo ideal son 600, pero si no puedes, con 300 está bien (3-4 partiditas). Somos flexibles, solo avisa a un admin.\n\n⚜️ 03. No +18: Hay menores en el gremio. Nada de contenido inapropiado.\n\n⚜️ 04. No acosar: Pregunta antes de escribir por privado. Respeta el espacio de los demás.\n\n⚜️ 05. No spam: Evita enviar enlaces o mensajes repetitivos sin autorización.\n\n⚜️ 06. El que lleva, se aguanta: Si vas a bromear, también acepta las bromas. Si no hay confianza, evita los insultos.\n\n⚜️ 07. No pelear en el chat: Si algo te molesta, habla con un administrador.\n\n━━━━━━━━━━━━━━━━━━\n🥀 LEGADO CARMESÍ\nRespeto, unión y lealtad.`;

const PUNTOS = `🩸 PUNTOS SEMANALES | LEGADO CARMESÍ\n\n⚜️ Meta ideal: 600 puntos por semana\n⚜️ Mínimo aceptable: 300 puntos (son como 3-4 partiditas)\n\nNo te estreses, somos flexibles. Si esta semana no puedes llegar ni a los 300, solo avísale a un admin antes de que se acabe la semana y no pasa nada.\n\n¿No sabes cuántos puntos llevas?\nEntra a Wild Rift > Gremio > Mi Gremio y ahí te sale tu marcador semanal.\n\n🥀 LEGADO CARMESÍ\nRespeto, unión y lealtad.`;

const ADMINS = `👑 ADMINS LEGADO CARMESÍ\n- Francisco\n- Fanny\n- Larissa\n- Lobo\n- Brandon\n- Abby`;

const MENU = `🤖 MENÚ NOVA - LEGADO CARMESÍ\n\n!reglas - Ver las reglas del gremio\n!puntos - Ver lo de los puntos semanales\n!admins - Ver a los admins\n\n🥀 Respeto, unión y lealtad.`;

const BIENVENIDA = `🩸 BIENVENID@ A LEGADO CARMESÍ 🥀\n\nHola, bienvenid@ al gremio de Wild Rift!\n\nPara no perderte, escribe en el chat:\n👉 !reglas para ver las reglas\n👉 !puntos para ver lo de los puntos semanales\n\nSi tienes dudas o no puedes hacer tus puntos esta semana, avísale a un admin:\n👑 Francisco, Fanny, Larissa, Lobo, Brandon y Abby\n\nRespeto, unión y lealtad. 🥀`;

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ logger: pino({ level: 'silent' }), auth: state, printQRInTerminal: false });

  if (!state.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode('528136002082');
        console.log('CODIGO PARA VINCULAR:', code);
      } catch (e) { console.log('Error codigo, reintenta:', e.message); }
    }, 5000);
  }

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, qr } = update;
    if (qr) qrcode.generate(qr, { small: true });
    if (connection === 'open') console.log('NovaBot conectado!');
    if (connection === 'close') {
      const shouldReconnect = update.lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) start();
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const texto = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').toLowerCase().trim();
    const jid = msg.key.remoteJid;
    if (texto === '!reglas') await sock.sendMessage(jid, { text: REGLAS }, { quoted: msg });
    if (texto === '!puntos') await sock.sendMessage(jid, { text: PUNTOS }, { quoted: msg });
    if (texto === '!admins') await sock.sendMessage(jid, { text: ADMINS }, { quoted: msg });
    if (texto === '!menu' || texto === '!ayuda') await sock.sendMessage(jid, { text: MENU }, { quoted: msg });
  });

  sock.ev.on('group-participants.update', async (update) => {
    if (update.action === 'add') {
      await sock.sendMessage(update.id, { text: BIENVENIDA });
    }
  });
}
start();
