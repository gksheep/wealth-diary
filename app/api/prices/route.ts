import { NextResponse } from "next/server";

const STOCK_TICKERS = [
  "MSTR",
  "HIMS",
  "RKLB",
  "MSFT",
  "NVO",
  "META",
  "QQQI",
  "PLTR",
  "JEPI",
];

const CRYPTO_IDS = {
  bitcoin: "BTC",
  solana: "SOL",
};

interface StockPrice {
  ticker: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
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

let cache: {
  data: { stocks: StockPrice[]; crypto: CryptoPrice[]; gold: GoldPrice; usdthb: number } | null;
  timestamp: number;
} = { data: null, timestamp: 0 };

const CACHE_TTL = 60_000; // 60 seconds

async function fetchStockPrices(): Promise<StockPrice[]> {
  const results: StockPrice[] = [];

  // Fetch all stocks in parallel
  const promises = STOCK_TICKERS.map(async (ticker) => {
    try {
      const res = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=2d`,
        {
          headers: {
            "User-Agent": "Mozilla/5.0",
          },
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const meta = data.chart?.result?.[0]?.meta;
      if (!meta) return null;

      const price = meta.regularMarketPrice ?? 0;
      const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? price;
      const change = price - prevClose;
      const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0;

      return {
        ticker,
        price,
        change,
        changePercent,
        currency: "USD",
      } as StockPrice;
    } catch {
      return null;
    }
  });

  const settled = await Promise.all(promises);
  for (const item of settled) {
    if (item) results.push(item);
  }

  return results;
}

async function fetchCryptoPrices(): Promise<CryptoPrice[]> {
  try {
    const ids = Object.keys(CRYPTO_IDS).join(",");
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
    );
    if (!res.ok) return [];
    const data = await res.json();

    return Object.entries(CRYPTO_IDS).map(([id, symbol]) => ({
      id,
      symbol,
      price_usd: data[id]?.usd ?? 0,
      change_24h: data[id]?.usd_24h_change ?? 0,
    }));
  } catch {
    return [];
  }
}

async function fetchGoldPrice(): Promise<GoldPrice> {
  try {
    // Use a simple gold price API
    const res = await fetch(
      "https://api.metalpriceapi.com/v1/latest?api_key=demo&base=XAU&currencies=THB"
    );
    if (res.ok) {
      const data = await res.json();
      if (data.rates?.THB) {
        // Convert per troy ounce to per baht weight (15.244 grams)
        const perOunce = data.rates.THB;
        const perBahtWeight = (perOunce / 31.1035) * 15.244;
        return { buy: Math.round(perBahtWeight), sell: Math.round(perBahtWeight * 0.995), change: 0 };
      }
    }
  } catch {
    // fallback
  }

  // Fallback: approximate Thai gold price
  try {
    const res = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=tether-gold&vs_currencies=thb&include_24hr_change=true");
    if (res.ok) {
      const data = await res.json();
      const pricePerOz = data["tether-gold"]?.thb ?? 0;
      const change = data["tether-gold"]?.thb_24h_change ?? 0;
      // Convert per troy ounce to per baht weight
      const perBahtWeight = (pricePerOz / 31.1035) * 15.244;
      return { buy: Math.round(perBahtWeight), sell: Math.round(perBahtWeight * 0.995), change };
    }
  } catch {
    // fallback
  }

  return { buy: 0, sell: 0, change: 0 };
}

export async function GET() {
  const now = Date.now();

  // Return cached data if fresh
  if (cache.data && now - cache.timestamp < CACHE_TTL) {
    return NextResponse.json(cache.data);
  }

  // Fetch USDTHB rate
  let usdthb = 32.5; // fallback
  try {
    const fxRes = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=thb"
    );
    if (fxRes.ok) {
      const fxData = await fxRes.json();
      if (fxData.tether?.thb) {
        usdthb = fxData.tether.thb;
      }
    }
  } catch {
    // use fallback
  }

  // Fetch all in parallel
  const [stocks, crypto, gold] = await Promise.all([
    fetchStockPrices(),
    fetchCryptoPrices(),
    fetchGoldPrice(),
  ]);

  const result = { stocks, crypto, gold, usdthb };
  cache = { data: result, timestamp: now };

  return NextResponse.json(result);
}
