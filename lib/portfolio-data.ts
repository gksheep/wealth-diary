// Real portfolio data from user's Google Sheets exports

export interface StockTransaction {
  date: string;
  ticker: string;
  action: "Buy" | "Sell";
  shares: number;
  priceUSD: number;
  netAmountUSD: number;
  netAmountTHB: number;
}

export interface CryptoTransaction {
  date: string;
  type: "Buy" | "Sell";
  amountTHB: number;
  pricePerUnit: number;
  quantity: number;
  totalHolding: number;
  avgCost: number;
  pnl?: number;
  coin: "BTC" | "SOL";
}

// ── US Stock Transactions ──
export const stockTransactions: StockTransaction[] = [
  { date: "2026-01-31", ticker: "QQQI", action: "Buy", shares: 45.90, priceUSD: 53.38, netAmountUSD: 2450, netAmountTHB: 79613 },
  { date: "2026-01-31", ticker: "QQQI", action: "Buy", shares: 68.82, priceUSD: 54.61, netAmountUSD: 3758, netAmountTHB: 122130 },
  { date: "2026-01-31", ticker: "QQQI", action: "Buy", shares: 61.17, priceUSD: 53.23, netAmountUSD: 3256, netAmountTHB: 105804 },
  { date: "2026-01-31", ticker: "PLTR", action: "Buy", shares: 60.00, priceUSD: 169.42, netAmountUSD: 10165, netAmountTHB: 330309 },
  { date: "2026-01-31", ticker: "RKLB", action: "Buy", shares: 57.41, priceUSD: 83.62, netAmountUSD: 4800, netAmountTHB: 155976 },
  { date: "2026-01-31", ticker: "HIMS", action: "Buy", shares: 123.91, priceUSD: 29.90, netAmountUSD: 3705, netAmountTHB: 120397 },
  { date: "2026-01-31", ticker: "QQQI", action: "Buy", shares: 55.83, priceUSD: 53.65, netAmountUSD: 2995, netAmountTHB: 97330 },
  { date: "2026-01-31", ticker: "JEPI", action: "Buy", shares: 35.12, priceUSD: 56.92, netAmountUSD: 1999, netAmountTHB: 64953 },
  { date: "2026-01-31", ticker: "META", action: "Buy", shares: 10.65, priceUSD: 656.33, netAmountUSD: 6990, netAmountTHB: 227153 },
  { date: "2026-01-31", ticker: "MSTR", action: "Buy", shares: 68.51, priceUSD: 268.21, netAmountUSD: 18376, netAmountTHB: 597123 },
  { date: "2026-01-31", ticker: "MSFT", action: "Buy", shares: 3.26, priceUSD: 487.80, netAmountUSD: 1591, netAmountTHB: 51711 },
  { date: "2026-01-31", ticker: "PLTR", action: "Buy", shares: 6.37, priceUSD: 148.64, netAmountUSD: 948, netAmountTHB: 30791 },
  { date: "2026-01-31", ticker: "PLTR", action: "Buy", shares: 7.65, priceUSD: 148.45, netAmountUSD: 1135, netAmountTHB: 36882 },
  { date: "2026-01-31", ticker: "RKLB", action: "Buy", shares: 16.64, priceUSD: 83.69, netAmountUSD: 1393, netAmountTHB: 45258 },
  { date: "2026-02-06", ticker: "MSTR", action: "Buy", shares: 39.03, priceUSD: 128.11, netAmountUSD: 5000, netAmountTHB: 162475 },
  { date: "2026-02-06", ticker: "NVO", action: "Buy", shares: 42.68, priceUSD: 46.86, netAmountUSD: 2000, netAmountTHB: 64990 },
  { date: "2026-02-06", ticker: "PLTR", action: "Buy", shares: 18.34, priceUSD: 136.34, netAmountUSD: 2500, netAmountTHB: 81237 },
  { date: "2026-02-06", ticker: "QQQI", action: "Buy", shares: 29.72, priceUSD: 52.79, netAmountUSD: 1569, netAmountTHB: 50985 },
  { date: "2026-02-17", ticker: "QQQI", action: "Buy", shares: 5.08, priceUSD: 52.24, netAmountUSD: 266, netAmountTHB: 8645 },
  { date: "2026-02-17", ticker: "PLTR", action: "Buy", shares: 3.11, priceUSD: 128.78, netAmountUSD: 400, netAmountTHB: 12998 },
  { date: "2026-02-17", ticker: "MSTR", action: "Buy", shares: 6.21, priceUSD: 128.89, netAmountUSD: 800, netAmountTHB: 25996 },
  { date: "2026-02-19", ticker: "MSTR", action: "Buy", shares: 12.29, priceUSD: 122.04, netAmountUSD: 1500, netAmountTHB: 48742 },
  { date: "2026-02-19", ticker: "PLTR", action: "Buy", shares: 7.62, priceUSD: 131.27, netAmountUSD: 1000, netAmountTHB: 32495 },
  { date: "2026-02-19", ticker: "RKLB", action: "Buy", shares: 13.50, priceUSD: 74.05, netAmountUSD: 1000, netAmountTHB: 32495 },
  { date: "2026-02-19", ticker: "QQQI", action: "Buy", shares: 25.00, priceUSD: 52.01, netAmountUSD: 1300, netAmountTHB: 42243 },
  { date: "2026-02-19", ticker: "MSTR", action: "Buy", shares: 20.22, priceUSD: 123.44, netAmountUSD: 2496, netAmountTHB: 81107 },
  { date: "2026-02-19", ticker: "PLTR", action: "Buy", shares: 6.04, priceUSD: 132.31, netAmountUSD: 799, netAmountTHB: 25954 },
  { date: "2026-02-19", ticker: "QQQI", action: "Buy", shares: 10.77, priceUSD: 52.03, netAmountUSD: 560, netAmountTHB: 18202 },
  { date: "2026-03-05", ticker: "QQQI", action: "Buy", shares: 15.41, priceUSD: 52.56, netAmountUSD: 810, netAmountTHB: 26321 },
  { date: "2026-03-05", ticker: "JEPI", action: "Buy", shares: 11.08, priceUSD: 58.66, netAmountUSD: 650, netAmountTHB: 21122 },
  { date: "2026-03-05", ticker: "NVO", action: "Buy", shares: 12.57, priceUSD: 38.67, netAmountUSD: 486, netAmountTHB: 15793 },
  { date: "2026-03-16", ticker: "META", action: "Buy", shares: 0.52, priceUSD: 628.37, netAmountUSD: 325, netAmountTHB: 10561 },
  { date: "2026-03-16", ticker: "MSFT", action: "Buy", shares: 0.41, priceUSD: 397.34, netAmountUSD: 162, netAmountTHB: 5264 },
];

