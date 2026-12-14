# Phase 5: View-only trading screen (/trade)
Version: phase-5. See ../overview.md (F-14). Builds on Phases 1–4.

Goal: a visitor opens /trade/PERP_BTC_USDC (default) and sees a faithful clone of the Orderly trading app (dex.orderly.network / demo.orderly.network) with live market data. Placing orders and connecting a wallet are MOCKED (they look real, but nothing executes).

Verified live data (public, no key):
- REST https://api.orderly.org: /v1/public/futures (all markets + ticker), /v1/public/futures/{symbol}, /v1/public/market_trades?symbol=&limit=, /v1/public/funding_rate_history?symbol=, /v1/public/info (tick/lot sizes), TradingView-style candles at /v1/tv/kline_history?symbol=&resolution=1m|5m|15m|1h|4h|1d|1w&from=&to= (also /tv/history).
- WebSocket wss://ws-evm.orderly.org/ws/stream/{any_account_id}: subscribe {"id","topic":"PERP_BTC_USDC@orderbook","event":"subscribe"} works with no auth (snapshot then updates). Also {symbol}@trade, {symbol}@ticker, {symbol}@kline_1m, etc. Reply to server "ping" with "pong". Connect from the browser directly, or relay via the backend if CORS/origin blocks it.

## Functional requirements
- REQ-101 [always] The system shall show the trading layout of the source: market header (symbol, mark, index, 24h change, 24h volume, open interest, funding rate and countdown), chart, order book, recent trades, order form, positions/orders panel.
- REQ-102 [always] The system shall render a candlestick chart from live kline data with timeframe options 1m, 5m, 15m, 1h, 4h, 1D, 1W.
- REQ-103 [event] When a visitor picks a timeframe, the system shall reload the chart at that resolution.
- REQ-104 [always] The system shall stream the order book (asks red, bids green, price/size/total, spread) live.
- REQ-105 [always] The system shall stream recent trades (price colored by side, size, time) live.
- REQ-106 [event] When a visitor opens the market selector and picks a market, the system shall switch every panel to that market and update the URL.
- REQ-107 [event] When a visitor types in the market selector search, the system shall filter markets by symbol.
- REQ-108 [unwanted] If the URL symbol does not exist, then the system shall redirect to PERP_BTC_USDC. (interpreted)
- REQ-109 [always] The system shall show the order form with Limit/Market tabs, Buy/Long and Sell/Short, price, quantity, a percentage slider, leverage and TP/SL like the source.
- REQ-110 [event] When a visitor clicks Buy/Long or Sell/Short, the system shall open the "Connect Wallet" dialog instead of placing an order. (MOCKED)
- REQ-111 [event] When a visitor clicks "Connect Wallet", the system shall show a wallet picker (MetaMask, WalletConnect, Coinbase Wallet, etc. as on the source). (MOCKED)
- REQ-112 [event] When a visitor picks a wallet, the system shall show "Demo mode: wallet connection is not available in this preview" and connect nothing. (MOCKED, interpreted)
- REQ-113 [always] The system shall show the positions/orders panel empty state "Connect wallet to view your positions" (or source copy).
- REQ-114 [unwanted] If the live stream disconnects, then the system shall reconnect automatically.
- REQ-115 [unwanted] If market data cannot load, then the system shall show "Market data unavailable, retrying…".
- REQ-116 [always] The system shall point "Start Trading", "Demo DEX", "Try it" and other trade links to /trade.
- REQ-117 [always] The system shall keep /api/openapi.json up to date.

## Quality requirements
```
Q-21 Tag: Data.Freshness
     Scale: seconds between orderbook updates while the market is active
     Meter: browser observe 30s
     Must: ≤5s   Plan: ≤1s
Q-22 Tag: Data.Accuracy
     Scale: % diff of shown mark price vs /v1/public/futures/{symbol}
     Meter: compare 3 times
     Must: <0.5%   Plan: <0.1%
Q-23 Tag: Trust.MockClarity
     Scale: any action that pretends a real order/wallet succeeded
     Meter: browser click every action
     Must: 0   Plan: 0
Q-24 Tag: Device.Responsive
     Scale: usable at 390px (stacked panels / tabs like the source mobile view), no page-level horizontal scroll
     Meter: browser
     Must: no h-scroll   Plan: source-like mobile layout
Q-25 Tag: Performance.Load
     Scale: ms to chart + orderbook visible
     Meter: browser 3 loads
     Must: 4000   Plan: 2000 (estimate)
```
