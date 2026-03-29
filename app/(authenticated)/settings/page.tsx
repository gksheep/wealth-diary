"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { fetchSettings, updateSettings } from "@/lib/api";
import {
  User,
  Target,
  Palette,
  Shield,
  LogOut,
  Save,
  Check,
  Loader2,
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const supabase = createClient();

  // Loading
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // FIRE Goals
  const [retireAge, setRetireAge] = useState("45");
  const [passiveIncome, setPassiveIncome] = useState("500000");
  const [dcaBudget, setDcaBudget] = useState("100000");
  const [currentAge, setCurrentAge] = useState("34");

  // Display
  const [currency, setCurrency] = useState<"THB" | "USD">("THB");
  const [language, setLanguage] = useState<"th" | "en">("th");

  // Profile
  const [displayName, setDisplayName] = useState("GKSHEEP");

  // Save state
  const [saved, setSaved] = useState(false);

  // Load settings from DB
  useEffect(() => {
    fetchSettings()
      .then((s) => {
        setCurrentAge(String(s.current_age));
        setRetireAge(String(s.retire_age));
        setPassiveIncome(String(s.passive_income));
        setDcaBudget(String(s.dca_budget));
        setCurrency(s.currency);
        setLanguage(s.language);
        setDisplayName(s.display_name || "GKSHEEP");
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings({
        current_age: Number(currentAge),
        retire_age: Number(retireAge),
        passive_income: Number(passiveIncome),
        dca_budget: Number(dcaBudget),
        currency,
        language,
        display_name: displayName,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // silent
    }
    setSaving(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 text-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <span className="text-[10px] font-bold tracking-[0.3em] text-gold uppercase mb-2 block">
          Configuration
        </span>
        <h1 className="text-2xl font-bold font-headline text-[#e5e2e1]">Settings</h1>
      </div>

      {/* ── FIRE Goals ── */}
      <section className="bg-[#1c1b1b] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Target className="w-4 h-4 text-gold" />
          <h2 className="text-sm font-bold font-headline text-[#e5e2e1]">FIRE Goals</h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
              Current Age
            </label>
            <input
              value={currentAge}
              onChange={(e) => setCurrentAge(e.target.value)}
              className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50"
              type="number"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
              Retire Age
            </label>
            <input
              value={retireAge}
              onChange={(e) => setRetireAge(e.target.value)}
              className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50"
              type="number"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
            Passive Income Target (฿/month)
          </label>
          <input
            value={passiveIncome}
            onChange={(e) => setPassiveIncome(e.target.value)}
            className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-gold focus:outline-none focus:ring-1 focus:ring-gold/50"
            type="number"
          />
          <p className="text-[9px] text-[#9a8f7d] mt-1.5 px-1">
            FIRE Number = ฿{((Number(passiveIncome) || 0) * 12 * 25).toLocaleString()} (4% Rule)
          </p>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
            DCA Budget (฿/month)
          </label>
          <input
            value={dcaBudget}
            onChange={(e) => setDcaBudget(e.target.value)}
            className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50"
            type="number"
          />
        </div>

        <div className="p-4 rounded-lg bg-[#0e0e0e]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-[#9a8f7d] font-bold">Years to FIRE</span>
            <span className="text-lg font-headline font-extrabold text-gold">
              {Math.max((Number(retireAge) || 0) - (Number(currentAge) || 0), 0)} years
            </span>
          </div>
        </div>
      </section>

      {/* ── Display ── */}
      <section className="bg-[#1c1b1b] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Palette className="w-4 h-4 text-gold" />
          <h2 className="text-sm font-bold font-headline text-[#e5e2e1]">Display</h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
              Primary Currency
            </label>
            <div className="flex gap-2">
              {(["THB", "USD"] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    currency === c
                      ? "bg-gold/20 text-gold border border-gold/30"
                      : "bg-[#353534] text-[#9a8f7d] hover:bg-[#2a2a2a] border border-transparent"
                  }`}
                >
                  {c === "THB" ? "฿ THB" : "$ USD"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
              Language
            </label>
            <div className="flex gap-2">
              {([
                { id: "th" as const, label: "ไทย" },
                { id: "en" as const, label: "English" },
              ]).map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLanguage(l.id)}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    language === l.id
                      ? "bg-gold/20 text-gold border border-gold/30"
                      : "bg-[#353534] text-[#9a8f7d] hover:bg-[#2a2a2a] border border-transparent"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Profile ── */}
      <section className="bg-[#1c1b1b] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <User className="w-4 h-4 text-gold" />
          <h2 className="text-sm font-bold font-headline text-[#e5e2e1]">Profile</h2>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
            Display Name
          </label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full bg-[#353534] border-none rounded-lg p-3 text-sm font-bold text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-gold/50"
            type="text"
          />
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-widest text-[#d2c5b1]/60 font-bold px-1 block mb-2">
            Email
          </label>
          <div className="w-full bg-[#2a2a2a] rounded-lg p-3 text-sm text-[#9a8f7d]">
            Managed by Supabase Auth
          </div>
          <p className="text-[9px] text-[#9a8f7d] mt-1 px-1">Email ไม่สามารถเปลี่ยนได้จากที่นี่</p>
        </div>
      </section>

      {/* ── Save ── */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-4 rounded-xl gold-gradient text-[#402d00] font-headline font-extrabold tracking-tight hover:opacity-90 transition-opacity active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {saved ? (
          <>
            <Check className="w-4 h-4" />
            Saved
          </>
        ) : saving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            Save Settings
          </>
        )}
      </button>

      {/* ── Account ── */}
      <section className="bg-[#1c1b1b] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Shield className="w-4 h-4 text-red-400" />
          <h2 className="text-sm font-bold font-headline text-red-400">Account</h2>
        </div>

        <button
          onClick={handleLogout}
          className="w-full py-3 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2 text-sm font-bold"
        >
          <LogOut className="w-4 h-4" />
          ออกจากระบบ
        </button>
      </section>
    </div>
  );
}
