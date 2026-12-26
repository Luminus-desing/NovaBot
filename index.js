const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

client.on('qr', qr => {
  qrcode.generate(qr, { small: true });
  console.log('Escanea este QR');
});

client.on('ready', () => {
  console.log('NovaBot listo! - LEGADO CARMESI');
});

const REGLAS = `🩸 REGLAS | LEGADO CARMESÍ.

⚜️ 01. No flamear: Si alguien no te agrada, ignóralo. Queremos que todos estén cómodos.

⚜️ 02. 600 puntos semanales: Lo ideal son 600, pero si no puedes, con 300 está bien (3-4 partiditas). Somos flexibles, solo avisa a un admin.

⚜️ 03. No +18: Hay menores en el gremio. Nada de contenido inapropiado.

⚜️ 04. No acosar: Pregunta antes de escribir por privado. Respeta el espacio de los demás.

⚜️ 05. No spam: Evita enviar enlaces o mensajes repetitivos sin autorización.

⚜️ 06. El que lleva, se aguanta: Si vas a bromear, también acepta las bromas. Si no hay confianza, evita los insultos.

⚜️ 07. No pelear en el chat: Si algo te molesta, habla con un administrador.

━━━━━━━━━━━━━━━━━━
🥀 LEGADO CARMESÍ
Respeto, unión y lealtad.`;

const PUNTOS = `🩸 PUNTOS SEMANALES | LEGADO CARMESÍ

⚜️ Meta ideal: 600 puntos por semana
⚜️ Mínimo aceptable: 300 puntos (son como 3-4 partiditas)

No te estreses, somos flexibles. Si esta semana no puedes llegar ni a los 300, solo avísale a un admin antes de que se acabe la semana y no pasa nada.

¿No sabes cuántos puntos llevas?
Entra a Wild Rift > Gremio > Mi Gremio y ahí te sale tu marcador semanal.

🥀 LEGADO CARMESÍ
Respeto, unión y lealtad.`;

const ADMINS = `👑 ADMINS LEGADO CARMESÍ
- Francisco
- Fanny
- Larissa
- Lobo
- Brandon
- Abby`;

const MENU = `🤖 MENÚ NOVA - LEGADO CARMESÍ

!reglas - Ver las reglas del gremio
!puntos - Ver lo de los puntos semanales
!admins - Ver a los admins

🥀 Respeto, unión y lealtad.`;

client.on('message', async msg => {
  const texto = msg.body.toLowerCase().trim();
  if (texto === '!reglas') msg.reply(REGLAS);
  if (texto === '!puntos') msg.reply(PUNTOS);
  if (texto === '!admins') msg.reply(ADMINS);
  if (texto === '!menu' || texto === '!ayuda') msg.reply(MENU);
});

client.on('group_join', async (notification) => {
  const chat = await notification.getChat();
  const bienvenida = `🩸 BIENVENID@ A LEGADO CARMESÍ 🥀

Hola, bienvenid@ al gremio de Wild Rift!

Para no perderte, escribe en el chat:
👉 !reglas para ver las reglas
👉 !puntos para ver lo de los puntos semanales

Si tienes dudas o no puedes hacer tus puntos esta semana, avísale a un admin:
👑 Francisco, Fanny, Larissa, Lobo, Brandon y Abby

Respeto, unión y lealtad. 🥀`;
  chat.sendMessage(bienvenida);
});

client.initialize();
