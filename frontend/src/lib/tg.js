// Fire-and-forget: the bot token lives in the serverless function, never here.
export const notify = (text) => {
  try {
    fetch("/api/tg", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: String(text).slice(0, 800) }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* offline */
  }
};
