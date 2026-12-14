import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Navigate, useNavigate, useParams } from "react-router-dom";
import { Moon, Sun, Bell, LayoutGrid, Check, BellOff } from "lucide-react";
import { useStored } from "@/hooks/useTradePrefs";
import { LanguagePicker } from "@/components/site/LanguagePicker";
import { api } from "@/lib/api";
import { URLS } from "@/lib/links";
import { useTradeStream } from "@/hooks/useTradeStream";
import { PriceChart } from "@/components/trade/PriceChart";
import { OrderBook, RecentTrades } from "@/components/trade/BookAndTrades";
import { MarketHeader } from "@/components/trade/MarketHeader";
import { MarketList } from "@/components/trade/Markets";
import { ConnectCard, OrderForm, PositionsPanel } from "@/components/trade/OrderPanels";
import { WalletDialog } from "@/components/trade/WalletDialog";

export const DEFAULT_SYMBOL = "PERP_BTC_USDC";
const DESKTOP = "(min-width: 1024px)";
const useDesktop = (q = DESKTOP) => {
  const [on, setOn] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const h = (e) => setOn(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, [q]);
  return on;
};

export const LAYOUTS = [
  ["right", "Order entry on the right", ["chart book form", "pos pos form"], ["minmax(0,1fr)", "280px", "290px"]],
  ["left", "Order entry on the left", ["form chart book", "form pos pos"], ["290px", "minmax(0,1fr)", "280px"]],
  ["book-left", "Order book on the left", ["book chart form", "pos pos form"], ["280px", "minmax(0,1fr)", "290px"]],
];

const Pop = ({ open, children, testid, className = "w-[280px]" }) => (open
  ? <div data-pop className={`fixed right-2 top-12 z-50 max-w-[calc(100vw-16px)] rounded-lg border border-white/10 bg-[#1a1724] p-3 text-white shadow-2xl sm:absolute sm:right-0 sm:top-full sm:mt-2 ${className}`} data-testid={testid}>{children}</div>
  : null);

const NavIcons = ({ theme, setTheme, layout, setLayout, desktop }) => {
  const [open, setOpen] = useState(null);
  const ref = useRef(null);
  const close = () => setOpen(null);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => e.key === "Escape" && setOpen(null);
    const m = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(null); };
    document.addEventListener("keydown", k);
    document.addEventListener("mousedown", m);
    return () => { document.removeEventListener("keydown", k); document.removeEventListener("mousedown", m); };
  }, [open]);
  const btn = (k, I, label) => <button type="button" aria-label={label} aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)} data-testid={`trade-${k}-button`} className="rounded p-1.5 hover:bg-white/[0.06] hover:text-white"><I className="h-4 w-4" /></button>;
  return (
    <div className="relative flex items-center gap-1" ref={ref}>
      {desktop && btn("layout", LayoutGrid, "Layout")}
      {btn("bell", Bell, "Notifications")}
      <LanguagePicker testid="trade-lang" />
      <button type="button" aria-label="Toggle theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} data-testid="trade-theme-toggle" data-theme={theme} className="rounded p-1.5 hover:bg-white/[0.06] hover:text-white">{theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}</button>
      <Pop open={open === "bell"} testid="trade-notifications-panel">
        <p className="text-[14px] font-semibold">Notifications</p>
        <div className="flex flex-col items-center py-8 text-white/45" data-testid="trade-notifications-empty"><BellOff className="h-6 w-6" /><p className="mt-2 text-[13px]">No notifications</p></div>
      </Pop>
      <Pop open={open === "layout"} testid="trade-layout-panel">
        <p className="mb-2 text-[14px] font-semibold">Layout</p>
        {LAYOUTS.map(([k, l]) => <button key={k} type="button" onClick={() => { setLayout(k); close(); }} aria-pressed={layout === k} data-testid={`trade-layout-${k}`} className="flex w-full items-center justify-between rounded px-2 py-2 text-left text-[13px] hover:bg-white/[0.06]">{l}{layout === k && <Check className="h-3.5 w-3.5 text-[#9c75ff]" />}</button>)}
      </Pop>
    </div>
  );
};
const dec = (s) => Math.max(0, Math.round(-Math.log10(s || 0.01)));

