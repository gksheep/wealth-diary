import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { stockTransactions, btcTransactions, goldHolding, watchCollection } from "@/lib/portfolio-data";

// One-time seed endpoint — call POST /api/seed to populate existing data
export async function POST() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const entries: {
    user_id: string;
    pillar: string;
    entry_type: string;
    asset_class: string;
    entry_date: string;
    amount_thb: number;
    notes: string | null;
    data: Record<string, unknown>;
  }[] = [];

  // Stock transactions
  for (const t of stockTransactions) {
    entries.push({
      user_id: user.id,
      pillar: "financial",
      entry_type: t.action.toLowerCase(),
      asset_class: "stock",
      entry_date: t.date,
      amount_thb: t.netAmountTHB,
      notes: null,
      data: {
        ticker: t.ticker,
        shares: t.shares,
        price_usd: t.priceUSD,
        total_usd: t.netAmountUSD,
        rate_thb: t.netAmountTHB / t.netAmountUSD,
        broker: "webull",
      },
    });
  }

  // BTC transactions
  for (const t of btcTransactions) {
    entries.push({
      user_id: user.id,
      pillar: "financial",
      entry_type: t.type.toLowerCase(),
      asset_class: "crypto",
      entry_date: t.date,
      amount_thb: t.amountTHB,
      notes: null,
      data: {
        coin: "BTC",
        quantity: t.quantity,
        price_per_unit_thb: t.pricePerUnit,
        exchange: "bitkub",
      },
    });
  }

  // Gold
  entries.push({
    user_id: user.id,
    pillar: "financial",
    entry_type: "buy",
    asset_class: "gold",
    entry_date: goldHolding.purchaseDate,
    amount_thb: goldHolding.totalCostTHB,
    notes: goldHolding.note,
    data: {
      gold_type: "ทองคำแท่ง 96.5%",
      weight_baht: goldHolding.weightBaht,
      price_per_baht: goldHolding.costPerBaht,
    },
  });

  // Watches
  for (const w of watchCollection) {
    entries.push({
      user_id: user.id,
      pillar: "financial",
      entry_type: "buy",
      asset_class: "other",
      entry_date: w.purchaseDate,
      amount_thb: w.purchasePriceTHB,
      notes: w.note,
      data: {
        asset_name: w.name,
        category: "นาฬิกา",
        source: `Ref. ${w.ref}`,
      },
    });
  }

  // Insert diary entries
  const { error: diaryErr } = await supabase
    .from("diary_entries")
    .insert(entries);

  if (diaryErr) return NextResponse.json({ error: diaryErr.message, step: "diary" }, { status: 500 });

  // Seed DCA tasks
  const dcaTasks = [
    { user_id: user.id, day: 5, month: 2, year: 2026, ticker: "QQQI", amount_thb: 26321, done: true },
    { user_id: user.id, day: 5, month: 2, year: 2026, ticker: "JEPI", amount_thb: 21122, done: true },
    { user_id: user.id, day: 5, month: 2, year: 2026, ticker: "NVO", amount_thb: 15793, done: true },
    { user_id: user.id, day: 16, month: 2, year: 2026, ticker: "BTC", amount_thb: 15000, done: true },
    { user_id: user.id, day: 16, month: 2, year: 2026, ticker: "META", amount_thb: 10561, done: true },
    { user_id: user.id, day: 16, month: 2, year: 2026, ticker: "MSFT", amount_thb: 5264, done: true },
    { user_id: user.id, day: 21, month: 2, year: 2026, ticker: "Gold", amount_thb: 424500, done: true },
    { user_id: user.id, day: 5, month: 3, year: 2026, ticker: "QQQI", amount_thb: 25000, done: false },
    { user_id: user.id, day: 5, month: 3, year: 2026, ticker: "JEPI", amount_thb: 15000, done: false },
    { user_id: user.id, day: 10, month: 3, year: 2026, ticker: "NVO", amount_thb: 15000, done: false },
    { user_id: user.id, day: 10, month: 3, year: 2026, ticker: "LLY", amount_thb: 10000, done: false },
    { user_id: user.id, day: 15, month: 3, year: 2026, ticker: "META", amount_thb: 10000, done: false },
    { user_id: user.id, day: 15, month: 3, year: 2026, ticker: "MSFT", amount_thb: 5000, done: false },
    { user_id: user.id, day: 20, month: 3, year: 2026, ticker: "BTC", amount_thb: 20000, done: false },
  ];

  const { error: dcaErr } = await supabase.from("dca_tasks").insert(dcaTasks);
  if (dcaErr) return NextResponse.json({ error: dcaErr.message, step: "dca" }, { status: 500 });

  // Seed default settings
  const { error: settErr } = await supabase
    .from("user_settings")
    .upsert({ user_id: user.id });

  if (settErr) return NextResponse.json({ error: settErr.message, step: "settings" }, { status: 500 });

  return NextResponse.json({
    success: true,
    diary_entries: entries.length,
    dca_tasks: dcaTasks.length,
  });
}
