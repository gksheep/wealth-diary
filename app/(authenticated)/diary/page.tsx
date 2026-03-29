"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import {
  TrendingUp,
  CirclePlus,
  CircleMinus,
  DollarSign,
  PieChart,
  Bitcoin,
  Layers,
  Heart,
  Gem,
  ChevronRight,
  ChevronLeft,
  Download,
  CalendarDays,
  Check,
  Plus,
  X,
  SendHorizontal,
  MessageSquare,
  Dumbbell,
  Pill,
  Stethoscope,
  Moon,
  BookOpen,
  GraduationCap,
  Wrench,
  Wallet,
  Activity,
  Brain,
  Trophy,
} from "lucide-react";
import {
  stockTransactions,
  btcTransactions,
  getStockHoldings,
  solTotalHolding,
  solTotalInvested,
  getTotalStockCostTHB,
  getBTCHolding,
  goldHolding,
  watchCollection,
  getWatchTotalValue,
} from "@/lib/portfolio-data";
import { getNextMilestone } from "@/lib/goals";
import { fetchDCATasks, createDCATask, toggleDCATask, deleteDCATask, createDiaryEntry, fetchDiaryEntries } from "@/lib/api";
import type { DiaryEntry } from "@/lib/types/diary";

function fmtTHB(n: number) {
  return "฿" + Math.abs(n).toLocaleString("th-TH", { minimumFractionDigits: 0 });
}

// ── 3 Pillars Definition ──
const pillars = [
  {
    id: "financial" as const,
    label: "Financial Wealth",
    subtitle: "สร้างความมั่งคั่ง",
    icon: Wallet,
    color: "text-gold",
    bg: "bg-gold/10",
    border: "border-gold/30",
    activeBg: "bg-gold/20",
    barColor: "#F2C35B",
    types: [
      { id: "buy", label: "Buy", icon: CirclePlus, color: "text-gold" },
      { id: "sell", label: "Sell", icon: CircleMinus, color: "text-red-400" },
      { id: "income", label: "Income", icon: TrendingUp, color: "text-blue-400" },
      { id: "save", label: "Save", icon: DollarSign, color: "text-emerald-400" },
    ],
  },
  {
    id: "health" as const,
    label: "Health Wealth",
    subtitle: "สร้างสุขภาพ",
    icon: Heart,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/30",
    activeBg: "bg-emerald-400/20",
    barColor: "#34d399",
    types: [
      { id: "sleep", label: "Sleep", icon: Moon, color: "text-blue-300" },
      { id: "exercise", label: "Exercise", icon: Dumbbell, color: "text-emerald-400" },
      { id: "supplement", label: "Supplement", icon: Pill, color: "text-green-400" },
      { id: "medical", label: "Medical", icon: Stethoscope, color: "text-teal-400" },
    ],
  },
  {
    id: "knowledge" as const,
    label: "Knowledge Wealth",
    subtitle: "สร้างปัญญา",
    icon: Brain,
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    border: "border-purple-400/30",
    activeBg: "bg-purple-400/20",
    barColor: "#a78bfa",
    types: [
      { id: "education", label: "Education", icon: GraduationCap, color: "text-purple-400" },
      { id: "book", label: "Book", icon: BookOpen, color: "text-violet-400" },
      { id: "tool", label: "Tool", icon: Wrench, color: "text-indigo-400" },
    ],
  },
];

type PillarId = "financial" | "health" | "knowledge";