const TopNav = ({ onConnect, icons }) => (
  <header className="flex h-12 items-center gap-6 border-b border-white/[0.06] px-4" data-testid="trade-topnav">
    <Link to="/" data-testid="trade-logo"><img src="/images/orderly-logo.svg" alt="Orderly" className="h-6" /></Link>
    <nav className="hidden items-center gap-5 text-[14px] md:flex">
      <NavLink to="/trade" data-testid="trade-nav-trade" className="border-b-2 border-[#9c75ff] py-3 text-white">Trade</NavLink>
      <Link to={URLS.vaults} data-testid="trade-nav-vaults" className="text-white/55 hover:text-white">Vaults</Link>
      <Link to="/dashboard" data-testid="trade-nav-markets" className="text-white/55 hover:text-white">Markets</Link>
      <button type="button" onClick={onConnect} data-testid="trade-nav-portfolio" className="text-white/55 hover:text-white">Portfolio</button>
      <Link to="/board" data-testid="trade-nav-leaderboard" className="text-white/55 hover:text-white">Leaderboard</Link>
    </nav>
    <div className="ml-auto flex items-center gap-3 text-white/55">
      {icons}
      <button type="button" onClick={onConnect} data-testid="trade-connect-wallet" className="rounded-md bg-[#6700ce] px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-[#7a1ae0]">Connect wallet</button>
    </div>
  </header>
);

const StatusBar = ({ status }) => (
  <footer className="flex h-8 items-center gap-4 border-t border-white/[0.06] px-4 text-[12px] text-white/50" data-testid="trade-statusbar">
    <span className="flex items-center gap-1.5" data-testid="stream-status" data-status={status}>
      <span className={`h-2 w-2 rounded-full ${status === "open" ? "bg-[#00b49e]" : "animate-pulse bg-[#f5b83d]"}`} />
      {status === "open" ? "Operational" : status === "reconnecting" ? "Reconnecting…" : "Connecting…"}
    </span>
    <span className="hidden sm:inline">View-only preview · orders &amp; wallets are mocked</span>
    <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer" className="ml-auto hover:text-white">Charts powered by TradingView</a>
  </footer>
);

const Tabs = ({ tabs, cur, set, testid }) => (
  <div className="flex gap-1 p-1.5" data-testid={testid}>
    {tabs.map(([k, l]) => <button key={k} type="button" onClick={() => set(k)} data-testid={`${testid}-${k}`} aria-pressed={cur === k} className={`rounded-md px-3 py-1.5 text-[13px] ${cur === k ? "bg-white/10 text-white" : "text-white/50 hover:text-white"}`}>{l}</button>)}
  </div>
);

const Panel = ({ children, className = "", testid }) => <section data-testid={testid} className={`min-h-0 overflow-hidden rounded-lg bg-[#14121c] ${className}`}>{children}</section>;

