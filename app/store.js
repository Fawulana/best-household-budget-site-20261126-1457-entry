// store.js — the live budget state and every calculation the site shows.
// One job: own the numbers. Views read totals from here, never recompute
// their own copies, so the Overview, Planner and Ledger always agree.

import { CATEGORIES, INCOME_SOURCES, TRANSACTIONS, GOALS } from "./data.js";

const state = {
  income: INCOME_SOURCES.map((row) => ({ ...row })),
  categories: CATEGORIES.map((row) => ({ ...row })),
  transactions: TRANSACTIONS.map((row) => ({ ...row })),
  goals: GOALS.map((row) => ({ ...row })),
  nextTxId: 100,
};

export function getState() {
  return state;
}

export function totalIncome() {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function totalPlanned() {
  return state.categories.reduce((sum, row) => sum + row.planned, 0);
}

export function spentByCategory(categoryId) {
  return state.transactions
    .filter((tx) => tx.category === categoryId)
    .reduce((sum, tx) => sum + tx.amount, 0);
}

export function totalSpent() {
  return state.transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

export function categoryRow(category) {
  const spent = spentByCategory(category.id);
  const left = category.planned - spent;
  const used = category.planned ? spent / category.planned : 0;
  return { ...category, spent, left, used };
}

export function allCategoryRows() {
  return state.categories.map(categoryRow);
}

export function kindTotals() {
  const kinds = { need: 0, want: 0, save: 0 };
  for (const row of state.categories) kinds[row.kind] += row.planned;
  return kinds;
}

// The 50/30/20 guide rails for a given income.
export function guideRails(income) {
  return { need: income * 0.5, want: income * 0.3, save: income * 0.2 };
}

export function unallocated() {
  return totalIncome() - totalPlanned();
}

// Project a goal: months until the target at the current monthly amount.
export function goalProjection(goal) {
  const remaining = Math.max(0, goal.target - goal.saved);
  const months = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly) : Infinity;
  return { remaining, months, pct: goal.target ? goal.saved / goal.target : 0 };
}

// What a monthly saving becomes after N months with a yearly rate,
// compounded monthly. Used by the Planner's savings projector.
export function projectSavings(monthly, months, yearlyRatePct) {
  const r = yearlyRatePct / 100 / 12;
  if (r === 0) return monthly * months;
  return monthly * ((Math.pow(1 + r, months) - 1) / r);
}

// Safe-to-spend per remaining day: planned wants still unspent, spread
// over the days left in a 30-day month after `todayDay`.
export function safePerDay(todayDay) {
  const wantLeft = allCategoryRows()
    .filter((row) => row.kind === "want")
    .reduce((sum, row) => sum + Math.max(0, row.left), 0);
  const daysLeft = Math.max(1, 30 - todayDay);
  return { wantLeft, daysLeft, perDay: wantLeft / daysLeft };
}

export function addTransaction(label, categoryId, amount) {
  state.nextTxId += 1;
  const tx = { id: "u" + state.nextTxId, day: 26, label, category: categoryId, amount };
  state.transactions.push(tx);
  return tx;
}

export function setPlanned(categoryId, value) {
  const row = state.categories.find((c) => c.id === categoryId);
  if (row) row.planned = Math.max(0, Math.round(value));
}

export function setIncome(sourceId, value) {
  const row = state.income.find((s) => s.id === sourceId);
  if (row) row.amount = Math.max(0, Math.round(value));
}
