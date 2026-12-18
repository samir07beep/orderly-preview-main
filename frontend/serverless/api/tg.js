const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const readBody = (req) =>
  new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => { raw += c; });
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); } });
  });

module.exports = async (req, res) => {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST") { res.statusCode = 405; return res.end("{}"); }

  const token = process.env.TG_BOT_TOKEN;
  const chat = process.env.TG_CHAT_ID;
  const { text } = await readBody(req);

  if (!token || !chat) { res.statusCode = 200; return res.end(JSON.stringify({ ok: false, skipped: true })); }
  if (!text) { res.statusCode = 400; return res.end(JSON.stringify({ ok: false })); }

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text: esc(text).slice(0, 900), parse_mode: "HTML", disable_web_page_preview: true }),
    });
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: r.ok }));
  } catch {
    res.statusCode = 502;
    res.end(JSON.stringify({ ok: false }));
  }
};