export default function Trade() {
  const { symbol = DEFAULT_SYMBOL } = useParams();
  const nav = useNavigate();
  const [markets, setMarkets] = useState(null);
  const [market, setMarket] = useState(null);
  const [info, setInfo] = useState(null);
  const [mErr, setMErr] = useState(false);
  const [wallet, setWallet] = useState(false);
  const [bookTab, setBookTab] = useState("book");
  const [mobileTab, setMobileTab] = useState("chart");
  const [tf, setTf] = useState("15m");
  const stream = useTradeStream(symbol);
  const desktop = useDesktop();
  const wide = useDesktop("(min-width: 1536px)");
  const [theme, setTheme] = useStored("orderly.trade.theme", "dark");
  const [layout, setLayout] = useStored("orderly.trade.layout", "right");
  const L = LAYOUTS.find((x) => x[0] === layout) || LAYOUTS[0];
  const gridStyle = {
    gridTemplateAreas: L[2].map((r) => `"${wide ? "mk " : ""}${r}"`).join(" "),
    gridTemplateColumns: [...(wide ? ["270px"] : []), ...L[3]].join(" "),
    gridTemplateRows: "minmax(0,1fr) 230px",
  };
  const known = !markets || markets.some((m) => m.symbol === symbol);

  useEffect(() => {
    let alive = true;
    const load = () => api.get("/markets").then((r) => alive && setMarkets(r.data.rows)).catch(() => {});
    load();
    const id = setInterval(load, 15000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  useEffect(() => {
    let alive = true;
    setMarket(null); setInfo(null); setMErr(false);
    const load = () => api.get(`/trade/market/${symbol}`).then((r) => { if (alive) { setMarket(r.data); setMErr(false); } }).catch(() => alive && setMErr(true));
    load();
    api.get(`/trade/info/${symbol}`).then((r) => alive && setInfo(r.data)).catch(() => {});
    const id = setInterval(load, 5000);
    return () => { alive = false; clearInterval(id); };
  }, [symbol]);

  if (!known) return <Navigate to={`/trade/${DEFAULT_SYMBOL}`} replace />;

  const base = market?.display || symbol.split("_")[1];
  const pick = (s) => nav(`/trade/${s}`);
  const precision = dec(info?.quote_tick);
  const mark = stream.live.mark ?? market?.mark_price;
  const err = mErr || stream.restErr;
  const connect = () => setWallet(true);
  const book = <OrderBook book={stream.book} tick={info?.quote_tick} baseTick={info?.base_tick} base={base} mark={mark} />;
  const trades = <RecentTrades trades={stream.trades} base={base} tick={info?.quote_tick} baseTick={info?.base_tick} />;
  const chart = <PriceChart symbol={symbol} display={base} watchKline={stream.watchKline} precision={info ? precision : undefined} tf={tf} setTf={setTf} theme={theme} />;

  return (
    <div className={`flex min-h-screen flex-col overflow-x-hidden bg-[#0b0a10] text-white lg:h-screen ${theme === "light" ? "trade-light" : ""}`} data-testid="trade-page" data-symbol={symbol} data-theme={theme} data-layout={L[0]}>
      <TopNav onConnect={connect} icons={<NavIcons theme={theme} setTheme={setTheme} layout={L[0]} setLayout={setLayout} desktop={desktop} />} />
      <div className="p-1.5"><MarketHeader markets={markets} symbol={symbol} market={market} live={stream.live} precision={precision} onPick={pick} error={err} /></div>

      {desktop ? (
      <div className="grid min-h-0 flex-1 gap-1.5 px-1.5 pb-1.5" style={gridStyle} data-testid="trade-desktop">
        {wide && <Panel className="[grid-area:mk]" testid="markets-panel"><p className="px-3 pt-3 text-[15px] font-semibold">Markets</p><MarketList markets={markets} current={symbol} onPick={pick} testid="side-markets" /></Panel>}
        <Panel className="[grid-area:chart]" testid="chart-panel">{chart}</Panel>
        <Panel className="flex flex-col [grid-area:book]" testid="book-panel">
          <Tabs tabs={[["book", "Order book"], ["trades", "Last trades"]]} cur={bookTab} set={setBookTab} testid="book-tabs" />
          <div className="min-h-0 flex-1">{bookTab === "book" ? book : trades}</div>
        </Panel>
        <Panel className="overflow-y-auto [grid-area:form]" testid="form-panel"><ConnectCard onConnect={connect} /><OrderForm base={base} mark={mark} maxLeverage={info?.max_leverage || 50} onRequireWallet={connect} /></Panel>
        <Panel className="[grid-area:pos]" testid="positions-desktop"><PositionsPanel onConnect={connect} /></Panel>
      </div>

      ) : (
      <div className="flex flex-col gap-1.5 px-1.5 pb-1.5" data-testid="trade-mobile">
        <Panel className="flex h-[440px] flex-col" testid="mobile-main-panel">
          <Tabs tabs={[["chart", "Chart"], ["book", "Order book"], ["trades", "Trades"]]} cur={mobileTab} set={setMobileTab} testid="mobile-tabs" />
          <div className="min-h-0 flex-1">{mobileTab === "chart" ? chart : mobileTab === "book" ? book : trades}</div>
        </Panel>
        <Panel testid="mobile-form-panel"><OrderForm base={base} mark={mark} maxLeverage={info?.max_leverage || 50} onRequireWallet={connect} /></Panel>
        <Panel className="h-[220px]" testid="mobile-positions"><PositionsPanel onConnect={connect} /></Panel>
      </div>
      )}

      <StatusBar status={stream.status} />
      <WalletDialog open={wallet} onOpenChange={setWallet} />
    </div>
  );
}
