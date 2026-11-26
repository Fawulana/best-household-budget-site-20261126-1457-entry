// data.js — the Hartono household's November 2026 figures.
// One job: hold the seed data every view reads. Nothing is fetched;
// editing the plan in the Planner replaces these numbers in memory.

// kind: "need" | "want" | "save" follows the 50/30/20 split.
export const CATEGORIES = [
  { id: "housing", label: "Rent & utilities", kind: "need", planned: 1450, icon: "H" },
  { id: "groceries", label: "Groceries", kind: "need", planned: 620, icon: "G" },
  { id: "transport", label: "Transport & fuel", kind: "need", planned: 280, icon: "T" },
  { id: "insurance", label: "Insurance & health", kind: "need", planned: 240, icon: "I" },
  { id: "kids", label: "Kids & school", kind: "need", planned: 310, icon: "K" },
  { id: "dining", label: "Eating out", kind: "want", planned: 240, icon: "D" },
  { id: "fun", label: "Fun & streaming", kind: "want", planned: 130, icon: "F" },
  { id: "home", label: "Home & garden", kind: "want", planned: 150, icon: "M" },
  { id: "personal", label: "Personal & clothes", kind: "want", planned: 180, icon: "P" },
  { id: "emergency", label: "Emergency fund", kind: "save", planned: 300, icon: "E" },
  { id: "holiday", label: "Holiday savings", kind: "save", planned: 150, icon: "V" },
  { id: "invest", label: "Index investing", kind: "save", planned: 250, icon: "S" },
];

export const INCOME_SOURCES = [
  { id: "salary-main", label: "Salary — Maya (design studio)", amount: 2850, day: 1 },
  { id: "salary-second", label: "Salary — Rizky (logistics, part-time)", amount: 1150, day: 15 },
  { id: "side", label: "Weekend tutoring", amount: 220, day: 20 },
  { id: "interest", label: "Savings interest", amount: 18, day: 28 },
];

// date is the November day of month; amount is positive money out,
// negative means money back in (a refund).
export const TRANSACTIONS = [
  { id: "t01", day: 1, label: "November rent", category: "housing", amount: 1250 },
  { id: "t02", day: 2, label: "Electricity bill", category: "housing", amount: 86 },
  { id: "t03", day: 2, label: "Water bill", category: "housing", amount: 34 },
  { id: "t04", day: 3, label: "Weekly groceries — market run", category: "groceries", amount: 142 },
  { id: "t05", day: 4, label: "Fuel top-up", category: "transport", amount: 48 },
  { id: "t06", day: 5, label: "School lunch credit", category: "kids", amount: 60 },
  { id: "t07", day: 6, label: "Family noodle night", category: "dining", amount: 54 },
  { id: "t08", day: 7, label: "Streaming bundle", category: "fun", amount: 22 },
  { id: "t09", day: 8, label: "Health insurance premium", category: "insurance", amount: 168 },
  { id: "t10", day: 9, label: "Weekly groceries — supermarket", category: "groceries", amount: 158 },
  { id: "t11", day: 10, label: "Bus passes x2", category: "transport", amount: 70 },
  { id: "t12", day: 11, label: "New school shoes", category: "kids", amount: 45 },
  { id: "t13", day: 12, label: "Garden soil and seedlings", category: "home", amount: 38 },
  { id: "t14", day: 13, label: "Dentist check-up", category: "insurance", amount: 55 },
  { id: "t15", day: 14, label: "Weekly groceries — market run", category: "groceries", amount: 149 },
  { id: "t16", day: 15, label: "Internet bill", category: "housing", amount: 45 },
  { id: "t17", day: 16, label: "Birthday dinner out", category: "dining", amount: 88 },
  { id: "t18", day: 17, label: "Cinema tickets x4", category: "fun", amount: 36 },
  { id: "t19", day: 18, label: "Winter jackets — refund", category: "personal", amount: -25 },
  { id: "t20", day: 19, label: "Clothes for the kids", category: "personal", amount: 92 },
  { id: "t21", day: 20, label: "Weekly groceries — supermarket", category: "groceries", amount: 121 },
  { id: "t22", day: 21, label: "Car service deposit", category: "transport", amount: 90 },
  { id: "t23", day: 22, label: "Books and stationery", category: "kids", amount: 34 },
  { id: "t24", day: 23, label: "Coffee with neighbours", category: "dining", amount: 27 },
  { id: "t25", day: 24, label: "Board game for family night", category: "fun", amount: 29 },
  { id: "t26", day: 25, label: "Light bulbs and fixings", category: "home", amount: 21 },
];

export const BILLS = [
  { id: "b1", label: "Rent", amount: 1250, day: 1, autopay: true, paid: true },
  { id: "b2", label: "Electricity", amount: 86, day: 2, autopay: true, paid: true },
  { id: "b3", label: "Water", amount: 34, day: 2, autopay: false, paid: true },
  { id: "b4", label: "Health insurance", amount: 168, day: 8, autopay: true, paid: true },
  { id: "b5", label: "Internet", amount: 45, day: 15, autopay: true, paid: true },
  { id: "b6", label: "Phone plans x2", amount: 38, day: 27, autopay: true, paid: false },
  { id: "b7", label: "Home insurance", amount: 72, day: 28, autopay: false, paid: false },
  { id: "b8", label: "Council tax instalment", amount: 96, day: 30, autopay: false, paid: false },
];

export const GOALS = [
  { id: "g1", label: "Emergency fund — 3 months of needs", target: 8700, saved: 6150, monthly: 300 },
  { id: "g2", label: "Family holiday — July coast trip", target: 1800, saved: 940, monthly: 150 },
  { id: "g3", label: "Replace the washing machine", target: 650, saved: 410, monthly: 80 },
  { id: "g4", label: "New laptop for Maya", target: 1100, saved: 275, monthly: 100 },
];

export const TODAY_DAY = 26;
export const MONTH_LABEL = "November 2026";
export const HOUSEHOLD_NAME = "The Hartono household";
export const HOUSEHOLD_NOTE = "Two adults, two kids (9 and 6), one rented three-bed home.";