// ── BTC Transactions ──
export const btcTransactions: CryptoTransaction[] = [
  { date: "2025-11-03", type: "Buy", amountTHB: 20000, pricePerUnit: 3500000, quantity: 0.0057, totalHolding: 0.0057, avgCost: 3508772, coin: "BTC" },
  { date: "2025-11-04", type: "Buy", amountTHB: 20000, pricePerUnit: 3420000, quantity: 0.005833, totalHolding: 0.01153, avgCost: 3468208, coin: "BTC" },
  { date: "2025-11-07", type: "Buy", amountTHB: 10000, pricePerUnit: 3250000, quantity: 0.003069, totalHolding: 0.01460, avgCost: 3424056, coin: "BTC" },
  { date: "2025-11-14", type: "Buy", amountTHB: 10000, pricePerUnit: 3050000, quantity: 0.003270, totalHolding: 0.01787, avgCost: 3357008, coin: "BTC" },
  { date: "2025-11-15", type: "Buy", amountTHB: 5000, pricePerUnit: 3100000, quantity: 0.001609, totalHolding: 0.01948, avgCost: 3336426, coin: "BTC" },
  { date: "2025-11-18", type: "Buy", amountTHB: 10000, pricePerUnit: 2900000, quantity: 0.003440, totalHolding: 0.02292, avgCost: 3272025, coin: "BTC" },
  { date: "2025-11-23", type: "Buy", amountTHB: 20000, pricePerUnit: 2780000, quantity: 0.007176, totalHolding: 0.03010, avgCost: 3156373, coin: "BTC" },
  { date: "2025-11-23", type: "Buy", amountTHB: 25000, pricePerUnit: 2832000, quantity: 0.008806, totalHolding: 0.03890, avgCost: 3084559, coin: "BTC" },
  { date: "2025-11-26", type: "Buy", amountTHB: 15000, pricePerUnit: 2787442, quantity: 0.005368, totalHolding: 0.04427, avgCost: 3049381, coin: "BTC" },
  { date: "2025-12-01", type: "Buy", amountTHB: 20000, pricePerUnit: 2700000, quantity: 0.007389, totalHolding: 0.05166, avgCost: 3000377, coin: "BTC" },
  { date: "2025-12-16", type: "Buy", amountTHB: 10709, pricePerUnit: 2741815, quantity: 0.003896, totalHolding: 0.05556, avgCost: 2982726, coin: "BTC" },
  { date: "2025-12-16", type: "Buy", amountTHB: 9291, pricePerUnit: 2741815, quantity: 0.003380, totalHolding: 0.05894, avgCost: 2969304, coin: "BTC" },
  { date: "2025-12-16", type: "Buy", amountTHB: 10000, pricePerUnit: 2720000, quantity: 0.003667, totalHolding: 0.06260, avgCost: 2955099, coin: "BTC" },
  { date: "2026-01-05", type: "Buy", amountTHB: 8000, pricePerUnit: 2907800, quantity: 0.002744, totalHolding: 0.06535, avgCost: 2953419, coin: "BTC" },
  { date: "2026-01-22", type: "Buy", amountTHB: 20000, pricePerUnit: 2800000, quantity: 0.007125, totalHolding: 0.07247, avgCost: 2939026, coin: "BTC" },
  { date: "2026-01-29", type: "Buy", amountTHB: 9458, pricePerUnit: 2688689, quantity: 0.003509, totalHolding: 0.07598, avgCost: 2927776, coin: "BTC" },
  { date: "2026-01-29", type: "Buy", amountTHB: 542, pricePerUnit: 2688824, quantity: 0.000201, totalHolding: 0.07618, avgCost: 2927163, coin: "BTC" },
  { date: "2026-01-29", type: "Buy", amountTHB: 4607, pricePerUnit: 2690001, quantity: 0.001709, totalHolding: 0.07789, avgCost: 2922109, coin: "BTC" },
  { date: "2026-01-30", type: "Buy", amountTHB: 4999, pricePerUnit: 2571865, quantity: 0.001939, totalHolding: 0.07983, avgCost: 2913759, coin: "BTC" },
  { date: "2026-01-30", type: "Buy", amountTHB: 13816, pricePerUnit: 2572552, quantity: 0.005357, totalHolding: 0.08519, avgCost: 2892707, coin: "BTC" },
  { date: "2026-01-30", type: "Buy", amountTHB: 593, pricePerUnit: 2572552, quantity: 0.000230, totalHolding: 0.08542, avgCost: 2891862, coin: "BTC" },
  { date: "2026-01-30", type: "Buy", amountTHB: 591, pricePerUnit: 2572312, quantity: 0.000229, totalHolding: 0.08565, avgCost: 2891024, coin: "BTC" },
  { date: "2026-02-01", type: "Buy", amountTHB: 30050, pricePerUnit: 2500000, quantity: 0.011990, totalHolding: 0.09764, avgCost: 2843775, coin: "BTC" },
  { date: "2026-03-16", type: "Buy", amountTHB: 15000, pricePerUnit: 2358930, quantity: 0.006343, totalHolding: 0.10398, avgCost: 2814560, coin: "BTC" },
];

