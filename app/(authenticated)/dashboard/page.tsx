"use client";

import { useEffect, useState, useMemo } from "react";
import {
  TrendingUp,
  PieChart,
  Bitcoin,
  CircleDollarSign,
  RefreshCw,
  Trophy,
  Flame,
  Watch,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  getStockHoldings, getTotalStockCostTHB, getBTCHolding, getRecentTransactions,
  solTotalHolding, solAvgCost, solTotalInvested, goldHolding, watchCollection, getWatchTotalValue,
} from "@/lib/portfolio-data";
import {
  fireProfile, milestones, getCurrentLevel, getNextMilestone, getFireProgress, getCumulativeInvestmentByMonth,
} from "@/lib/goals";

interface StockPrice { ticker: string; price: number; changePercent: number; }
interface CryptoPrice { symbol: string; price_usd: number; change_24h: number; }
interface GoldPrice { buy: number; sell: number; change: number; }
interface PriceData { stocks: StockPrice[]; crypto: CryptoPrice[]; gold: GoldPrice; usdthb: number; }

function fmtTHB(n: number) { return "฿" + n.toLocaleString("th-TH", { minimumFractionDigits: 0 }); }
function fmtUSD(n: number) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }


export default function DashboardPage() {
  const [prices, setPrices] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPrices = async () => { setLoading(true); try { setPrices(await (await fetch("/api/prices")).json()); } catch {} setLoading(false); };
  useEffect(() => { fetchPrices(); const iv = setInterval(fetchPrices, 60_000); return () => clearInterval(iv); }, []);

  // ── Portfolio Calculations ──
  const holdings = useMemo(() => getStockHoldings(), []);
  const totalStockCost = getTotalStockCostTHB();
  const btc = getBTCHolding();
  const recentTx = useMemo(() => getRecentTransactions(5), []);

  const portfolio = useMemo(() => {
    if (!prices) return null;
    const USDTHB = prices.usdthb || 32.5;
    let stockValue = 0;
    const stockRows = holdings.map((h) => {
      const live = prices.stocks.find((s) => s.ticker === h.ticker);
      const cp = live?.price || h.avgCostUSD;
      const chg = live?.changePercent || 0;
      const val = h.shares * cp * USDTHB;
      stockValue += val;
      const pl = val - h.totalCostTHB;
      return { ...h, currentPrice: cp, changePct: chg, valueTHB: val, pl, plPct: h.totalCostTHB > 0 ? (pl / h.totalCostTHB) * 100 : 0 };
    }).sort((a, b) => b.valueTHB - a.valueTHB);

    const btcLive = prices.crypto.find((c) => c.symbol === "BTC");
    const solLive = prices.crypto.find((c) => c.symbol === "SOL");
    const btcVal = btcLive ? btc.totalBTC * btcLive.price_usd * USDTHB : btc.totalInvestedTHB;
    const solVal = solLive ? solTotalHolding * solLive.price_usd * USDTHB : solTotalInvested;
    const goldPrice = prices.gold.buy;
    const goldVal = goldPrice > 0 ? goldHolding.weightBaht * goldPrice : goldHolding.totalCostTHB;
    const watchVal = getWatchTotalValue();
    const netWorth = stockValue + btcVal + solVal + goldVal + watchVal;

    return { stockRows, stockValue, btcVal, solVal, goldVal, goldPrice, watchVal, netWorth, USDTHB, btcLive, solLive };
  }, [prices, holdings, btc]);

  const netWorth = portfolio?.netWorth || 0;
  const USDTHB = portfolio?.USDTHB || 32.5;
  const nextMilestone = getNextMilestone(netWorth);
  const firePct = getFireProgress(netWorth);

  // Allocation items
  const allocItems = portfolio ? [
    { label: "US Equities", value: portfolio.stockValue, color: "bg-gold" },
    { label: "Bitcoin", value: portfolio.btcVal, color: "bg-orange-400" },
    { label: "Solana", value: portfolio.solVal, color: "bg-purple-400" },
    { label: "ทองคำ", value: portfolio.goldVal, color: "bg-yellow-400" },
    { label: "Watches", value: portfolio.watchVal, color: "bg-pink-400" },
  ] : [];

  return (
    <div className="space-y-6">

      {/* ═══ 1. NET WORTH HERO ═══ */}
      <section className="relative p-8 md:p-10 rounded-2xl bg-[#0e0e0e] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[10px] font-bold tracking-[0.3em] text-gold uppercase mb-3 block">Consolidated Net Worth</span>
            <h2 className="text-4xl md:text-6xl font-extrabold font-headline tracking-tighter text-[#e5e2e1]">
              {netWorth > 0 ? fmtTHB(Math.round(netWorth)) : "Loading..."}<span className="text-[#d2c5b1]/30 text-2xl">.00</span>
            </h2>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-green-400 font-bold text-[10px] uppercase tracking-wider">LIVE</span>
              </div>
              <span className="text-[#d2c5b1]/40 text-[10px]">ข้อมูลจากพอร์ตจริง × ราคา Realtime</span>
            </div>
          </div>
          {/* Allocation strip */}
          {portfolio && (
            <div className="flex gap-3 flex-wrap">
              {allocItems.map((a) => (
                <div key={a.label} className="text-center p-2.5 rounded-xl bg-[#1c1b1b] min-w-[90px]">
                  <p className="text-[9px] text-[#9a8f7d] uppercase font-bold tracking-wider">{a.label}</p>
                  <p className="text-sm font-headline font-bold text-[#e5e2e1]">{fmtTHB(Math.round(a.value))}</p>
                  <p className="text-[9px] text-[#4e4636]">{((a.value / netWorth) * 100).toFixed(0)}%</p>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Allocation bar */}
        {portfolio && (
          <div className="flex h-2 rounded-full overflow-hidden mt-6">
            {allocItems.map((a) => <div key={a.label} className={a.color} style={{ width: `${(a.value / netWorth) * 100}%` }} />)}
          </div>
        )}
      </section>

      {/* ═══ 2. FIRE WHEEL (Large) + ACHIEVEMENTS ═══ */}
      <div className="grid grid-cols-12 gap-6">
        {/* FIRE Wheel — Large */}
        <div className="col-span-12 md:col-span-5 p-8 rounded-2xl bg-[#0e0e0e] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent" />
          <div className="relative z-10">
            <div className="flex items-center gap-1.5 mb-6">
              <Flame className="w-4 h-4 text-gold" />
              <span className="text-[10px] font-bold tracking-[0.3em] text-gold uppercase">FIRE Progress</span>
            </div>
            {/* Pixel Wheel — squares arranged in a circle */}
            {(() => {
              const totalBlocks = 48;
              const filledBlocks = Math.round((firePct / 100) * totalBlocks);
              const radius = 120;
              const blockSize = 12;
              const center = 144;
              const getColor = (i: number, filled: number) => {
                const ratio = i / filled;
                if (ratio < 0.25) return "#00882a";
                if (ratio < 0.5) return "#00bb33";
                if (ratio < 0.75) return "#33cc44";
                return "#66dd55";
              };
              return (
                <div className="relative mx-auto my-4" style={{ width: center * 2, height: center * 2 }}>
                  {Array.from({ length: totalBlocks }).map((_, i) => {
                    const angle = (i / totalBlocks) * 2 * Math.PI - Math.PI / 2;
                    const x = center + radius * Math.cos(angle) - blockSize / 2;
                    const y = center + radius * Math.sin(angle) - blockSize / 2;
                    const isFilled = i < filledBlocks;
                    const color = isFilled ? getColor(i, filledBlocks) : "#1f1f1f";
                    return (
                      <div
                        key={i}
                        className="absolute rounded-[2px] transition-all duration-500"
                        style={{
                          width: `${blockSize}px`,
                          height: `${blockSize}px`,
                          left: `${Math.round(x)}px`,
                          top: `${Math.round(y)}px`,
                          backgroundColor: color,
                          boxShadow: isFilled ? `0 0 6px ${color}60, 0 0 2px ${color}40` : "none",
                          transform: `rotate(${Math.round((i / totalBlocks) * 360)}deg)`,
                        }}
                      />
                    );
                  })}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-5xl font-headline font-extrabold text-[#e5e2e1]">{firePct.toFixed(1)}%</span>
                    <span className="text-xs text-[#9a8f7d] mt-1">to FIRE</span>
                  </div>
                </div>
              );
            })()}
            {/* Stats row */}
            <div className="flex justify-center gap-8 mt-2">
              <div className="text-center">
                <p className="text-[10px] text-[#9a8f7d] uppercase tracking-widest">Retire</p>
                <p className="text-2xl font-headline font-extrabold text-gold">{fireProfile.retireAge}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-[#9a8f7d] uppercase tracking-widest">Years Left</p>
                <p className="text-2xl font-headline font-extrabold text-[#e5e2e1]">{fireProfile.yearsToRetire}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-[#9a8f7d] uppercase tracking-widest">Passive</p>
                <p className="text-2xl font-headline font-extrabold text-[#e5e2e1]">฿{(fireProfile.passiveIncomeTarget/1000).toFixed(0)}K</p>
              </div>
            </div>
          </div>
        </div>

        {/* Achievements Checklist */}
        <div className="col-span-12 md:col-span-7 p-6 rounded-2xl bg-[#1c1b1b]">
          <div className="flex items-center gap-2 mb-5">
            <Trophy className="w-4 h-4 text-gold" />
            <span className="text-[10px] font-bold tracking-[0.3em] text-gold uppercase">Wealth Achievements</span>
          </div>
          <div className="space-y-3">
            {milestones.map((m) => {
              const pct = Math.min((netWorth / m.target) * 100, 100);
              const done = netWorth >= m.target;
              const currentLv = getCurrentLevel(netWorth);
              const isNext = m.level === currentLv + 1;
              return (
                <div key={m.level} className={`flex items-center gap-4 p-3 rounded-xl transition-colors ${done ? "bg-gold/5" : isNext ? "bg-[#2a2a2a]" : "bg-[#0e0e0e]/50"}`}>
                  {/* Checkbox */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${done ? "gold-gradient" : isNext ? "border-2 border-gold/40" : "border border-[#4e4636]/30"}`}>
                    {done ? (
                      <span className="text-[#402d00] text-sm font-bold">✓</span>
                    ) : (
                      <span className={`text-[10px] font-bold ${isNext ? "text-gold" : "text-[#4e4636]"}`}>{m.level}</span>
                    )}
                  </div>
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-headline font-bold ${done ? "text-gold" : "text-[#e5e2e1]"}`}>{m.label}</span>
                        <span className={`text-[10px] ${done ? "text-gold/60" : "text-[#9a8f7d]"}`}>{m.title}</span>
                        {isNext && <span className="text-[8px] bg-gold/10 text-gold px-2 py-0.5 rounded-full font-bold">NEXT</span>}
                      </div>
                      <span className={`text-xs font-bold ${done ? "text-gold" : "text-[#9a8f7d]"}`}>{pct.toFixed(0)}%</span>
                    </div>
                    {/* Pixel squares progress bar */}
                    {(() => {
                      const totalBlocks = 30;
                      const filledBlocks = Math.round((pct / 100) * totalBlocks);
                      const getBlockColor = (i: number, total: number) => {
                        const ratio = i / total;
                        if (done) {
                          if (ratio < 0.3) return "#00aa22";
                          if (ratio < 0.6) return "#22cc33";
                          if (ratio < 0.85) return "#66dd44";
                          return "#aaee55";
                        }
                        if (isNext) {
                          if (ratio < 0.3) return "#00882a";
                          if (ratio < 0.6) return "#00bb33";
                          if (ratio < 0.85) return "#33cc44";
                          return "#66dd55";
                        }
                        return "#2d4a2d";
                      };
                      return (
                        <div className="flex gap-[2px]">
                          {Array.from({ length: totalBlocks }).map((_, i) => (
                            <div
                              key={i}
                              className="h-3 flex-1 rounded-[1px]"
                              style={{
                                backgroundColor: i < filledBlocks ? getBlockColor(i, filledBlocks) : "#1a1a1a",
                                boxShadow: i < filledBlocks ? `0 0 3px ${getBlockColor(i, filledBlocks)}40` : "none",
                              }}
                            />
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═══ 3. PORTFOLIO VELOCITY CHART ═══ */}
      <div className="p-6 rounded-2xl bg-[#1c1b1b]">
        <h3 className="text-base font-bold font-headline text-[#e5e2e1] mb-1">Portfolio Velocity</h3>
        <p className="text-xs text-[#d2c5b1] mb-6">ยอดลงทุนสะสมรายเดือน</p>
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={getCumulativeInvestmentByMonth()} margin={{top:5,right:10,left:10,bottom:5}}>
              <defs><linearGradient id="cFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F2C35B" stopOpacity={0.2}/><stop offset="100%" stopColor="#F2C35B" stopOpacity={0}/></linearGradient></defs>
              <XAxis dataKey="label" tick={{fill:"#9a8f7d",fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#9a8f7d",fontSize:10}} axisLine={false} tickLine={false} tickFormatter={(v:number)=>`฿${(v/1e6).toFixed(1)}M`}/>
              <Tooltip contentStyle={{background:"#2a2a2a",border:"none",borderRadius:12,color:"#e5e2e1",fontSize:12}} formatter={(v)=>[`฿${Number(v).toLocaleString()}`,"ลงทุนสะสม"]} labelStyle={{color:"#9a8f7d"}}/>
              <Area type="monotone" dataKey="invested" stroke="#F2C35B" strokeWidth={2} fill="url(#cFill)" dot={{fill:"#F2C35B",r:3,strokeWidth:0}} activeDot={{fill:"#F2C35B",r:5,stroke:"#131313",strokeWidth:2}}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ═══ 5. TREEMAP (Stock Holdings) ═══ */}
      {portfolio && (
        <section className="rounded-2xl bg-[#1c1b1b] p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-gold" />
              <h3 className="text-base font-bold font-headline text-[#e5e2e1]">Portfolio Treemap</h3>
            </div>
            <button onClick={fetchPrices} disabled={loading} className="p-2 rounded-full hover:bg-[#2a2a2a] text-[#d2c5b1] disabled:opacity-50">
              <RefreshCw className={`w-3.5 h-3.5 ${loading?"animate-spin":""}`}/>
            </button>
          </div>
          <div className="grid grid-cols-6 gap-2 auto-rows-[130px]">
            {portfolio.stockRows.map((row, i) => {
              const colSpan = i < 3 ? "col-span-2" : i < 6 ? "col-span-2" : "col-span-2 md:col-span-1";
              const rowSpan = i < 3 ? "row-span-2" : "";
              const pctOfTotal = portfolio.stockValue > 0 ? ((row.valueTHB / portfolio.stockValue) * 100) : 0;
              const pos = row.plPct >= 0;
              return (
                <div key={row.ticker} className={`${colSpan} ${rowSpan} relative rounded-xl overflow-hidden group transition-all hover:scale-[1.02] hover:z-10`}
                  style={{background: pos ? `linear-gradient(135deg, rgba(242,195,91,${0.05+pctOfTotal*0.003}) 0%, rgba(34,197,94,${0.03+pctOfTotal*0.002}) 100%)` : `linear-gradient(135deg, rgba(239,68,68,${0.05+pctOfTotal*0.003}) 0%, rgba(239,68,68,0.02) 100%)`}}>
                  <div className="absolute bottom-2 right-3 opacity-[0.03]"><span className={`${i<3?"text-[50px]":"text-[32px]"} font-headline font-extrabold text-white leading-none`}>{row.ticker}</span></div>
                  <div className="relative z-10 p-3 h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-headline font-extrabold text-[#e5e2e1]">{row.ticker}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${pos?"bg-gold/10 text-gold":"bg-red-500/10 text-red-400"}`}>{row.plPct>=0?"+":""}{row.plPct.toFixed(1)}%</span>
                      </div>
                      <p className="text-[10px] text-[#9a8f7d] mt-0.5">{fmtUSD(row.currentPrice)}</p>
                    </div>
                    <div>
                      <p className="text-base font-headline font-bold text-[#e5e2e1]">{fmtTHB(Math.round(row.valueTHB))}</p>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="text-[9px] text-[#9a8f7d]">{row.shares.toFixed(1)} shares</span>
                        <span className="text-[9px] font-bold text-[#4e4636]">{pctOfTotal.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ═══ 6. CRYPTO + GOLD + WATCH (Wide Cards) ═══ */}
      {portfolio && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* BTC */}
          <div className="p-5 rounded-2xl bg-[#1c1b1b]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400 font-bold">₿</div>
                <div><p className="text-sm font-bold text-[#e5e2e1]">Bitcoin</p><p className="text-[10px] text-[#9a8f7d]">{btc.totalBTC.toFixed(4)} BTC</p></div>
              </div>
              <div className="text-right">
                <p className="text-lg font-headline font-bold text-[#e5e2e1]">{fmtTHB(Math.round(portfolio.btcVal))}</p>
                <p className={`text-[10px] font-bold ${portfolio.btcVal-btc.totalInvestedTHB>=0?"text-gold":"text-red-400"}`}>{portfolio.btcVal-btc.totalInvestedTHB>=0?"+":""}{fmtTHB(Math.round(portfolio.btcVal-btc.totalInvestedTHB))}</p>
              </div>
            </div>
          </div>
          {/* SOL */}
          <div className="p-5 rounded-2xl bg-[#1c1b1b]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 font-bold">S</div>
                <div><p className="text-sm font-bold text-[#e5e2e1]">Solana</p><p className="text-[10px] text-[#9a8f7d]">{solTotalHolding.toFixed(2)} SOL</p></div>
              </div>
              <div className="text-right">
                <p className="text-lg font-headline font-bold text-[#e5e2e1]">{fmtTHB(Math.round(portfolio.solVal))}</p>
                <p className={`text-[10px] font-bold ${portfolio.solVal-solTotalInvested>=0?"text-gold":"text-red-400"}`}>{portfolio.solVal-solTotalInvested>=0?"+":""}{fmtTHB(Math.round(portfolio.solVal-solTotalInvested))}</p>
              </div>
            </div>
          </div>
          {/* Gold */}
          <div className="p-5 rounded-2xl bg-[#1c1b1b]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold text-xs">Gold</div>
                <div><p className="text-sm font-bold text-[#e5e2e1]">ทองคำ {goldHolding.weightBaht} บาท</p><p className="text-[10px] text-[#9a8f7d]">{portfolio.goldPrice > 0 ? fmtTHB(portfolio.goldPrice) : "—"}/บาท</p></div>
              </div>
              <div className="text-right">
                <p className="text-lg font-headline font-bold text-[#e5e2e1]">{fmtTHB(Math.round(portfolio.goldVal))}</p>
                <p className={`text-[10px] font-bold ${portfolio.goldVal-goldHolding.totalCostTHB>=0?"text-gold":"text-red-400"}`}>{portfolio.goldVal-goldHolding.totalCostTHB>=0?"+":""}{fmtTHB(Math.round(portfolio.goldVal-goldHolding.totalCostTHB))}</p>
              </div>
            </div>
          </div>
          {/* Watch */}
          <div className="p-5 rounded-2xl bg-[#1c1b1b]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-500/10 flex items-center justify-center text-xl">⌚</div>
                <div><p className="text-sm font-bold text-[#e5e2e1]">{watchCollection[0]?.name}</p><p className="text-[10px] text-[#9a8f7d]">Ref. {watchCollection[0]?.ref}</p></div>
              </div>
              <p className="text-lg font-headline font-bold text-[#e5e2e1]">{fmtTHB(portfolio.watchVal)}</p>
            </div>
          </div>
        </div>
      )}

      {/* ═══ 7. RECENT ENTRIES ═══ */}
      <section className="p-6 rounded-2xl bg-[#1c1b1b]">
        <div className="flex justify-between items-center mb-4">
          <span className="text-[10px] font-bold text-[#e5e2e1] uppercase tracking-widest">Recent Entries</span>
          <a href="/diary" className="text-[10px] text-gold font-bold hover:underline">VIEW ALL</a>
        </div>
        <div className="divide-y divide-[#4e4636]/10">
          {recentTx.map((tx, i) => (
            <div key={i} className="py-3 first:pt-0 last:pb-0 flex justify-between items-start group cursor-pointer">
              <div><p className="text-xs font-bold text-[#e5e2e1] group-hover:text-gold transition-colors">{tx.title}</p><p className="text-[10px] text-[#9a8f7d]">{tx.date}</p></div>
              <p className={`text-xs font-bold ${tx.amountTHB >= 0 ? "text-gold" : "text-[#e5e2e1]"}`}>{tx.amountTHB >= 0 ? "+" : ""}{fmtTHB(Math.round(tx.amountTHB))}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
