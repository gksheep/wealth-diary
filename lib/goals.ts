// ── FIRE Profile ──
export const fireProfile = {
  currentAge: 34,
  retireAge: 45,
  yearsToRetire: 45 - 34, // 11 ปี
  passiveIncomeTarget: 500000, // ฿500K/เดือน
  annualExpense: 500000 * 12, // ฿6M/ปี
  fireNumber: 500000 * 12 * 25, // ฿150M (4% rule)
  birthYear: 2026 - 34, // ~1992
  retireYear: 2026 - 34 + 45, // ~2037
};

// ── Milestones (LV. doubling) ──
export const milestones = [
  { level: 1, target: 5_000_000, label: "฿5M", title: "First Milestone" },
  { level: 2, target: 10_000_000, label: "฿10M", title: "Double Digits" },
  { level: 3, target: 20_000_000, label: "฿20M", title: "Acceleration" },
  { level: 4, target: 40_000_000, label: "฿40M", title: "Momentum" },
  { level: 5, target: 80_000_000, label: "฿80M", title: "Critical Mass" },
  { level: 6, target: 160_000_000, label: "฿160M", title: "FIRE!" },
];

// ── Helpers ──
export function getCurrentLevel(netWorth: number) {
  for (let i = milestones.length - 1; i >= 0; i--) {
    if (netWorth >= milestones[i].target) return milestones[i].level;
  }
  return 0;
}

export function getNextMilestone(netWorth: number) {
  for (const m of milestones) {
    if (netWorth < m.target) return m;
  }
  return milestones[milestones.length - 1];
}

export function getFireProgress(netWorth: number) {
  return Math.min((netWorth / fireProfile.fireNumber) * 100, 100);
}

export function getMilestoneProgress(netWorth: number, target: number) {
  return Math.min((netWorth / target) * 100, 100);
}

// ── Monthly Cumulative Investment Data (from real transactions) ──
// คำนวณจาก portfolio-data.ts ตามเดือนที่ซื้อจริง
export function getCumulativeInvestmentByMonth() {
  // Data points: cumulative total invested (THB) at end of each month
  // Calculated from all transactions: stocks + BTC + SOL + gold + watch
  return [
    { month: "Nov 2025", invested: 185000, label: "พ.ย. 68" },      // BTC ~155K + SOL ~30K
    { month: "Dec 2025", invested: 325000, label: "ธ.ค. 68" },      // +BTC ~60K + SOL ~80K
    { month: "Jan 2026", invested: 2_285_000, label: "ม.ค. 69" },   // +หุ้น US ~1.7M + BTC ~57K + SOL ~200K
    { month: "Feb 2026", invested: 2_765_000, label: "ก.พ. 69" },   // +หุ้น US ~325K + BTC ~50K + SOL ~125K
    { month: "Mar 2026", invested: 4_155_000, label: "มี.ค. 69" },  // +หุ้น ~58K + ทอง 777K + Rolex 532K + BTC 15K
  ];
}
