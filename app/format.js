// format.js — number, money and date formatting for HearthLedger.
// One job: turn raw numbers into the strings the household reads.

const rupiah = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function money(amount) {
  const sign = amount < 0 ? "-$" : "$";
  return sign + rupiah.format(Math.abs(Math.round(amount)));
}

export function moneyShort(amount) {
  const abs = Math.abs(amount);
  if (abs >= 1000) return "$" + (amount / 1000).toFixed(abs >= 10000 ? 0 : 1) + "k";
  return money(amount);
}

export function percent(part, whole) {
  if (!whole) return "0%";
  return Math.round((part / whole) * 100) + "%";
}

export function percentOne(part, whole) {
  if (!whole) return "0.0%";
  return ((part / whole) * 100).toFixed(1) + "%";
}

export function parseAmount(text) {
  const cleaned = String(text).replace(/[^0-9.\-]/g, "");
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : 0;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthName(index) {
  return MONTH_NAMES[((index % 12) + 12) % 12];
}

export function dueLabel(dayOfMonth, todayDay) {
  const diff = dayOfMonth - todayDay;
  if (diff === 0) return "due today";
  if (diff === 1) return "due tomorrow";
  if (diff > 1) return "due in " + diff + " days";
  return "paid this month";
}

export function barWidth(part, whole) {
  if (!whole) return 0;
  return Math.min(100, Math.max(0, (part / whole) * 100));
}
