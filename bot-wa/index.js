const {
  default: makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  DisconnectReason
} = require("@whiskeysockets/baileys")

const cron = require("node-cron")

const PHONE = "628993169888"

async function start() {

  const { state, saveCreds } = await useMultiFileAuthState("./session")
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    auth: state,
    version,
    browser: ["Ubuntu", "Chrome", "20.0.0"]
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", (u) => {
    const { connection, lastDisconnect } = u

    if (connection === "open") {
      console.log("BOT CONNECTED")
    }

    if (connection === "close") {
      const ok = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      if (ok) start()
    }
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const m = messages[0]
    if (!m.message) return

    const text =
      m.message.conversation ||
      m.message.extendedTextMessage?.text ||
      ""

    const from = m.key.remoteJid

    if (text === "masuk") {
      await sock.sendMessage(from, {
        text: "✅ Absen MASUK: " + new Date().toLocaleString()
      })
    }

    if (text === "pulang") {
      await sock.sendMessage(from, {
        text: "🏠 Absen PULANG: " + new Date().toLocaleString()
      })
    }
  })

  cron.schedule("0 8 * * *", async () => {
    await sock.sendMessage(PHONE + "@s.whatsapp.net", {
      text: "⏰ Jangan lupa absen MASUK!"
    })
  })

  cron.schedule("0 17 * * *", async () => {
    await sock.sendMessage(PHONE + "@s.whatsapp.net", {
      text: "🏁 Jangan lupa absen PULANG!"
    })
  })
}

start()