// ── SOL Transactions (latest total) ──
export const solTotalHolding = 105.10;
export const solAvgCost = 3259.83; // THB per SOL
export const solTotalInvested = 342474; // THB

// ── Gold Holdings ──
export const goldHolding = {
  weightBaht: 12, // น้ำหนักทอง 12 บาท
  costPerBaht: 64750, // ต้นทุนเฉลี่ยบาทละ 64,750 บาท (ซื้อ 2 ครั้ง: 6 บาทแรกก่อนหน้า + 6 บาทหลัง ฿70,450 เมื่อ 22 มี.ค.)
  totalCostTHB: 12 * 64750, // = 777,000 บาท
  purchaseDate: "2026-03-22",
  note: "ทองคำแท่ง 12 บาท",
};

// ── Watch Collection ──
export const watchCollection = [
  {
    name: "Rolex GMT-Master II Root Beer",
    ref: "126711CHNR",
    purchaseDate: "2026-03-16",
    purchasePriceTHB: 532000,
    estimatedValueTHB: 532000, // ราคาตลาดมือสองประมาณเท่าทุน
    note: "ซื้อวันที่ 16 มี.ค. 2026 ระหว่าง DCA BTC + META + MSFT",
  },
];

export function getWatchTotalCost() {
  return watchCollection.reduce((s, w) => s + w.purchasePriceTHB, 0);
}