// Get all transactions sorted by date (newest first)
function getAllTransactions() {
  const all = [
    ...stockTransactions.map((t) => ({
      date: t.date,
      title: `${t.action} ${t.ticker}`,
      subtitle: `${t.shares.toFixed(2)} shares @ $${t.priceUSD.toFixed(2)}`,
      amountTHB: t.action === "Buy" ? -t.netAmountTHB : t.netAmountTHB,
      category: "stock" as const,
      icon: "stock" as const,
      pillar: "financial" as PillarId,
    })),
    ...btcTransactions.map((t) => ({
      date: t.date,
      title: `${t.type} BTC`,
      subtitle: `${t.quantity.toFixed(4)} BTC @ ฿${t.pricePerUnit.toLocaleString()}`,
      amountTHB: t.type === "Buy" ? -t.amountTHB : t.amountTHB,
      category: "crypto" as const,
      icon: "crypto" as const,
      pillar: "financial" as PillarId,
    })),
    {
      date: goldHolding.purchaseDate,
      title: `Buy Gold ${goldHolding.weightBaht} บาท`,
      subtitle: `${goldHolding.weightBaht} บาท @ ฿${goldHolding.costPerBaht.toLocaleString()}/บาท`,
      amountTHB: -goldHolding.totalCostTHB,
      category: "gold" as const,
      icon: "gold" as const,
      pillar: "financial" as PillarId,
    },
    ...watchCollection.map((w) => ({
      date: w.purchaseDate,
      title: `Buy ${w.name}`,
      subtitle: `Ref. ${w.ref}`,
      amountTHB: -w.purchasePriceTHB,
      category: "watch" as const,
      icon: "watch" as const,
      pillar: "financial" as PillarId,
    })),
  ];
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

const categoryFallbackIcons: Record<string, typeof PieChart> = {
  stock: PieChart, crypto: Bitcoin, gold: Layers, watch: Gem,
};
const categoryColors: Record<string, string> = {
  stock: "text-gold", crypto: "text-blue-400", gold: "text-yellow-400", watch: "text-purple-400",
};
const categoryBg: Record<string, string> = {
  stock: "bg-gold/10", crypto: "bg-blue-400/10", gold: "bg-yellow-400/10", watch: "bg-purple-400/10",
};

const tickerStyles: Record<string, { bg: string; text: string }> = {
  MSTR: { bg: "bg-red-900/30", text: "text-red-400" },
  HIMS: { bg: "bg-pink-900/30", text: "text-pink-400" },
  RKLB: { bg: "bg-sky-900/30", text: "text-sky-400" },
  MSFT: { bg: "bg-blue-900/30", text: "text-blue-400" },
  NVO: { bg: "bg-indigo-900/30", text: "text-indigo-400" },
  META: { bg: "bg-blue-900/30", text: "text-blue-300" },
  QQQI: { bg: "bg-gold/10", text: "text-gold" },
  PLTR: { bg: "bg-slate-700/30", text: "text-slate-300" },
  JEPI: { bg: "bg-emerald-900/30", text: "text-emerald-400" },
  LLY: { bg: "bg-rose-900/30", text: "text-rose-400" },
  BTC: { bg: "bg-orange-900/30", text: "text-orange-400" },
  SOL: { bg: "bg-purple-900/30", text: "text-purple-400" },
  Gold: { bg: "bg-yellow-900/30", text: "text-yellow-400" },
};

function getTicker(title: string): string {
  if (title.includes("Gold")) return "Gold";
  const match = title.match(/(?:Buy|Sell)\s+(\w+)/);
  return match ? match[1] : "";
}

// Pixel bar component
function PixelBar({ pct, totalBlocks, colorFn }: { pct: number; totalBlocks: number; colorFn: (i: number, filled: number) => string }) {
  const filledBlocks = Math.round((pct / 100) * totalBlocks);
  return (
    <div className="flex gap-[2px]">
      {Array.from({ length: totalBlocks }).map((_, i) => {
        const isFilled = i < filledBlocks;
        const color = isFilled ? colorFn(i, filledBlocks) : "#1a1a1a";
        return <div key={i} className="h-3 flex-1 rounded-[1px]" style={{ backgroundColor: color, boxShadow: isFilled ? `0 0 3px ${color}40` : "none" }} />;
      })}
    </div>
  );
}

const greenGradient = (i: number, filled: number) => {
  const r = i / filled;
  if (r < 0.3) return "#00882a";
  if (r < 0.6) return "#00bb33";
  if (r < 0.75) return "#33cc44";
  return "#66dd55";
};

/* eslint-disable @typescript-eslint/no-explicit-any */
type ChatMsg = { role: "user" | "guru"; text: string; time: string };

export default function DiaryPage() {
  const transactions = useMemo(() => getAllTransactions(), []);
  const totalStockCost = getTotalStockCostTHB();
  const btc = getBTCHolding();
  const holdings = useMemo(() => getStockHoldings(), []);

  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [prices, setPrices] = useState<any>(null);
  const [activePillar, setActivePillar] = useState<PillarId>("financial");
  const [activeType, setActiveType] = useState("buy");
  const [assetClass, setAssetClass] = useState<"stock"|"crypto"|"gold"|"other">("stock");
  const [incomeType, setIncomeType] = useState<"dividend"|"salary">("dividend");
  const [feedFilter, setFeedFilter] = useState<PillarId | "all">("all");
  const [todayStr, setTodayStr] = useState("");
  const [calMonth, setCalMonth] = useState(() => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() }; });
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [dcaTasks, setDcaTasks] = useState<{ id: string; day: number; month: number; year: number; ticker: string; amount_thb: number; done: boolean }[]>([]);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskDay, setNewTaskDay] = useState(1);
  const [newTaskTicker, setNewTaskTicker] = useState("");
  const [newTaskAmount, setNewTaskAmount] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // DB diary entries
  const [dbEntries, setDbEntries] = useState<DiaryEntry[]>([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Financial form state
  const [formTicker, setFormTicker] = useState("");
  const [formShares, setFormShares] = useState("");
  const [formPriceUSD, setFormPriceUSD] = useState("");
  const [formRateTHB, setFormRateTHB] = useState("");
  const [formBroker, setFormBroker] = useState("webull");
  const [formDate, setFormDate] = useState("");
  const [formNotes, setFormNotes] = useState("");
  // Crypto
  const [formCoin, setFormCoin] = useState("");
  const [formCoinQty, setFormCoinQty] = useState("");
  const [formCoinPrice, setFormCoinPrice] = useState("");
  const [formExchange, setFormExchange] = useState("bitkub");
  // Gold
  const [formGoldType, setFormGoldType] = useState("ทองคำแท่ง 96.5%");
  const [formGoldWeight, setFormGoldWeight] = useState("");
  const [formGoldPrice, setFormGoldPrice] = useState("");
  const [formGoldShop, setFormGoldShop] = useState("");
  const [formGoldPurpose, setFormGoldPurpose] = useState("ออม");
  // Other asset
  const [formAssetName, setFormAssetName] = useState("");
  const [formAssetCat, setFormAssetCat] = useState("นาฬิกา");
  const [formAssetPrice, setFormAssetPrice] = useState("");
  const [formAssetSource, setFormAssetSource] = useState("");
  // Income dividend
  const [formDivTicker, setFormDivTicker] = useState("");
  const [formDivGross, setFormDivGross] = useState("");
  const [formDivRate, setFormDivRate] = useState("");
  const [formReinvested, setFormReinvested] = useState(false);
  // Income salary
  const [formSalarySource, setFormSalarySource] = useState("เงินเดือน");
  const [formSalaryAmount, setFormSalaryAmount] = useState("");
  // Save
  const [formSaveAmount, setFormSaveAmount] = useState("");
  const [formSaveDest, setFormSaveDest] = useState("Emergency Fund");
  // Health
  const [formSleepPct, setFormSleepPct] = useState("");
  const [formRecoveryPct, setFormRecoveryPct] = useState("");
  const [formStrain, setFormStrain] = useState("");
  const [formHoursSlept, setFormHoursSlept] = useState("");
  const [formBedtime, setFormBedtime] = useState("23:00");
  const [formExerciseActivity, setFormExerciseActivity] = useState("");
  const [formExerciseDuration, setFormExerciseDuration] = useState("");
  const [formExerciseIntensity, setFormExerciseIntensity] = useState("medium");
  const [formSupplementProduct, setFormSupplementProduct] = useState("");
  const [formMedicalDesc, setFormMedicalDesc] = useState("");
  const [formHealthLog, setFormHealthLog] = useState("");
  // Knowledge
  const [formKnowledgeTitle, setFormKnowledgeTitle] = useState("");
  const [formKnowledgeLog, setFormKnowledgeLog] = useState("");

  useEffect(() => { setTodayStr(new Date().toISOString().split("T")[0]); }, []);
  useEffect(() => { fetch("/api/prices").then(r => r.json()).then(setPrices).catch(() => {}); }, []);
  useEffect(() => { if (chatMessages.length > 0) chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  // Set form date when todayStr is ready
  useEffect(() => { if (todayStr && !formDate) setFormDate(todayStr); }, [todayStr, formDate]);

  // Set rate from prices
  useEffect(() => {
    if (prices?.usdthb && !formRateTHB) setFormRateTHB(prices.usdthb.toFixed(2));
    if (prices?.usdthb && !formDivRate) setFormDivRate(prices.usdthb.toFixed(2));
  }, [prices, formRateTHB, formDivRate]);

  // Fetch DCA tasks when month changes
  useEffect(() => {
    fetchDCATasks(calMonth.year, calMonth.month)
      .then(setDcaTasks)
      .catch(() => {});
  }, [calMonth.year, calMonth.month]);

  // Fetch recent diary entries from DB
  useEffect(() => {
    fetchDiaryEntries({ limit: 50 }).then(setDbEntries).catch(() => {});
  }, []);

  const sendChat = async (question?: string) => {
    const msg = question || chatInput.trim();
    if (!msg || chatLoading) return;
    setChatInput("");
    const userMsg: ChatMsg = { role: "user", text: msg, time: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) };
    setChatMessages(prev => [...prev, userMsg]);
    setChatLoading(true);
    try {
      const USDTHB = prices?.usdthb || 32.5;
      const stockRows = holdings.map((h: any) => {
        const live = prices?.stocks?.find((s: any) => s.ticker === h.ticker);
        const cp = live?.price || h.avgCostUSD;
        const val = h.shares * cp * USDTHB;
        const pl = val - h.totalCostTHB;
        return { ...h, currentPrice: cp, valueTHB: val, plPct: h.totalCostTHB > 0 ? (pl / h.totalCostTHB) * 100 : 0 };
      });
      const stockValue = stockRows.reduce((s: number, r: any) => s + r.valueTHB, 0);
      const btcLive = prices?.crypto?.find((c: any) => c.symbol === "BTC");
      const solLive = prices?.crypto?.find((c: any) => c.symbol === "SOL");
      const btcVal = btcLive ? btc.totalBTC * btcLive.price_usd * USDTHB : btc.totalInvestedTHB;
      const solVal = solLive ? solTotalHolding * solLive.price_usd * USDTHB : solTotalInvested;
      const goldVal = prices?.gold?.buy > 0 ? goldHolding.weightBaht * prices.gold.buy : goldHolding.totalCostTHB;
      const watchVal = getWatchTotalValue();
      const netWorth = stockValue + btcVal + solVal + goldVal + watchVal;
      const nextMs = getNextMilestone(netWorth);

      const portSummary = stockRows.map((r: any) => `${r.ticker}: ${r.shares.toFixed(2)} shares, $${r.currentPrice.toFixed(2)}, ฿${Math.round(r.valueTHB).toLocaleString()}, P/L ${r.plPct.toFixed(1)}%`).join("\n")
        + `\nBTC: ${btc.totalBTC.toFixed(4)}, ฿${Math.round(btcVal).toLocaleString()}\nSOL: ${solTotalHolding.toFixed(2)}, ฿${Math.round(solVal).toLocaleString()}\nGold: ${goldHolding.weightBaht}บาท, ฿${Math.round(goldVal).toLocaleString()}\nWatch: ฿${watchVal.toLocaleString()}`;
      const priceStr = prices?.stocks?.map((s: any) => `${s.ticker}: $${s.price.toFixed(2)} (${s.changePercent >= 0 ? "+" : ""}${s.changePercent.toFixed(2)}%)`).join(", ") || "";
      let newsText = "";
      try { newsText = (await (await fetch("/api/news")).json()).slice(0, 5).map((n: any) => `- ${n.title}`).join("\n"); } catch {}
      const allocText = `Stocks: ${((stockValue/netWorth)*100).toFixed(1)}%, Crypto: ${(((btcVal+solVal)/netWorth)*100).toFixed(1)}%, Gold: ${((goldVal/netWorth)*100).toFixed(1)}%, Watch: ${((watchVal/netWorth)*100).toFixed(1)}%, War Chest: 0%`;

      const res = await fetch("/api/ai-plan", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ portfolio: portSummary, prices: priceStr, news: newsText, allocation: allocText, milestone: `LV.${nextMs.level} ${nextMs.label} (${((netWorth/nextMs.target)*100).toFixed(1)}%)`, netWorth: Math.round(netWorth), question: msg }),
      });
      const data = await res.json();
      const guruText = data.error
        ? `เกิดข้อผิดพลาด: ${data.error}`
        : data.plan?.raw || data.plan?.reasoning || data.plan?.marketAnalysis || JSON.stringify(data.plan, null, 2);
      setChatMessages(prev => [...prev, { role: "guru", text: guruText, time: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) }]);
    } catch {
      setChatMessages(prev => [...prev, { role: "guru", text: "เกิดข้อผิดพลาดในการเชื่อมต่อ", time: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) }]);
    }
    setChatLoading(false);
  };

  // ── Commit to Diary ──
  const handleCommit = async () => {
    if (submitLoading) return;
    setSubmitLoading(true);
    try {
      let entry: Parameters<typeof createDiaryEntry>[0] | null = null;

      if (activePillar === "financial") {
        if ((activeType === "buy" || activeType === "sell") && assetClass === "stock") {
          const shares = Number(formShares);
          const priceUSD = Number(formPriceUSD);
          const rate = Number(formRateTHB) || 32.5;
          const totalUSD = shares * priceUSD;
          const totalTHB = totalUSD * rate;
          entry = {
            pillar: "financial", entry_type: activeType, asset_class: "stock", entry_date: formDate,
            amount_thb: totalTHB, notes: formNotes || null,
            data: { ticker: formTicker.toUpperCase(), shares, price_usd: priceUSD, total_usd: totalUSD, rate_thb: rate, broker: formBroker },
          };
        } else if ((activeType === "buy" || activeType === "sell") && assetClass === "crypto") {
          const qty = Number(formCoinQty);
          const priceUnit = Number(formCoinPrice);
          const totalTHB = qty * priceUnit;
          entry = {
            pillar: "financial", entry_type: activeType, asset_class: "crypto", entry_date: formDate,
            amount_thb: totalTHB, notes: formNotes || null,
            data: { coin: formCoin.toUpperCase(), quantity: qty, price_per_unit_thb: priceUnit, exchange: formExchange },
          };
        } else if ((activeType === "buy" || activeType === "sell") && assetClass === "gold") {
          const weight = Number(formGoldWeight);
          const pricePerBaht = Number(formGoldPrice);
          const totalTHB = weight * pricePerBaht;
          entry = {
            pillar: "financial", entry_type: activeType, asset_class: "gold", entry_date: formDate,
            amount_thb: totalTHB, notes: formNotes || null,
            data: { gold_type: formGoldType, weight_baht: weight, price_per_baht: pricePerBaht, shop: formGoldShop, purpose: formGoldPurpose },
          };
        } else if ((activeType === "buy" || activeType === "sell") && assetClass === "other") {
          entry = {
            pillar: "financial", entry_type: activeType, asset_class: "other", entry_date: formDate,
            amount_thb: Number(formAssetPrice), notes: formNotes || null,
            data: { asset_name: formAssetName, category: formAssetCat, source: formAssetSource },
          };
        } else if (activeType === "income" && incomeType === "dividend") {
          const gross = Number(formDivGross);
          const tax = gross * 0.15;
          const net = gross - tax;
          const rate = Number(formDivRate) || 32.5;
          entry = {
            pillar: "financial", entry_type: "income", asset_class: null, entry_date: formDate,
            amount_thb: net * rate, notes: formNotes || null,
            data: { ticker: formDivTicker.toUpperCase(), gross_usd: gross, tax_usd: tax, net_usd: net, rate_thb: rate, net_thb: net * rate, reinvested: formReinvested },
          };
        } else if (activeType === "income" && incomeType === "salary") {
          entry = {
            pillar: "financial", entry_type: "income", asset_class: null, entry_date: formDate,
            amount_thb: Number(formSalaryAmount), notes: formNotes || null,
            data: { source: formSalarySource },
          };
        } else if (activeType === "save") {
          entry = {
            pillar: "financial", entry_type: "save", asset_class: null, entry_date: formDate,
            amount_thb: Number(formSaveAmount), notes: formNotes || null,
            data: { destination: formSaveDest },
          };
        }
      } else if (activePillar === "health") {
        const data: Record<string, unknown> = {};
        if (activeType === "sleep") {
          Object.assign(data, { sleep_pct: Number(formSleepPct), recovery_pct: Number(formRecoveryPct), strain: Number(formStrain), hours_slept: Number(formHoursSlept), bedtime: formBedtime });
        } else if (activeType === "exercise") {
          Object.assign(data, { activity: formExerciseActivity, duration_min: Number(formExerciseDuration), intensity: formExerciseIntensity });
        } else if (activeType === "supplement") {
          Object.assign(data, { product: formSupplementProduct });
        } else if (activeType === "medical") {
          Object.assign(data, { description: formMedicalDesc });
        }
        entry = {
          pillar: "health", entry_type: activeType, entry_date: formDate,
          notes: formHealthLog || null, data,
        };
      } else if (activePillar === "knowledge") {
        const data: Record<string, unknown> = {};
        if (activeType === "education") data.course = formKnowledgeTitle;
        else if (activeType === "book") data.book_title = formKnowledgeTitle;
        else if (activeType === "tool") data.tool_name = formKnowledgeTitle;
        entry = {
          pillar: "knowledge", entry_type: activeType, entry_date: formDate,
          notes: formKnowledgeLog || null, data,
        };
      }

      if (!entry) { setSubmitLoading(false); return; }

      const saved = await createDiaryEntry(entry);
      setDbEntries(prev => [saved, ...prev]);

      // Auto-complete matching DCA task: same ticker in same month (regardless of exact day)
      if (activePillar === "financial" && (activeType === "buy")) {
        const ticker = (entry.data as Record<string, unknown>).ticker as string || (entry.data as Record<string, unknown>).coin as string;
        if (ticker) {
          const entryDate = new Date(entry.entry_date);
          const matchingTask = dcaTasks.find(t =>
            !t.done &&
            t.ticker.toUpperCase() === ticker.toUpperCase() &&
            t.month === entryDate.getMonth() &&
            t.year === entryDate.getFullYear()
          );
          if (matchingTask) {
            setDcaTasks(prev => prev.map(t => t.id === matchingTask.id ? { ...t, done: true } : t));
            toggleDCATask(matchingTask.id, true).catch(() => {});
          }
        }
      }

      // Reset form
      setFormTicker(""); setFormShares(""); setFormPriceUSD(""); setFormNotes("");
      setFormCoin(""); setFormCoinQty(""); setFormCoinPrice("");
      setFormGoldWeight(""); setFormGoldPrice(""); setFormGoldShop("");
      setFormAssetName(""); setFormAssetPrice(""); setFormAssetSource("");
      setFormDivTicker(""); setFormDivGross(""); setFormReinvested(false);
      setFormSalaryAmount(""); setFormSaveAmount("");
      setFormSleepPct(""); setFormRecoveryPct(""); setFormStrain(""); setFormHoursSlept(""); setFormHealthLog("");
      setFormExerciseActivity(""); setFormExerciseDuration(""); setFormHealthLog("");
      setFormSupplementProduct(""); setFormMedicalDesc("");
      setFormKnowledgeTitle(""); setFormKnowledgeLog("");

      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 2000);
    } catch {
      // silent
    }
    setSubmitLoading(false);
  };

  const totalInvested = totalStockCost + btc.totalInvestedTHB + solTotalInvested;

  // Monthly breakdown — 12 months
  const monthlyData = useMemo(() => {
    const months: Record<string, number> = {};
    for (const tx of transactions) {
      const month = tx.date.slice(0, 7);
      months[month] = (months[month] || 0) + Math.abs(tx.amountTHB);
    }
    const now = new Date();
    const last12: [string, number][] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      last12.push([key, months[key] || 0]);
    }
    return last12;
  }, [transactions]);

  const maxMonthly = Math.max(...monthlyData.map(([, v]) => v), 1);

  // Wealth Score (mock — will be real when DB connected)
  const wealthScore = {
    financial: { score: 72, detail: fmtTHB(totalInvested), entries: transactions.length },
    health: { score: 0, detail: "ยังไม่มี log", entries: 0 },
    knowledge: { score: 0, detail: "ยังไม่มี log", entries: 0 },
  };
  const totalScore = Math.round((wealthScore.financial.score + wealthScore.health.score + wealthScore.knowledge.score) / 3);

  const currentPillar = pillars.find(p => p.id === activePillar)!;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* ═══ WEALTH SCORE OVERVIEW ═══ */}
      <section className="p-6 rounded-2xl bg-[#0e0e0e] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-gold/5 via-transparent to-emerald-500/5" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-5">
            <Trophy className="w-4 h-4 text-gold" />
            <span className="text-[10px] font-bold tracking-[0.3em] text-gold uppercase">Wealth Score</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Total Score — Pixel Wheel */}
            <div className="flex flex-col items-center justify-center p-5 rounded-xl bg-[#1c1b1b]">
              {(() => {
                const totalBlocks = 36;
                const filledBlocks = Math.round((totalScore / 100) * totalBlocks);
                const radius = 52;
                const blockSize = 7;
                const center = 64;
                return (
                  <div className="relative" style={{ width: center * 2, height: center * 2 }}>
                    {Array.from({ length: totalBlocks }).map((_, i) => {
                      const angle = (i / totalBlocks) * 2 * Math.PI - Math.PI / 2;
                      const x = center + radius * Math.cos(angle) - blockSize / 2;
                      const y = center + radius * Math.sin(angle) - blockSize / 2;
                      const isFilled = i < filledBlocks;
                      const color = isFilled ? greenGradient(i, filledBlocks) : "#1f1f1f";
                      return (
                        <div
                          key={i}
                          className="absolute rounded-[1px] transition-all duration-500"
                          style={{
                            width: `${blockSize}px`,
                            height: `${blockSize}px`,
                            left: `${Math.round(x)}px`,
                            top: `${Math.round(y)}px`,
                            backgroundColor: color,
                            boxShadow: isFilled ? `0 0 5px ${color}50` : "none",
                            transform: `rotate(${Math.round((i / totalBlocks) * 360)}deg)`,
                          }}
                        />
                      );
                    })}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-headline font-extrabold text-[#e5e2e1]">{totalScore}</span>
                      <span className="text-[8px] text-[#9a8f7d] uppercase tracking-widest">/ 100</span>
                    </div>
                  </div>
                );
              })()}
            </div>
            {/* 3 Pillars */}
            {pillars.map((p) => {
              const s = wealthScore[p.id];
              return (
                <div key={p.id} className="p-4 rounded-xl bg-[#1c1b1b]">
                  <div className="flex items-center gap-2 mb-2">
                    <p.icon className={`w-3.5 h-3.5 ${p.color}`} />
                    <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: p.barColor }}>{p.label}</span>
                  </div>
                  <div className="flex items-end justify-between mb-2">
                    <span className="text-2xl font-headline font-extrabold text-[#e5e2e1]">{s.score}</span>
                    <span className="text-[9px] text-[#9a8f7d]">{s.detail}</span>
                  </div>
                  <PixelBar
                    pct={s.score}
                    totalBlocks={12}
                    colorFn={(i, filled) => {
                      const r = i / filled;
                      const base = p.barColor;
                      if (r < 0.3) return base + "99";
                      if (r < 0.6) return base + "bb";
                      if (r < 0.75) return base + "dd";
                      return base;
                    }}
                  />
                  {s.entries > 0 && (
                    <p className="text-[9px] text-[#9a8f7d] mt-1.5">{s.entries} {p.id === "financial" ? "transactions" : "logs"}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ DIARY CONTENT ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* ── Left: Entry Form + Feed (7 cols) ── */}
      <div className="lg:col-span-7 space-y-8">

        {/* ── Record Wealth Entry ── */}
        <section className="bg-[#1c1b1b] p-8 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl -mr-16 -mt-16" />
          <div className="relative z-10">
            <header className="mb-6">
              <h3 className="font-headline text-lg font-bold text-[#e5e2e1] tracking-tight">Record Wealth Entry</h3>
              <p className="text-[#d2c5b1] text-sm">ทุกการลงทุนใน Financial, Health, Knowledge คือการสะสม Wealth</p>
            </header>

            {/* 3 Pillar Tabs */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {pillars.map((p) => (
                <button
                  key={p.id}
                  onClick={() => { setActivePillar(p.id); setActiveType(p.types[0].id); }}
                  className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all border ${
                    activePillar === p.id
                      ? `${p.activeBg} ${p.border} ${p.color}`
                      : "bg-[#0e0e0e] border-transparent text-[#9a8f7d] hover:bg-[#2a2a2a]"
                  }`}
                >
                  <p.icon className={`w-5 h-5 ${activePillar === p.id ? p.color : ""}`} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">{p.label.split(" ")[0]}</span>
                  <span className="text-[8px] opacity-60">{p.subtitle}</span>
                </button>
              ))}
            </div>

            {/* Sub-type buttons */}
            <div className="flex flex-wrap gap-2 mb-6">
              {currentPillar.types.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveType(t.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all text-xs font-medium ${
                    activeType === t.id
                      ? `${currentPillar.activeBg} ${currentPillar.color} font-bold`
                      : "bg-[#2a2a2a] text-[#d2c5b1] hover:bg-[#353534]"
                  }`}
                >
                  <t.icon className={`w-4 h-4 ${activeType === t.id ? t.color : ""}`} />
                  {t.label}
                </button>
              ))}
            </div>

            {/* Form Fields — adapt to pillar */}
            <div className="space-y-4">
              {activePillar === "financial" ? (
                <>
                  {/* Asset Class selector (Buy/Sell) */}
                  {(activeType === "buy" || activeType === "sell") && (
                    <div>
                      <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Asset Class</label>
                      <div className="grid grid-cols-4 gap-2">
                        {([
                          { id: "stock" as const, label: "US Stock", icon: PieChart },
                          { id: "crypto" as const, label: "Crypto", icon: Bitcoin },
                          { id: "gold" as const, label: "Gold", icon: Layers },
                          { id: "other" as const, label: "Other", icon: Gem },
                        ]).map((ac) => (
                          <button key={ac.id} onClick={() => setAssetClass(ac.id)}
                            className={`p-3 rounded-lg flex flex-col items-center gap-1.5 transition-all text-[10px] font-bold uppercase tracking-wider ${
                              assetClass === ac.id ? "bg-gold/20 text-gold border border-gold/30" : "bg-[#0e0e0e] text-[#9a8f7d] hover:bg-[#2a2a2a] border border-transparent"
                            }`}>
                            <ac.icon className="w-4 h-4" />
                            {ac.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Income type selector */}
                  {activeType === "income" && (
                    <div>
                      <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Income Type</label>
                      <div className="grid grid-cols-2 gap-2">
                        {([
                          { id: "dividend" as const, label: "Dividend" },
                          { id: "salary" as const, label: "Salary / Bonus" },
                        ]).map((it) => (
                          <button key={it.id} onClick={() => setIncomeType(it.id)}
                            className={`p-3 rounded-lg text-xs font-bold transition-all ${
                              incomeType === it.id ? "bg-gold/20 text-gold border border-gold/30" : "bg-[#0e0e0e] text-[#9a8f7d] hover:bg-[#2a2a2a] border border-transparent"
                            }`}>{it.label}</button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── BUY/SELL US STOCK ── */}
                  {(activeType === "buy" || activeType === "sell") && assetClass === "stock" && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Ticker</label>
                        <input value={formTicker} onChange={e => setFormTicker(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="e.g. QQQI, META, MSFT" type="text" />
                        <div className="flex flex-wrap gap-2 mt-2 px-1">
                          <span className="text-[9px] uppercase tracking-wider text-[#d2c5b1]/40 self-center mr-1">Quick:</span>
                          {["MSTR","PLTR","QQQI","JEPI","META","NVO","LLY","MSFT"].map(t=><button key={t} onClick={() => setFormTicker(t)} className="px-2 py-1 rounded bg-[#2a2a2a] text-[10px] text-[#d2c5b1] hover:text-gold hover:bg-[#353534] transition-colors">{t}</button>)}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Shares</label>
                          <input value={formShares} onChange={e => setFormShares(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="15.41" type="number" step="0.01" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Price/Share (USD)</label>
                          <input value={formPriceUSD} onChange={e => setFormPriceUSD(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="$25.50" type="number" step="0.01" />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Total USD</label>
                          <div className="w-full bg-[#2a2a2a] rounded-lg p-3 text-sm font-headline font-bold text-blue-300">${(Number(formShares) * Number(formPriceUSD)).toFixed(2)}</div>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Rate (THB/USD)</label>
                          <input value={formRateTHB} onChange={e => setFormRateTHB(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="32.5" type="number" step="0.01" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-gold/60 font-bold px-1 block mb-2">Total THB</label>
                          <div className="w-full bg-[#2a2a2a] rounded-lg p-3 text-sm font-headline font-bold text-gold">฿{Math.round(Number(formShares) * Number(formPriceUSD) * Number(formRateTHB)).toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Broker</label>
                          <select value={formBroker} onChange={e => setFormBroker(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50">
                            <option value="webull">Webull</option><option value="dime">Dime</option><option value="ibkr">IBKR</option><option value="other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Date</label>
                          <input value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50" type="date" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── BUY/SELL CRYPTO ── */}
                  {(activeType === "buy" || activeType === "sell") && assetClass === "crypto" && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Coin</label>
                        <input value={formCoin} onChange={e => setFormCoin(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="e.g. BTC, SOL, ETH" type="text" />
                        <div className="flex flex-wrap gap-2 mt-2 px-1">
                          <span className="text-[9px] uppercase tracking-wider text-[#d2c5b1]/40 self-center mr-1">Quick:</span>
                          {["BTC","SOL","ETH"].map(t=><button key={t} onClick={() => setFormCoin(t)} className="px-2 py-1 rounded bg-[#2a2a2a] text-[10px] text-[#d2c5b1] hover:text-gold hover:bg-[#353534] transition-colors">{t}</button>)}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Amount (Coin)</label>
                          <input value={formCoinQty} onChange={e => setFormCoinQty(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="0.00634291" type="number" step="0.00000001" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Price/Unit (THB)</label>
                          <input value={formCoinPrice} onChange={e => setFormCoinPrice(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="฿2,800,000" type="number" />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-gold/60 font-bold px-1 block mb-2">Total THB</label>
                          <div className="w-full bg-[#2a2a2a] rounded-lg p-3 text-sm font-headline font-bold text-gold">฿{Math.round(Number(formCoinQty) * Number(formCoinPrice)).toLocaleString()}</div>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Exchange</label>
                          <select value={formExchange} onChange={e => setFormExchange(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50">
                            <option value="bitkub">Bitkub</option><option value="binance">Binance</option><option value="other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Date</label>
                          <input value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50" type="date" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── BUY/SELL GOLD ── */}
                  {(activeType === "buy" || activeType === "sell") && assetClass === "gold" && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Gold Type</label>
                        <select value={formGoldType} onChange={e => setFormGoldType(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50">
                          <option>ทองคำแท่ง 96.5%</option><option>ทองรูปพรรณ</option><option>กรอบพระทองคำ</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Weight (บาท)</label>
                          <input value={formGoldWeight} onChange={e => setFormGoldWeight(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="1" type="number" step="0.25" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Price/บาท (THB)</label>
                          <input value={formGoldPrice} onChange={e => setFormGoldPrice(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="฿64,750" type="number" />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-gold/60 font-bold px-1 block mb-2">Total THB</label>
                          <div className="w-full bg-[#2a2a2a] rounded-lg p-3 text-sm font-headline font-bold text-gold">฿{Math.round(Number(formGoldWeight) * Number(formGoldPrice)).toLocaleString()}</div>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Shop</label>
                          <input value={formGoldShop} onChange={e => setFormGoldShop(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="ฮั่วเซ่งเฮง" type="text" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Date</label>
                          <input value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50" type="date" />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Purpose</label>
                        <div className="flex flex-wrap gap-2">
                          {["ออม","ลงทุน","ของขวัญ","งานแต่ง"].map(p=><button key={p} onClick={() => setFormGoldPurpose(p)} className={`px-3 py-1.5 rounded-lg text-[10px] transition-colors ${formGoldPurpose === p ? "bg-gold/20 text-gold border border-gold/30" : "bg-[#353534] text-[#d2c5b1] hover:text-gold hover:bg-gold/10"}`}>{p}</button>)}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── BUY/SELL OTHER ASSET ── */}
                  {(activeType === "buy" || activeType === "sell") && assetClass === "other" && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Asset Name</label>
                        <input value={formAssetName} onChange={e => setFormAssetName(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="e.g. Rolex GMT Root Beer 126711CHNR" type="text" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Category</label>
                          <select value={formAssetCat} onChange={e => setFormAssetCat(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50">
                            <option>นาฬิกา</option><option>พระเครื่อง</option><option>กรอบพระ</option><option>อสังหาริมทรัพย์</option><option>Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Price (THB)</label>
                          <input value={formAssetPrice} onChange={e => setFormAssetPrice(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-xl font-headline font-bold text-gold focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="฿532,000" type="number" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Source</label>
                          <input value={formAssetSource} onChange={e => setFormAssetSource(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="ร้าน / แหล่งซื้อ" type="text" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Date</label>
                          <input value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50" type="date" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── INCOME — DIVIDEND ── */}
                  {activeType === "income" && incomeType === "dividend" && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Ticker</label>
                        <input value={formDivTicker} onChange={e => setFormDivTicker(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="e.g. QQQI, JEPI" type="text" />
                        <div className="flex flex-wrap gap-2 mt-2 px-1">
                          {["QQQI","JEPI","META","MSFT","NVO"].map(t=><button key={t} onClick={() => setFormDivTicker(t)} className="px-2 py-1 rounded bg-[#2a2a2a] text-[10px] text-[#d2c5b1] hover:text-gold hover:bg-[#353534] transition-colors">{t}</button>)}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Gross (USD)</label>
                          <input value={formDivGross} onChange={e => setFormDivGross(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="$12.50" type="number" step="0.01" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-red-400/60 font-bold px-1 block mb-2">Tax 15%</label>
                          <div className="w-full bg-[#2a2a2a] rounded-lg p-3 text-sm font-bold text-red-400">-${(Number(formDivGross) * 0.15).toFixed(2)}</div>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-blue-300/60 font-bold px-1 block mb-2">Net (USD)</label>
                          <div className="w-full bg-[#2a2a2a] rounded-lg p-3 text-sm font-headline font-bold text-blue-300">${(Number(formDivGross) * 0.85).toFixed(2)}</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Rate</label>
                          <input value={formDivRate} onChange={e => setFormDivRate(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="32.5" type="number" step="0.01" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-gold/60 font-bold px-1 block mb-2">Net THB</label>
                          <div className="w-full bg-[#2a2a2a] rounded-lg p-3 text-sm font-headline font-bold text-gold">฿{Math.round(Number(formDivGross) * 0.85 * Number(formDivRate)).toLocaleString()}</div>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Date</label>
                          <input value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50" type="date" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 px-1">
                        <input type="checkbox" checked={formReinvested} onChange={e => setFormReinvested(e.target.checked)} className="w-4 h-4 rounded bg-[#353534] border-none accent-gold" />
                        <span className="text-xs text-[#d2c5b1]">Reinvested — ปันผลนี้ reinvest กลับเข้า income layer แล้ว</span>
                      </div>
                    </div>
                  )}

                  {/* ── INCOME — SALARY/BONUS ── */}
                  {activeType === "income" && incomeType === "salary" && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Source</label>
                        <div className="flex flex-wrap gap-2">
                          {["เงินเดือน","โบนัส","รายได้เสริม","Freelance","Other"].map(s=><button key={s} onClick={() => setFormSalarySource(s)} className={`px-3 py-2 rounded-lg text-[10px] font-medium transition-colors ${formSalarySource === s ? "bg-gold/20 text-gold border border-gold/30" : "bg-[#353534] text-[#d2c5b1] hover:text-gold hover:bg-gold/10"}`}>{s}</button>)}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Amount (THB)</label>
                          <input value={formSalaryAmount} onChange={e => setFormSalaryAmount(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-xl font-headline font-bold text-gold focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="฿0" type="number" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Date</label>
                          <input value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50" type="date" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── SAVE ── */}
                  {activeType === "save" && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Amount (THB)</label>
                          <input value={formSaveAmount} onChange={e => setFormSaveAmount(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-xl font-headline font-bold text-gold focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/50" placeholder="฿0" type="number" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Date</label>
                          <input value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50" type="date" />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Destination</label>
                        <div className="flex flex-wrap gap-2">
                          {["Emergency Fund","War Chest","Fixed Deposit","Other"].map(d=><button key={d} onClick={() => setFormSaveDest(d)} className={`px-3 py-2 rounded-lg text-[10px] font-medium transition-colors ${formSaveDest === d ? "bg-gold/20 text-gold border border-gold/30" : "bg-[#353534] text-[#d2c5b1] hover:text-gold hover:bg-gold/10"}`}>{d}</button>)}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Notes — shared for all financial types */}
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Notes</label>
                    <textarea value={formNotes} onChange={e => setFormNotes(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 resize-none placeholder-[#9a8f7d]/50" placeholder="Describe the reason for this transaction..." rows={2} />
                  </div>
                </>
              ) : activePillar === "health" ? (
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
                    {activeType === "exercise" ? "Activity" : activeType === "supplement" ? "Product" : "Description"}
                  </label>
                  <input
                    value={activeType === "exercise" ? formExerciseActivity : activeType === "supplement" ? formSupplementProduct : formMedicalDesc}
                    onChange={e => activeType === "exercise" ? setFormExerciseActivity(e.target.value) : activeType === "supplement" ? setFormSupplementProduct(e.target.value) : setFormMedicalDesc(e.target.value)}
                    className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-emerald-400/50 placeholder-[#9a8f7d]/50"
                    placeholder={activeType === "exercise" ? "e.g. Gym, Running, Yoga, Swimming" : activeType === "supplement" ? "e.g. Whey Protein, Vitamin D, Omega-3" : "e.g. Health Checkup, Blood Test"}
                    type="text"
                  />
                  {activeType === "exercise" && (
                    <div className="flex flex-wrap gap-2 mt-2 px-1">
                      <span className="text-[9px] uppercase tracking-wider text-[#d2c5b1]/40 self-center mr-1">Quick:</span>
                      {["Gym", "Running", "Yoga", "Swimming", "Boxing"].map((t) => (
                        <button key={t} onClick={() => setFormExerciseActivity(t)} className="px-2 py-1 rounded bg-[#2a2a2a] text-[10px] text-[#d2c5b1] hover:text-emerald-400 hover:bg-[#353534] transition-colors">
                          {t}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
                    {activeType === "education" ? "Course / Seminar" : activeType === "book" ? "Book Title" : "Tool / Software"}
                  </label>
                  <input
                    value={formKnowledgeTitle}
                    onChange={e => setFormKnowledgeTitle(e.target.value)}
                    className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-purple-400/50 placeholder-[#9a8f7d]/50"
                    placeholder={activeType === "education" ? "e.g. Trading Course, MBA, Workshop" : activeType === "book" ? "e.g. The Psychology of Money" : "e.g. MacBook, TradingView Pro"}
                    type="text"
                  />
                </div>
              )}

              {activePillar === "financial" ? (
                null
              ) : (
                <>
                  {/* Health / Knowledge — Log-based, no Amount */}

                  {/* Sleep Performance */}
                  {activePillar === "health" && activeType === "sleep" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-4 rounded-xl bg-[#0e0e0e] text-center">
                          <Moon className="w-5 h-5 text-blue-300 mx-auto mb-2" />
                          <label className="text-[9px] uppercase tracking-widest text-blue-300/60 font-bold block mb-2">Sleep %</label>
                          <input value={formSleepPct} onChange={e => setFormSleepPct(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-2xl font-headline font-extrabold text-blue-300 text-center focus:outline-none focus:ring-1 focus:ring-blue-300/50 placeholder-[#9a8f7d]/50" placeholder="85" type="number" min="0" max="100" />
                        </div>
                        <div className="p-4 rounded-xl bg-[#0e0e0e] text-center">
                          <Heart className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
                          <label className="text-[9px] uppercase tracking-widest text-emerald-400/60 font-bold block mb-2">Recovery %</label>
                          <input value={formRecoveryPct} onChange={e => setFormRecoveryPct(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-2xl font-headline font-extrabold text-emerald-400 text-center focus:outline-none focus:ring-1 focus:ring-emerald-400/50 placeholder-[#9a8f7d]/50" placeholder="72" type="number" min="0" max="100" />
                        </div>
                        <div className="p-4 rounded-xl bg-[#0e0e0e] text-center">
                          <Activity className="w-5 h-5 text-orange-400 mx-auto mb-2" />
                          <label className="text-[9px] uppercase tracking-widest text-orange-400/60 font-bold block mb-2">Strain</label>
                          <input value={formStrain} onChange={e => setFormStrain(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-2xl font-headline font-extrabold text-orange-400 text-center focus:outline-none focus:ring-1 focus:ring-orange-400/50 placeholder-[#9a8f7d]/50" placeholder="12.5" type="number" min="0" max="21" step="0.1" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Hours Slept</label>
                          <input value={formHoursSlept} onChange={e => setFormHoursSlept(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-blue-300/50 placeholder-[#9a8f7d]/50" placeholder="7.5" type="number" step="0.1" />
                        </div>
                        <div>
                          <label className="text-[9px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Bedtime</label>
                          <input value={formBedtime} onChange={e => setFormBedtime(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-blue-300/50" type="time" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Exercise */}
                  {activePillar === "health" && activeType === "exercise" && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Duration (min)</label>
                        <input value={formExerciseDuration} onChange={e => setFormExerciseDuration(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-xl font-headline font-bold text-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400/50 placeholder-[#9a8f7d]/50" placeholder="60" type="number" />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Intensity</label>
                        <div className="flex gap-2 pt-2">
                          {["light", "medium", "hard"].map((lv) => (
                            <button key={lv} onClick={() => setFormExerciseIntensity(lv)} className={`flex-1 py-3 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors ${formExerciseIntensity === lv ? "bg-emerald-500/20 text-emerald-400 border border-emerald-400/30" : "bg-[#353534] text-[#d2c5b1] hover:bg-emerald-500/20 hover:text-emerald-400"}`}>{lv}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">Date</label>
                    <input value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full bg-[#353534] border-none rounded-lg p-4 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50" type="date" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
                      {activePillar === "health" ? "Log — บันทึกรายละเอียด" : "Log — สิ่งที่เรียนรู้"}
                    </label>
                    <textarea
                      value={activePillar === "health" ? formHealthLog : formKnowledgeLog}
                      onChange={e => activePillar === "health" ? setFormHealthLog(e.target.value) : setFormKnowledgeLog(e.target.value)}
                      className={`w-full bg-[#353534] border-none rounded-lg p-4 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 resize-none placeholder-[#9a8f7d]/50 ${
                        activePillar === "health" ? "focus:ring-emerald-400/50" : "focus:ring-purple-400/50"
                      }`}
                      placeholder={
                        activePillar === "health"
                          ? activeType === "sleep" ? "คุณภาพการนอนเป็นยังไง? ตื่นกี่ครั้ง? ฝันอะไร? รู้สึกสดชื่นไหม?"
                          : activeType === "exercise" ? "วันนี้ออกกำลังอะไร? รู้สึกยังไง? มีพัฒนาการอะไรบ้าง?"
                          : activeType === "supplement" ? "ทานอะไรบ้าง? ขนาด? รู้สึกต่างจากเดิมยังไง?"
                          : "ตรวจอะไร? ผลเป็นยังไง? แพทย์แนะนำอะไร?"
                          : activeType === "education" ? "เรียนอะไร? Key takeaway คืออะไร? จะนำไปใช้ยังไง?"
                          : activeType === "book" ? "อ่านถึงบทไหน? Quote หรือ Insight ที่สำคัญ?"
                          : "ใช้เครื่องมืออะไร? ช่วยเพิ่ม productivity ยังไง?"
                      }
                      rows={4}
                    />
                    <p className="text-[9px] text-[#9a8f7d] mt-1.5 px-1">
                      AI จะนำ log ทั้งหมดไปประเมิน Wealth Score ให้ทุกครั้งที่ขอ Consult
                    </p>
                  </div>
                </>
              )}

              <button
                onClick={handleCommit}
                disabled={submitLoading}
                className={`w-full py-4 rounded-lg font-headline font-extrabold tracking-tight hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2 ${
                  activePillar === "financial" ? "gold-gradient text-[#402d00]" :
                  activePillar === "health" ? "bg-emerald-500 text-white" :
                  "bg-purple-500 text-white"
                }`}
              >
                {submitSuccess ? (
                  <><Check className="w-4 h-4" /> Saved!</>
                ) : submitLoading ? (
                  "Saving..."
                ) : (
                  "Commit to Diary"
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Activity Feed */}
        <section className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[11px] uppercase tracking-[0.3em] text-[#d2c5b1] font-bold">Recent Flows</h4>
            <div className="flex items-center gap-2">
              {/* Filter pills */}
              {(["all", ...pillars.map(p => p.id)] as const).map((f) => {
                const p = pillars.find(pp => pp.id === f);
                return (
                  <button
                    key={f}
                    onClick={() => setFeedFilter(f)}
                    className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full transition-colors ${
                      feedFilter === f
                        ? f === "all" ? "bg-[#2a2a2a] text-[#e5e2e1]" : `${p?.bg} ${p?.color}`
                        : "text-[#9a8f7d] hover:text-[#d2c5b1]"
                    }`}
                  >
                    {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1, 3)}
                  </button>
                );
              })}
              <button className="flex items-center gap-1.5 text-xs text-gold font-bold hover:underline ml-2">
                <Download className="w-3 h-3" /> Export
              </button>
            </div>
          </div>

          {transactions
            .filter(tx => feedFilter === "all" || tx.pillar === feedFilter)
            .slice(0, 15)
            .map((tx, i) => {
            const FallbackIcon = categoryFallbackIcons[tx.icon];
            const ticker = getTicker(tx.title);
            const style = tickerStyles[ticker];
            const pillar = pillars.find(p => p.id === tx.pillar);

            return (
              <div
                key={i}
                className="bg-[#0e0e0e] p-5 rounded-xl flex items-center gap-5 group transition-all hover:bg-[#1c1b1b]"
              >
                <div className={`w-12 h-12 rounded-full ${style?.bg || categoryBg[tx.icon]} flex items-center justify-center`}>
                  {ticker && tx.icon !== "watch" ? (
                    <span className={`text-xs font-headline font-extrabold ${style?.text || "text-[#d2c5b1]"}`}>
                      {ticker.slice(0, 4)}
                    </span>
                  ) : (
                    <FallbackIcon className={`w-5 h-5 ${categoryColors[tx.icon]}`} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#e5e2e1] truncate">{tx.title}</p>
                      {pillar && <span className={`text-[7px] font-bold uppercase px-1.5 py-0.5 rounded ${pillar.bg} ${pillar.color}`}>{pillar.id.slice(0,3)}</span>}
                    </div>
                    <p className={`text-sm font-headline font-extrabold shrink-0 ml-3 ${tx.amountTHB >= 0 ? "text-blue-400" : "text-[#e5e2e1]"}`}>
                      {tx.amountTHB >= 0 ? "+" : "-"}{fmtTHB(tx.amountTHB)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-[#9a8f7d]">{tx.date}</span>
                    <span className="text-[10px] text-[#d2c5b1] truncate">{tx.subtitle}</span>
                  </div>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight className="w-4 h-4 text-[#d2c5b1]" />
                </div>
              </div>
            );
          })}
        </section>
      </div>

      {/* ── Right: Insights + Charts (5 cols) ── */}
      <div className="lg:col-span-5 space-y-8">
        {/* Pillar Breakdown */}
        <section className="glass-panel p-8 rounded-xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-gold/10 rounded-full blur-[80px]" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-4 h-4 text-gold" />
              <h3 className="font-headline text-lg font-bold text-[#e5e2e1]">Wealth Breakdown</h3>
            </div>
            <div className="space-y-5">
              {/* Financial */}
              <div className="p-4 rounded-lg bg-[#2a2a2a]/40 border-l-2 border-gold">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-bold text-gold uppercase tracking-widest">Financial</p>
                  <span className="text-sm font-headline font-bold text-gold">{fmtTHB(totalInvested)}</span>
                </div>
                <p className="text-[10px] text-[#d2c5b1] mb-2">
                  {stockTransactions.length + btcTransactions.length + 2} transactions ใน Stocks, Crypto, Gold, Watch
                </p>
                <PixelBar pct={Math.min((totalInvested / 5000000) * 100, 100)} totalBlocks={20} colorFn={(i, f) => {
                  const r = i / f; return r < 0.3 ? "#b8941d" : r < 0.6 ? "#d4a843" : r < 0.75 ? "#e5b84a" : "#F2C35B";
                }} />
                <p className="text-[9px] text-[#9a8f7d] mt-1">{((totalInvested / 5000000) * 100).toFixed(1)}% of ฿5M milestone</p>
              </div>

              {/* Health */}
              <div className="p-4 rounded-lg bg-[#2a2a2a]/40 border-l-2 border-emerald-400">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Health</p>
                  <span className="text-sm font-headline font-bold text-emerald-400">0 logs</span>
                </div>
                <p className="text-[10px] text-[#d2c5b1] mb-2">เริ่ม record ออกกำลังกาย, อาหารเสริม, ตรวจสุขภาพ</p>
                <PixelBar pct={0} totalBlocks={20} colorFn={() => "#1a1a1a"} />
                <p className="text-[8px] text-[#9a8f7d] mt-1 italic">AI ประเมิน score จาก log ความสม่ำเสมอ</p>
              </div>

              {/* Knowledge */}
              <div className="p-4 rounded-lg bg-[#2a2a2a]/40 border-l-2 border-purple-400">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-bold text-purple-400 uppercase tracking-widest">Knowledge</p>
                  <span className="text-sm font-headline font-bold text-purple-400">0 logs</span>
                </div>
                <p className="text-[10px] text-[#d2c5b1] mb-2">เริ่ม record คอร์ส, หนังสือ, เครื่องมือที่ใช้</p>
                <PixelBar pct={0} totalBlocks={20} colorFn={() => "#1a1a1a"} />
                <p className="text-[8px] text-[#9a8f7d] mt-1 italic">AI ประเมิน score จาก log การเรียนรู้</p>
              </div>
            </div>
          </div>
        </section>

        {/* Monthly Flow Chart */}
        <section className="bg-[#1c1b1b] p-8 rounded-xl">
          <h4 className="text-[11px] uppercase tracking-[0.3em] text-[#d2c5b1] mb-6 font-bold">Monthly Investment Flow</h4>
          <div className="flex items-end gap-[6px]" style={{ height: 220 }}>
            {monthlyData.map(([month, value]) => {
              const pct = value > 0 ? (value / maxMonthly) * 100 : 0;
              const label = month.slice(5);
              const monthShort: Record<string, string> = { "01":"Jan","02":"Feb","03":"Mar","04":"Apr","05":"May","06":"Jun","07":"Jul","08":"Aug","09":"Sep","10":"Oct","11":"Nov","12":"Dec" };
              const totalRows = 10;
              const filledRows = value > 0 ? Math.max(Math.round((pct / 100) * totalRows), 1) : 0;
              const getColor = (row: number) => {
                const ratio = row / totalRows;
                if (ratio < 0.25) return "#11cc44";
                if (ratio < 0.5) return "#33dd55";
                if (ratio < 0.75) return "#55ee66";
                return "#88ff88";
              };
              return (
                <div
                  key={month}
                  className="flex-1 flex flex-col items-center gap-1.5 relative"
                  onMouseEnter={() => setHoveredMonth(month)}
                  onMouseLeave={() => setHoveredMonth(null)}
                >
                  {hoveredMonth === month && value > 0 && (
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 bg-[#0e0e0e] border border-gold/30 rounded-lg px-2.5 py-1.5 z-10 whitespace-nowrap shadow-lg pointer-events-none">
                      <p className="text-[10px] font-bold text-gold">฿{value.toLocaleString()}</p>
                      <p className="text-[8px] text-[#9a8f7d]">{monthShort[label]} Investment</p>
                    </div>
                  )}
                  <div className="flex flex-col justify-end mx-auto" style={{ height: 150, width: "50%" }}>
                    {filledRows > 0 ? (
                      <div className="flex flex-col-reverse gap-[2px]">
                        {Array.from({ length: filledRows }).map((_, row) => {
                          const color = getColor(row);
                          return (
                            <div key={row} className="w-full rounded-[1px]" style={{ height: 13, backgroundColor: color, boxShadow: `0 0 5px ${color}50` }} />
                          );
                        })}
                      </div>
                    ) : (
                      <div className="w-full rounded-[1px]" style={{ height: 13, backgroundColor: "#252525" }} />
                    )}
                  </div>
                  <span className="text-[9px] text-[#9a8f7d] font-medium">{monthShort[label] || label}</span>
                  {value > 0 && <span className="text-[7px] text-[#d2c5b1]">{value >= 1_000_000 ? `${(value/1_000_000).toFixed(1)}M` : `${(value/1000).toFixed(0)}K`}</span>}
                </div>
              );
            })}
          </div>
        </section>

        {/* DCA Calendar */}
        <section className="bg-[#1c1b1b] rounded-xl overflow-hidden">
          {/* Calendar Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2a2a]">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-gold" />
              <h4 className="text-xs font-bold font-headline text-[#e5e2e1]">DCA Calendar</h4>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setCalMonth(p => { const d = new Date(p.year, p.month - 1); return { year: d.getFullYear(), month: d.getMonth() }; })} className="p-1 text-[#9a8f7d] hover:text-[#e5e2e1] transition-colors">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-bold text-[#e5e2e1] min-w-[80px] text-center">
                {new Date(calMonth.year, calMonth.month).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
              </span>
              <button onClick={() => setCalMonth(p => { const d = new Date(p.year, p.month + 1); return { year: d.getFullYear(), month: d.getMonth() }; })} className="p-1 text-[#9a8f7d] hover:text-[#e5e2e1] transition-colors">
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Mini Calendar Grid */}
          <div className="px-5 pt-3 pb-2">
            <div className="grid grid-cols-7 gap-1 mb-1">
              {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => (
                <span key={d} className="text-[8px] text-[#9a8f7d] text-center font-bold uppercase">{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {(() => {
                const firstDay = new Date(calMonth.year, calMonth.month, 1).getDay();
                const daysInMonth = new Date(calMonth.year, calMonth.month + 1, 0).getDate();
                const now = new Date();
                const isCurrentMonth = calMonth.year === now.getFullYear() && calMonth.month === now.getMonth();
                const todayDate = now.getDate();
                const cells = [];
                for (let i = 0; i < firstDay; i++) cells.push(<div key={`e${i}`} />);
                for (let day = 1; day <= daysInMonth; day++) {
                  const tasksOnDay = dcaTasks.filter(t => t.day === day && t.month === calMonth.month && t.year === calMonth.year);
                  const isToday = isCurrentMonth && day === todayDate;
                  const hasTasks = tasksOnDay.length > 0;
                  const allDone = hasTasks && tasksOnDay.every(t => t.done);
                  cells.push(
                    <button
                      key={day}
                      onClick={() => { setNewTaskDay(day); setShowAddTask(true); }}
                      className={`relative aspect-square rounded-md flex items-center justify-center text-[10px] font-medium transition-all ${
                        isToday ? "bg-gold/20 text-gold font-bold ring-1 ring-gold/40" :
                        hasTasks ? (allDone ? "bg-emerald-500/10 text-emerald-400" : "bg-gold/5 text-[#e5e2e1]") :
                        "text-[#9a8f7d] hover:bg-[#2a2a2a]"
                      }`}
                    >
                      {day}
                      {hasTasks && <span className={`absolute bottom-0.5 w-1 h-1 rounded-full ${allDone ? "bg-emerald-400" : "bg-gold"}`} />}
                    </button>
                  );
                }
                return cells;
              })()}
            </div>
          </div>

          {/* Task List for current month */}
          <div className="px-5 pb-4">
            <div className="flex items-center justify-between mb-2 mt-1">
              <span className="text-[9px] font-bold text-[#9a8f7d] uppercase tracking-widest">
                Tasks ({dcaTasks.filter(t => t.month === calMonth.month && t.year === calMonth.year).length})
              </span>
              <button onClick={() => setShowAddTask(!showAddTask)} className="text-[#9a8f7d] hover:text-gold transition-colors p-0.5">
                {showAddTask ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
              </button>
            </div>

            {/* Add Task Form */}
            {showAddTask && (
              <div className="p-3 rounded-lg bg-[#0e0e0e] mb-2 space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[8px] text-[#9a8f7d] uppercase tracking-wider block mb-1">Day</label>
                    <input type="number" min={1} max={31} value={newTaskDay} onChange={e => setNewTaskDay(Number(e.target.value))}
                      className="w-full bg-[#353534] border-none rounded p-1.5 text-[11px] font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 text-center" />
                  </div>
                  <div>
                    <label className="text-[8px] text-[#9a8f7d] uppercase tracking-wider block mb-1">Ticker</label>
                    <input type="text" value={newTaskTicker} onChange={e => setNewTaskTicker(e.target.value)} placeholder="QQQI"
                      className="w-full bg-[#353534] border-none rounded p-1.5 text-[11px] font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/40" />
                  </div>
                  <div>
                    <label className="text-[8px] text-[#9a8f7d] uppercase tracking-wider block mb-1">Amount</label>
                    <input type="number" value={newTaskAmount} onChange={e => setNewTaskAmount(e.target.value)} placeholder="25000"
                      className="w-full bg-[#353534] border-none rounded p-1.5 text-[11px] font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50 placeholder-[#9a8f7d]/40" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {["QQQI","JEPI","BTC","META","NVO","SOL","LLY","MSFT"].map(t => (
                    <button key={t} onClick={() => setNewTaskTicker(t)} className="px-1.5 py-0.5 rounded bg-[#2a2a2a] text-[8px] text-[#d2c5b1] hover:text-gold hover:bg-gold/10 transition-colors">{t}</button>
                  ))}
                </div>
                <button
                  onClick={async () => {
                    if (!newTaskTicker || !newTaskAmount) return;
                    try {
                      const task = await createDCATask({ day: newTaskDay, month: calMonth.month, year: calMonth.year, ticker: newTaskTicker.toUpperCase(), amount_thb: Number(newTaskAmount) });
                      setDcaTasks(prev => [...prev, task]);
                    } catch {}
                    setNewTaskTicker(""); setNewTaskAmount(""); setShowAddTask(false);
                  }}
                  className="w-full py-1.5 rounded gold-gradient text-[#402d00] text-[10px] font-bold hover:opacity-90 active:scale-[0.98]"
                >
                  Add Task
                </button>
              </div>
            )}

            {/* Task Items */}
            <div className="space-y-1 max-h-48 overflow-y-auto scrollbar-hidden">
              {dcaTasks
                .filter(t => t.month === calMonth.month && t.year === calMonth.year)
                .sort((a, b) => a.day - b.day)
                .map(task => {
                  const style = tickerStyles[task.ticker];
                  return (
                    <div key={task.id} className={`flex items-center gap-2.5 p-2 rounded-lg transition-all ${task.done ? "opacity-50" : "bg-[#0e0e0e]"}`}>
                      <button
                        onClick={() => {
                          const newDone = !task.done;
                          setDcaTasks(prev => prev.map(t => t.id === task.id ? { ...t, done: newDone } : t));
                          toggleDCATask(task.id, newDone).catch(() => setDcaTasks(prev => prev.map(t => t.id === task.id ? { ...t, done: !newDone } : t)));
                        }}
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          task.done ? "bg-emerald-500 border-emerald-500" : "border-[#4e4636] hover:border-gold"
                        }`}
                      >
                        {task.done && <Check className="w-2.5 h-2.5 text-white" />}
                      </button>
                      <span className="text-[9px] text-[#9a8f7d] w-4 shrink-0">{task.day}</span>
                      <span className={`text-[10px] font-bold ${style?.text || "text-[#e5e2e1]"}`}>{task.ticker}</span>
                      <span className="text-[10px] font-headline font-bold text-gold ml-auto">฿{task.amount_thb.toLocaleString()}</span>
                      <button onClick={() => { deleteDCATask(task.id).catch(() => {}); setDcaTasks(prev => prev.filter(t => t.id !== task.id)); }} className="text-[#9a8f7d] hover:text-red-400 transition-colors p-0.5 opacity-0 group-hover:opacity-100">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })}
              {dcaTasks.filter(t => t.month === calMonth.month && t.year === calMonth.year).length === 0 && (
                <p className="text-[10px] text-[#9a8f7d] text-center py-4 italic">ยังไม่มีแผน DCA เดือนนี้</p>
              )}
            </div>

            {/* Monthly Summary */}
            {dcaTasks.filter(t => t.month === calMonth.month && t.year === calMonth.year).length > 0 && (
              <div className="flex items-center justify-between pt-2 mt-2 border-t border-[#2a2a2a]">
                <span className="text-[9px] text-[#9a8f7d]">
                  {dcaTasks.filter(t => t.month === calMonth.month && t.year === calMonth.year && t.done).length}/{dcaTasks.filter(t => t.month === calMonth.month && t.year === calMonth.year).length} completed
                </span>
                <span className="text-[11px] font-headline font-bold text-gold">
                  ฿{dcaTasks.filter(t => t.month === calMonth.month && t.year === calMonth.year).reduce((s, t) => s + t.amount_thb, 0).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Wealth Assistant Chat */}
        <section className="bg-[#1c1b1b] rounded-xl overflow-hidden flex flex-col" style={{ height: 420 }}>
          {/* Header */}
          <div className="flex items-center gap-2.5 px-5 py-3 border-b border-[#2a2a2a]">
            <div className="w-2 h-2 rounded-full bg-gold" />
            <span className="text-xs font-bold font-headline text-[#e5e2e1]">Wealth Assistant</span>
            <span className="text-[8px] text-[#9a8f7d] ml-auto">{chatMessages.length > 0 ? `${chatMessages.length} messages` : "Ask anything"}</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scrollbar-hidden">
            {chatMessages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center opacity-50">
                <MessageSquare className="w-8 h-8 text-gold/30 mb-3" />
                <p className="text-[11px] text-[#9a8f7d]">ถามเกี่ยวกับพอร์ตของคุณ</p>
                <div className="flex flex-wrap gap-1.5 mt-3 justify-center">
                  {["วิเคราะห์พอร์ต", "แผน DCA เดือนนี้", "ควรขายอะไร?"].map((q) => (
                    <button key={q} onClick={() => sendChat(q)} className="text-[9px] px-2.5 py-1 rounded-full bg-[#2a2a2a] text-[#d2c5b1] hover:text-gold hover:bg-gold/10 transition-colors">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 ${
                  msg.role === "user"
                    ? "bg-gold/15 text-[#e5e2e1]"
                    : "bg-[#0e0e0e] text-[#d2c5b1] border border-[#2a2a2a]"
                }`}>
                  <p className="text-[11px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  <span className="text-[8px] text-[#9a8f7d] mt-1 block text-right">{msg.time}</span>
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-[#0e0e0e] border border-[#2a2a2a] rounded-xl px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-[#2a2a2a]">
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendChat()}
                placeholder="Ask Wealth Assistant..."
                className="flex-1 bg-[#0e0e0e] border border-[#2a2a2a] rounded-lg px-3.5 py-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-gold/40 placeholder-[#9a8f7d]/50"
                disabled={chatLoading}
              />
              <button
                onClick={() => sendChat()}
                disabled={chatLoading || !chatInput.trim()}
                className="gold-gradient px-3 rounded-lg flex items-center justify-center hover:opacity-90 disabled:opacity-30 active:scale-[0.96] transition-all"
              >
                <SendHorizontal className="w-4 h-4 text-[#402d00]" />
              </button>
            </div>
          </div>
        </section>

        {/* Atelier Quote */}
        <section className="italic text-center px-12 py-8 opacity-40">
          <p className="text-sm font-light text-[#d2c5b1]">
            &ldquo;Wealth is not just what you earn, but how you invest in your body, mind, and future.&rdquo;
          </p>
        </section>
      </div>
    </div>
    </div>
  );
}
