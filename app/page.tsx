"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  BarChart3,
  Shield,
  Heart,
  Quote,
} from "lucide-react";
import { quotes, type GuruQuote } from "@/lib/quotes";
import LoginModal from "@/components/login-modal";

/* ── Types ── */
interface StockPrice {
  ticker: string;
  price: number;
  change: number;
  changePercent: number;
}
interface CryptoPrice {
  id: string;
  symbol: string;
  price_usd: number;
  change_24h: number;
}
interface GoldPrice {
  buy: number;
  sell: number;
  change: number;
}
interface PriceData {
  stocks: StockPrice[];
  crypto: CryptoPrice[];
  gold: GoldPrice;
}
interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
}

/* ── Helpers ── */
function fmtUSD(n: number) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtTHB(n: number) {
  return "฿" + n.toLocaleString("th-TH", { minimumFractionDigits: 0 });
}

/* Bar Sparkline */
function BarSparkline({ positive }: { positive: boolean }) {
  const bars = useMemo(() => {
    const b: number[] = [];
    let v = 40;
    for (let i = 0; i < 7; i++) {
      v += (Math.random() - (positive ? 0.3 : 0.7)) * 20;
      v = Math.max(15, Math.min(100, v));
      b.push(v);
    }
    return b;
  }, [positive]);
  const color = positive ? "bg-gold" : "bg-red-500";
  const colorDim = positive ? "bg-gold/20" : "bg-red-500/20";
  return (
    <div className="h-12 w-full mt-4 flex items-end gap-[2px]">
      {bars.map((h, i) => (
        <div
          key={i}
          className={`${i === bars.length - 1 ? color : colorDim} w-full rounded-t-sm`}
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════ */
export default function HomePage() {
  const [prices, setPrices] = useState<PriceData | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quoteFade, setQuoteFade] = useState(true);
  const [quotePaused, setQuotePaused] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    const [priceRes, newsRes] = await Promise.all([
      fetch("/api/prices").then((r) => r.json()).catch(() => null),
      fetch("/api/news").then((r) => r.json()).catch(() => []),
    ]);
    if (priceRes) setPrices(priceRes);
    setNews(newsRes);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
    const iv = setInterval(fetchAll, 60_000);
    return () => clearInterval(iv);
  }, []);

  // Auto-slide quotes every 8 seconds (pauses on hover)
  useEffect(() => {
    if (quotePaused) return;
    const iv = setInterval(() => {
      setQuoteFade(false);
      setTimeout(() => {
        setQuoteIdx((prev) => (prev + 1) % quotes.length);
        setQuoteFade(true);
      }, 400);
    }, 8000);
    return () => clearInterval(iv);
  }, [quotePaused]);

  /* All assets for ticker tape */
  const tickerItems = useMemo(() => {
    if (!prices) return [];
    const items: { label: string; price: string; pct: number }[] = [];
    prices.stocks.forEach((s) => items.push({ label: s.ticker, price: fmtUSD(s.price), pct: s.changePercent }));
    prices.crypto.forEach((c) => items.push({ label: c.symbol, price: fmtUSD(c.price_usd), pct: c.change_24h }));
    if (prices.gold.buy > 0) items.push({ label: "GOLD", price: fmtTHB(prices.gold.buy), pct: prices.gold.change });
    return items;
  }, [prices]);

  return (
    <div className="landing-dark min-h-screen">
      {/* ── Login Modal ── */}
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}

      {/* ── Nav ── */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-[#131313]/60 border-b border-[#4e4636]/10">
        <div className="flex justify-between items-center max-w-7xl mx-auto px-6 py-4">
          <span className="text-2xl font-bold tracking-tighter text-zinc-50 font-headline">
            Wealth Diary
          </span>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#markets" className="text-gold font-bold border-b-2 border-gold pb-1 text-sm">Markets</a>
            <a href="#features" className="text-zinc-400 hover:text-zinc-100 transition-colors text-sm">Features</a>
            <a href="#news" className="text-zinc-400 hover:text-zinc-100 transition-colors text-sm">News</a>
          </div>
          <button
            onClick={() => setShowLogin(true)}
            className="bg-gold text-[#402d00] px-5 py-2 rounded-lg font-bold text-sm hover:bg-gold-dim transition-colors"
          >
            Login to Diary
          </button>
        </div>
      </nav>

      <main className="pt-24">
        {/* ── Hero ── */}
        <section className="relative min-h-[700px] flex items-center px-6 overflow-hidden">
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left */}
            <div className="lg:col-span-7 z-10">
              <span className="inline-block px-3 py-1 bg-surface-high text-gold text-[10px] tracking-[0.2em] uppercase font-bold mb-6 rounded-sm border border-[#4e4636]/20">
                Institutional Grade Intelligence
              </span>
              <h1 className="text-5xl lg:text-7xl font-extrabold font-headline tracking-tighter leading-[0.9] text-[#e5e2e1] mb-6">
                Sovereign Wealth <br />
                <span className="text-gold italic font-light">Management.</span>
              </h1>
              <p className="text-[#d2c5b1] text-lg max-w-xl mb-10 leading-relaxed font-light">
                บันทึกทุกก้าวของการสร้างความมั่งคั่ง — ติดตามหุ้น, Crypto, ทองคำ
                และสินทรัพย์ทั้งหมดผ่าน Private Wealth Dashboard ของคุณ
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => setShowLogin(true)}
                  className="gold-gradient text-[#402d00] font-bold px-8 py-4 rounded-xl flex items-center gap-2 hover:scale-105 transition-transform"
                >
                  Join the Diary <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#markets"
                  className="border border-gold-dark/40 text-gold-dim px-8 py-4 rounded-xl hover:bg-[#2a2a2a] transition-colors"
                >
                  Explore Assets
                </a>
              </div>
            </div>

            {/* Right — Dashboard Teaser */}
            <div className="lg:col-span-5 relative">
              <div className="glass-panel p-8 rounded-3xl border border-[#4e4636]/10 gold-border-glow relative z-10">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <p className="text-[10px] text-[#d2c5b1] uppercase tracking-widest mb-1">Portfolio Watchlist</p>
                    <h2 className="text-3xl font-headline font-bold text-[#e5e2e1]">
                      {prices ? `${prices.stocks.length + prices.crypto.length} Assets` : "Loading..."}
                    </h2>
                  </div>
                  <span className="flex items-center gap-1 text-gold text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
                    LIVE
                  </span>
                </div>
                <div className="space-y-3">
                  {prices?.stocks.slice(0, 3).map((s) => (
                    <div key={s.ticker} className="flex justify-between items-center p-3 bg-[#0e0e0e]/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#0e0e0e] flex items-center justify-center text-gold font-bold text-xs">
                          {s.ticker.slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#e5e2e1]">{s.ticker}</p>
                          <p className="text-[10px] text-[#d2c5b1]">US Stock</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-headline font-bold text-[#e5e2e1]">{fmtUSD(s.price)}</p>
                        <p className={`text-[10px] font-bold ${s.changePercent >= 0 ? "text-gold" : "text-red-400"}`}>
                          {s.changePercent >= 0 ? "+" : ""}{s.changePercent.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Decorative glows */}
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-gold/10 rounded-full blur-[100px]" />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px]" />
            </div>
          </div>
        </section>

        {/* ── GURU Quotes Carousel ── */}
        <section className="max-w-5xl mx-auto px-6 py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Quote className="w-4 h-4 text-gold" />
                <span className="text-[10px] font-bold tracking-[0.3em] text-gold uppercase">Wisdom from the Greats</span>
              </div>
              <h3 className="text-2xl font-bold font-headline text-[#e5e2e1]">
                Guru Quotes
              </h3>
            </div>
            <div className="flex items-center gap-4">
              {/* Pause indicator */}
              {quotePaused && (
                <span className="text-[10px] text-gold/60 uppercase tracking-widest font-bold">Paused</span>
              )}
              {/* Dots */}
              <div className="flex gap-1.5 items-center">
                {quotes.slice(0, 10).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setQuoteFade(false); setTimeout(() => { setQuoteIdx(i); setQuoteFade(true); }, 200); }}
                    className={`rounded-full transition-all duration-300 ${
                      quoteIdx % 10 === i ? "bg-gold w-5 h-2" : "bg-[#4e4636] w-2 h-2 hover:bg-[#9a8f7d]"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div
            className="relative bg-[#1c1b1b] rounded-3xl border border-[#4e4636]/15 overflow-hidden cursor-default"
            onMouseEnter={() => setQuotePaused(true)}
            onMouseLeave={() => setQuotePaused(false)}
          >
            <div className={`relative transition-all duration-500 ${quoteFade ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"}`}>
              <div className="flex flex-col md:flex-row items-stretch min-h-[260px]">
                {/* GURU Photo / Avatar Panel */}
                <div className={`md:w-56 lg:w-64 shrink-0 relative bg-gradient-to-br ${quotes[quoteIdx].gradient} overflow-hidden`}>
                  {/* Real photo if available */}
                  {quotes[quoteIdx].image && (
                    <img
                      src={quotes[quoteIdx].image!}
                      alt={quotes[quoteIdx].author}
                      className="absolute inset-0 w-full h-full object-cover object-top"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  )}
                  {/* Dark overlay on photo for readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
                  {/* Fallback initials (shows through if no photo) */}
                  {!quotes[quoteIdx].image && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-7xl font-headline font-extrabold text-white/15">
                        {quotes[quoteIdx].emoji}
                      </span>
                    </div>
                  )}
                  {/* Author name overlay at bottom */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 relative z-10">
                    <p className="text-white font-bold font-headline text-sm drop-shadow-lg">{quotes[quoteIdx].author}</p>
                    <p className="text-white/60 text-[10px] mt-0.5">{quotes[quoteIdx].title}</p>
                  </div>
                  {/* Edge fade into content area */}
                  <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#1c1b1b] to-transparent hidden md:block" />
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#1c1b1b] to-transparent md:hidden" />
                </div>

                {/* Quote Content */}
                <div className="flex-1 p-8 md:p-10 lg:p-12 flex flex-col justify-center relative">
                  <Quote className="absolute top-8 right-8 w-24 h-24 text-gold/[0.03]" />
                  <p className="text-lg md:text-xl lg:text-2xl font-light text-[#e5e2e1] italic leading-relaxed mb-4 relative">
                    &ldquo;{quotes[quoteIdx].text}&rdquo;
                  </p>
                  <p className="text-sm text-gold/50 font-light leading-relaxed">
                    {quotes[quoteIdx].textTH}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Global Market Pulse ── */}
        <section id="markets" className="py-16 border-y border-[#4e4636]/10 bg-[#0e0e0e]">
          <div className="max-w-7xl mx-auto px-6 mb-10 flex justify-between items-end">
            <div>
              <h3 className="text-2xl font-headline font-bold text-[#e5e2e1]">Global Market Pulse</h3>
              <p className="text-[#d2c5b1] text-sm font-light">ดัชนีตลาดโลกและสินทรัพย์หลัก</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] text-[#d2c5b1] uppercase tracking-widest">Market Status</p>
                <div className="flex items-center gap-2 text-gold font-bold text-sm">
                  <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
                  LIVE FEED
                </div>
              </div>
              <button
                onClick={fetchAll}
                disabled={loading}
                className="p-2.5 rounded-xl hover:bg-[#2a2a2a] text-[#d2c5b1] transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Ticker tape */}
          {tickerItems.length > 0 && (
            <div className="overflow-hidden mb-10 border-y border-[#4e4636]/10 bg-[#131313]">
              <div className="flex animate-marquee whitespace-nowrap py-3">
                {[...tickerItems, ...tickerItems].map((item, i) => (
                  <span key={i} className="mx-6 text-xs font-mono flex items-center gap-2">
                    <span className="font-bold text-[#d2c5b1]">{item.label}</span>
                    <span className="text-[#e5e2e1]">{item.price}</span>
                    <span className={item.pct >= 0 ? "text-gold" : "text-red-400"}>
                      {item.pct >= 0 ? "+" : ""}{item.pct.toFixed(2)}%
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Asset Grid */}
          <div className="max-w-7xl mx-auto px-6">
            {loading && !prices ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-[#2a2a2a] p-6 rounded-xl animate-pulse">
                    <div className="h-4 bg-[#353534] rounded w-16 mb-4" />
                    <div className="h-6 bg-[#353534] rounded w-24 mb-2" />
                    <div className="h-12 bg-[#353534] rounded mt-4" />
                  </div>
                ))}
              </div>
            ) : prices ? (
              <>
                {/* US Stocks */}
                <p className="text-[10px] text-[#d2c5b1] uppercase tracking-widest mb-4 font-bold">US Stocks</p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
                  {prices.stocks.map((s) => (
                    <div
                      key={s.ticker}
                      className="bg-[#2a2a2a] p-5 rounded-xl border border-[#4e4636]/5 hover:border-gold/20 transition-all group"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <p className="text-xs font-bold font-headline text-[#e5e2e1]">{s.ticker}</p>
                          <p className="text-[10px] text-[#d2c5b1]">US Stock</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-[#e5e2e1]">{fmtUSD(s.price)}</p>
                          <p className={`text-[10px] font-bold ${s.changePercent >= 0 ? "text-gold" : "text-red-400"}`}>
                            {s.changePercent >= 0 ? "+" : ""}{s.changePercent.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                      <BarSparkline positive={s.changePercent >= 0} />
                    </div>
                  ))}
                </div>

                {/* Crypto + Gold */}
                <p className="text-[10px] text-[#d2c5b1] uppercase tracking-widest mb-4 font-bold">Crypto & Gold</p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {prices.crypto.map((c) => (
                    <div
                      key={c.symbol}
                      className="bg-[#2a2a2a] p-5 rounded-xl border border-[#4e4636]/5 hover:border-gold/20 transition-all"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <p className="text-xs font-bold font-headline text-[#e5e2e1]">{c.symbol}</p>
                          <p className="text-[10px] text-[#d2c5b1]">Crypto</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-[#e5e2e1]">{fmtUSD(c.price_usd)}</p>
                          <p className={`text-[10px] font-bold ${c.change_24h >= 0 ? "text-gold" : "text-red-400"}`}>
                            {c.change_24h >= 0 ? "+" : ""}{c.change_24h.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                      <BarSparkline positive={c.change_24h >= 0} />
                    </div>
                  ))}
                  {prices.gold.buy > 0 && (
                    <div className="bg-[#2a2a2a] p-5 rounded-xl border border-[#4e4636]/5 hover:border-gold/20 transition-all">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <p className="text-xs font-bold font-headline text-[#e5e2e1]">GOLD</p>
                          <p className="text-[10px] text-[#d2c5b1]">ทองคำไทย</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-[#e5e2e1]">{fmtTHB(prices.gold.buy)}</p>
                          {prices.gold.change !== 0 && (
                            <p className={`text-[10px] font-bold ${prices.gold.change >= 0 ? "text-gold" : "text-red-400"}`}>
                              {prices.gold.change >= 0 ? "+" : ""}{prices.gold.change.toFixed(2)}%
                            </p>
                          )}
                        </div>
                      </div>
                      <BarSparkline positive={prices.gold.change >= 0} />
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </section>

        {/* ── News Feed ── */}
        {news.length > 0 && (
          <section id="news" className="py-16 max-w-7xl mx-auto px-6">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h3 className="text-2xl font-headline font-bold text-[#e5e2e1]">Market Intelligence</h3>
                <p className="text-[#d2c5b1] text-sm font-light">ข่าวการเงินวันนี้จากตลาดโลก</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {news.map((item, i) => (
                <a
                  key={i}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#201f1f] rounded-xl border border-[#4e4636]/10 p-6 hover:border-gold/20 hover:bg-[#2a2a2a] transition-all group block"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <h4 className="text-sm font-semibold text-[#e5e2e1] leading-snug group-hover:text-gold transition-colors line-clamp-2">
                      {item.title}
                    </h4>
                    <ArrowUpRight className="w-4 h-4 text-[#4e4636] group-hover:text-gold shrink-0 mt-0.5 transition-colors" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-gold bg-gold/10 px-2 py-0.5 rounded">
                      {item.source}
                    </span>
                    {item.pubDate && (
                      <span className="text-[10px] text-[#d2c5b1]">
                        {new Date(item.pubDate).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}
                      </span>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* ── Features Bento Grid ── */}
        <section id="features" className="py-24 max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Large card */}
            <div className="md:col-span-8 bg-[#1c1b1b] rounded-2xl relative overflow-hidden flex flex-col justify-end p-10 min-h-[320px] group">
              <div className="absolute inset-0 bg-gradient-to-t from-[#131313] via-[#131313]/80 to-transparent z-[1]" />
              <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-blue-500/5" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="w-5 h-5 text-gold" />
                  <span className="text-[10px] text-gold uppercase tracking-widest font-bold">Portfolio Tracker</span>
                </div>
                <h4 className="text-3xl font-headline font-bold text-[#e5e2e1] mb-4">Multi-Asset Intelligence</h4>
                <p className="text-[#d2c5b1] max-w-lg mb-6">
                  ติดตามหุ้น US, ETF, Crypto พร้อม DCA Calendar, Dividend Tracker, P/L by Ticker และ Compound Simulator ในที่เดียว
                </p>
                <button onClick={() => setShowLogin(true)} className="text-gold font-bold flex items-center gap-2 hover:translate-x-2 transition-transform text-sm">
                  เริ่มติดตามพอร์ต <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sovereign Privacy */}
            <div className="md:col-span-4 bg-[#201f1f] rounded-2xl p-10 flex flex-col justify-between border border-[#4e4636]/10">
              <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-gold mb-8">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xl font-headline font-bold text-[#e5e2e1] mb-3">Asset Vault</h4>
                <p className="text-sm text-[#d2c5b1] leading-relaxed">
                  บันทึกทอง 12 บาท, นาฬิกา, พระเครื่อง พร้อมรูปถ่ายและใบประเมิน — ทุกสินทรัพย์อยู่ใน Vault ที่ปลอดภัย
                </p>
              </div>
            </div>

            {/* Health */}
            <div className="md:col-span-4 bg-[#2a2a2a] rounded-2xl p-10 border border-[#4e4636]/10">
              <div className="flex flex-col h-full justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Heart className="w-5 h-5 text-gold" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#d2c5b1]">Health Spending</span>
                  </div>
                  <h4 className="text-xl font-headline font-bold text-[#e5e2e1]">Body & Wealth Balance</h4>
                </div>
                <p className="text-sm text-[#d2c5b1] mt-8">
                  Gym, Supplements, Health Checkup, Meal Prep — ติดตามค่าใช้จ่ายสุขภาพควบคู่ Body Metrics
                </p>
              </div>
            </div>

            {/* Gold CTA */}
            <div className="md:col-span-8 gold-gradient rounded-2xl p-10 flex flex-col md:flex-row items-center gap-10">
              <div className="md:w-1/2">
                <h4 className="text-3xl font-headline font-bold text-[#402d00] mb-4 leading-tight">
                  Ready to curate your legacy?
                </h4>
                <p className="text-[#402d00]/80 mb-6">
                  เริ่มบันทึกความมั่งคั่งของคุณวันนี้ — ฟรี, ปลอดภัย, ครบจบในที่เดียว
                </p>
                <button
                  onClick={() => setShowLogin(true)}
                  className="bg-[#402d00] text-gold px-8 py-3 rounded-xl font-bold hover:bg-[#402d00]/90 transition-colors"
                >
                  เข้าสู่ระบบ / สมัครสมาชิก
                </button>
              </div>
              <div className="md:w-1/2 relative">
                <div className="bg-black/20 w-full h-32 rounded-lg rotate-3 absolute inset-0 translate-y-4" />
                <div className="bg-black/20 w-full h-32 rounded-lg -rotate-3 absolute inset-0 translate-y-2" />
                <div className="bg-[#402d00]/10 w-full h-32 rounded-lg relative border border-[#402d00]/20 backdrop-blur-md flex items-center justify-center">
                  <span className="text-[#402d00] font-headline font-bold text-xl">THE DIARY.</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="bg-black w-full py-12 border-t border-zinc-900">
        <div className="flex flex-col md:flex-row justify-between items-center px-8 max-w-7xl mx-auto space-y-6 md:space-y-0">
          <div className="text-lg font-black text-zinc-200 font-headline uppercase tracking-tighter">
            Wealth Diary
          </div>
          <div className="flex gap-8">
            <a href="#" className="text-zinc-600 hover:text-gold transition-colors text-xs tracking-widest uppercase">Privacy</a>
            <a href="#" className="text-zinc-600 hover:text-gold transition-colors text-xs tracking-widest uppercase">Terms</a>
            <a href="#" className="text-zinc-600 hover:text-gold transition-colors text-xs tracking-widest uppercase">Contact</a>
          </div>
          <div className="text-zinc-600 text-xs tracking-widest uppercase">
            &copy; 2026 Wealth Diary. Cash Miner Strategy.
          </div>
        </div>
      </footer>
    </div>
  );
}
