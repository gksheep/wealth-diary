import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const pillar = searchParams.get("pillar");
  const entryType = searchParams.get("entry_type");
  const limit = Number(searchParams.get("limit")) || 50;

  let query = supabase
    .from("diary_entries")
    .select("*")
    .eq("user_id", user.id)
    .order("entry_date", { ascending: false })
    .limit(limit);

  if (pillar) query = query.eq("pillar", pillar);
  if (entryType) query = query.eq("entry_type", entryType);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { pillar, entry_type, asset_class, entry_date, amount_thb, notes, data: entryData } = body;

  if (!pillar || !entry_type || !entry_date) {
    return NextResponse.json({ error: "Missing required fields: pillar, entry_type, entry_date" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("diary_entries")
    .insert({
      user_id: user.id,
      pillar,
      entry_type,
      asset_class: asset_class || null,
      entry_date,
      amount_thb: amount_thb || null,
      notes: notes || null,
      data: entryData || {},
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