export function getWatchTotalValue() {
  return watchCollection.reduce((s, w) => s + w.estimatedValueTHB, 0);
}

// ── Summary Calculations ──
export function getStockHoldings() {
  const holdings: Record<string, { shares: number; totalCostUSD: number; totalCostTHB: number }> = {};

  for (const tx of stockTransactions) {
    if (!holdings[tx.ticker]) {
      holdings[tx.ticker] = { shares: 0, totalCostUSD: 0, totalCostTHB: 0 };
    }
    if (tx.action === "Buy") {
      holdings[tx.ticker].shares += tx.shares;
      holdings[tx.ticker].totalCostUSD += tx.netAmountUSD;
      holdings[tx.ticker].totalCostTHB += tx.netAmountTHB;
    }
  }

  return Object.entries(holdings).map(([ticker, data]) => ({
    ticker,
    shares: data.shares,
    avgCostUSD: data.totalCostUSD / data.shares,
    totalCostUSD: data.totalCostUSD,
    totalCostTHB: data.totalCostTHB,
  }));
}

export function getTotalStockCostTHB() {
  return stockTransactions.reduce((sum, tx) => sum + tx.netAmountTHB, 0);
}

export function getBTCHolding() {
  const last = btcTransactions[btcTransactions.length - 1];
  return {
    totalBTC: last.totalHolding,
    avgCostTHB: last.avgCost,
    totalInvestedTHB: btcTransactions.reduce((s, t) => s + t.amountTHB, 0),
  };
}

export function getRecentTransactions(limit = 5) {
  const all = [
    ...stockTransactions.map((t) => ({
      date: t.date,
      title: `${t.action} ${t.ticker}`,
      amountTHB: t.action === "Buy" ? -t.netAmountTHB : t.netAmountTHB,
      type: "stock" as const,
    })),
    ...btcTransactions.map((t) => ({
      date: t.date,
      title: `${t.type} BTC`,
      amountTHB: t.type === "Buy" ? -t.amountTHB : t.amountTHB,
      type: "crypto" as const,
    })),
    {
      date: goldHolding.purchaseDate,
      title: `Buy Gold ${goldHolding.weightBaht} บาท`,
      amountTHB: -goldHolding.totalCostTHB,
      type: "gold" as const,
    },
    ...watchCollection.map((w) => ({
      date: w.purchaseDate,
      title: `Buy ${w.name}`,
      amountTHB: -w.purchasePriceTHB,
      type: "watch" as const,
    })),
  ];

  return all.sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}
