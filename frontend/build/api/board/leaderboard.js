const { send, allow, getJson } = require("../_lib/http");

const DEX = (process.env.DEX_API_BASE || "https://dex-api.orderly.network").replace(/\/+$/, "");
const SORTS = new Set(["volume", "pnl", "fee"]);
const PERIODS = new Set(["today", "daily", "weekly", "30d", "90d"]);

const row = (x) => ({
  broker_id: x.brokerId || null,
  name: x.isAnonymous ? null : x.brokerName,
  is_anonymous: Boolean(x.isAnonymous) || !x.brokerId,
  description: x.isAnonymous ? null : x.description,
  dex_url: x.isAnonymous ? null : x.dexUrl,
  website_url: x.isAnonymous ? null : x.websiteUrl,
  x_link: x.isAnonymous ? null : x.xLink || null,
  telegram_link: x.isAnonymous ? null : x.telegramLink || null,
  discord_link: x.isAnonymous ? null : x.discordLink || null,
  logo_url: x.isAnonymous ? null : x.logo || x.primaryLogo || null,
  banner_url: x.isAnonymous ? null : x.banner || null,
  token: x.isAnonymous || !x.tokenAddress ? null : {
    address: x.tokenAddress, chain: x.tokenChain, symbol: x.tokenSymbol, name: x.tokenName,
    price: x.tokenPrice, market_cap: x.tokenMarketCap, image_url: x.tokenImageUrl,
  },
  total_volume: x.totalVolume, total_pnl: x.totalPnl, total_broker_fee: x.totalBrokerFee,
  total_fee: x.totalFee, last_updated: x.lastUpdated,
});

module.exports = async (req, res) => {
  if (!allow(req, res)) return;
  const q = new URL(req.url, "http://x").searchParams;
  const sort = SORTS.has(q.get("sort")) ? q.get("sort") : "volume";
  const period = PERIODS.has(q.get("period")) ? q.get("period") : "30d";
  const offset = Math.min(Math.max(parseInt(q.get("offset") || "0", 10) || 0, 0), 5000);
  const r = await getJson(`${DEX}/api/leaderboard?sort=${sort}&period=${period}&limit=20&offset=${offset}`, 60, 15000);
  if (!r.data) return send(res, 503, { message: "Leaderboard unavailable, please try again" }, 5);
  const items = (r.data.data || []).map(row);
  send(res, 200, {
    items, total: (r.data.meta || {}).total || items.length,
    sort, period, offset, limit: 20,
    source: r.stale ? "cached" : "live",
  }, 60);
};
