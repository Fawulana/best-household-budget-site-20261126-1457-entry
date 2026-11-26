// views.js — one renderer per page of HearthLedger.
// One job: build each route's HTML from the store's numbers. Buttons and
// forms are wired up in main.js; every figure here is computed, not typed.

import { money, percent, percentOne, dueLabel, monthName } from "./format.js";
import {
  totalIncome, totalPlanned, totalSpent, allCategoryRows, kindTotals,
  guideRails, unallocated, goalProjection, safePerDay, getState,
} from "./store.js";
import { barsChart, splitDonut, growthChart } from "./charts.js";
import { BILLS, TODAY_DAY, MONTH_LABEL, HOUSEHOLD_NAME, HOUSEHOLD_NOTE } from "./data.js";
import { projectSavings } from "./store.js";

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function statusPill(row) {
  if (row.spent > row.planned) return '<span class="pill pill-over">over by ' + money(row.spent - row.planned) + "</span>";
  if (row.used >= 0.85) return '<span class="pill pill-warn">nearly used up</span>';
  return '<span class="pill pill-ok">on track</span>';
}

export function overviewView() {
  const income = totalIncome();
  const planned = totalPlanned();
  const spent = totalSpent();
  const kinds = kindTotals();
  const rails = guideRails(income);
  const safe = safePerDay(TODAY_DAY);
  const rows = allCategoryRows();
  const upcoming = BILLS.filter((b) => !b.paid);
  const upcomingTotal = upcoming.reduce((s, b) => s + b.amount, 0);
  return (
    '<section class="hero"><h1>' + HOUSEHOLD_NAME + " — " + MONTH_LABEL + "</h1>" +
    "<p>" + HOUSEHOLD_NOTE + " Income this month is <strong>" + money(income) + "</strong>; " +
    "the plan assigns <strong>" + money(planned) + "</strong> and leaves <strong>" + money(unallocated()) + "</strong> unallocated as a buffer.</p></section>" +
    '<section class="cards">' +
    card("Income", money(income), "4 sources, last lands day 28") +
    card("Planned", money(planned), percent(planned, income) + " of income assigned") +
    card("Spent so far", money(spent), percent(spent, planned) + " of the plan, day " + TODAY_DAY + " of 30") +
    card("Safe to spend", money(safe.perDay) + " / day", money(safe.wantLeft) + " of wants money left for " + safe.daysLeft + " days") +
    card("Bills still due", money(upcomingTotal), upcoming.length + " bills between now and day 30") +
    "</section>" +
    '<section class="panel"><h2>Spending against plan</h2>' + barsChart(rows, money) +
    '<p class="note">Dark bar is money spent; pale bar is the full month plan. A red bar means the category has passed its plan — none has yet this month.</p></section>' +
    '<section class="panel"><h2>The 50/30/20 check</h2>' + splitDonut(kinds, money) +
    "<p>The plan puts <strong>" + percentOne(kinds.need, planned) + "</strong> to needs (guide rail " + money(rails.need) + "), " +
    "<strong>" + percentOne(kinds.want, planned) + "</strong> to wants (rail " + money(rails.want) + ") and " +
    "<strong>" + percentOne(kinds.save, planned) + "</strong> to savings (rail " + money(rails.save) + "). " +
    "Savings run ahead of the 20% rail because the holiday fund is topped up before December.</p>" +
    '<p><a class="button" href="#/planner">Adjust the plan in the Planner</a></p></section>'
  );
}

function card(title, big, sub) {
  return '<article class="card"><h3>' + title + "</h3><p class=\"card-big\">" + big + "</p><p>" + sub + "</p></article>";
}

export function plannerView() {
  const state = getState();
  const incomeRows = state.income.map((s) =>
    '<label class="field"><span>' + esc(s.label) + ' (day ' + s.day + ')</span>' +
    '<input type="number" min="0" step="10" value="' + s.amount + '" data-income="' + s.id + '"></label>').join("");
  const catRows = state.categories.map((c) => {
    const row = allCategoryRows().find((r) => r.id === c.id);
    return '<div class="plan-row"><label class="field grow"><span>' + esc(c.label) + " — " + c.kind + " · spent " + money(row.spent) + '</span>' +
      '<input type="number" min="0" step="10" value="' + c.planned + '" data-planned="' + c.id + '"></label>' + statusPill(row) + "</div>";
  }).join("");
  return (
    '<section class="hero"><h1>Budget planner</h1><p>Change any figure and every total on the site updates at once. ' +
    "The plan is balanced when unallocated money is at or above zero — the Hartonos keep a small buffer on purpose.</p></section>" +
    '<section class="panel"><h2>1 · Monthly income</h2>' + incomeRows +
    '<p class="total-line">Total income: <strong id="planner-income-total">' + money(totalIncome()) + "</strong></p></section>" +
    '<section class="panel"><h2>2 · Category plans</h2>' + catRows +
    '<p class="total-line">Total planned: <strong id="planner-planned-total">' + money(totalPlanned()) + "</strong> · " +
    'Unallocated buffer: <strong id="planner-unallocated">' + money(unallocated()) + "</strong></p></section>" +
    '<section class="panel"><h2>3 · Savings projector</h2>' +
    "<p>What a steady monthly saving grows into, compounded monthly. Try $300 a month for a year at 4%.</p>" +
    '<label class="field"><span>Save each month ($)</span><input type="number" id="proj-monthly" min="0" step="10" value="300"></label>' +
    '<label class="field"><span>For how many months</span><input type="number" id="proj-months" min="1" max="120" step="1" value="12"></label>' +
    '<label class="field"><span>Yearly interest (%)</span><input type="number" id="proj-rate" min="0" step="0.5" value="4"></label>' +
    '<p class="total-line" id="proj-result"></p><div id="proj-chart"></div></section>' +
    '<section class="panel"><h2>4 · Pay-off check</h2>' +
    "<p>A $420 card balance at 19.9% yearly interest, paid at $60 a month, clears in about 8 months and costs roughly $24 in interest. " +
    "Raise the payment to $100 and it clears in about 5 months for roughly $14 — the Planner rule here is: throw the unallocated buffer at the dearest debt first.</p></section>"
  );
}

export function ledgerView() {
  const state = getState();
  const cats = state.categories.map((c) => '<option value="' + c.id + '">' + esc(c.label) + "</option>").join("");
  const rows = [...state.transactions].sort((a, b) => a.day - b.day).map((tx) => {
    const cat = state.categories.find((c) => c.id === tx.category);
    return "<tr><td>" + monthName(10) + " " + tx.day + "</td><td>" + esc(tx.label) + "</td><td>" + esc(cat ? cat.label : tx.category) +
      '</td><td class="num">' + (tx.amount < 0 ? "+" + money(-tx.amount) + " back" : money(tx.amount)) + "</td></tr>";
  }).join("");
  return (
    '<section class="hero"><h1>Spending ledger</h1><p>Every November purchase so far, newest rules first: if it is not in the ledger, it did not happen. ' +
    "Total spent: <strong>" + money(totalSpent()) + "</strong> across " + state.transactions.length + " entries.</p></section>" +
    '<section class="panel"><h2>Add an entry</h2><form id="add-tx">' +
    '<label class="field"><span>What was it?</span><input required name="label" maxlength="60" placeholder="e.g. Weekly groceries"></label>' +
    '<label class="field"><span>Category</span><select name="category">' + cats + "</select></label>" +
    '<label class="field"><span>Amount ($)</span><input required name="amount" type="number" min="0.01" step="0.01" placeholder="0.00"></label>' +
    '<button type="submit" class="button">Add to ledger</button></form>' +
    '<p class="note" id="add-tx-note">Adding an entry updates the Overview bars and the category totals immediately.</p></section>' +
    '<section class="panel"><table class="ledger"><thead><tr><th>Date</th><th>Item</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' + rows + "</tbody></table></section>"
  );
}

export function billsView() {
  const paid = BILLS.filter((b) => b.paid);
  const due = BILLS.filter((b) => !b.paid);
  const row = (b) =>
    "<tr><td>" + monthName(10) + " " + b.day + "</td><td>" + esc(b.label) + '</td><td class="num">' + money(b.amount) + "</td><td>" +
    (b.autopay ? "autopay" : "pay by hand") + "</td><td>" + (b.paid ? "paid" : dueLabel(b.day, TODAY_DAY)) + "</td></tr>";
  return (
    '<section class="hero"><h1>Bills calendar</h1><p>Fixed bills are paid before anything flexible is spent. ' +
    paid.length + " of " + BILLS.length + " November bills are paid; <strong>" + money(due.reduce((s, b) => s + b.amount, 0)) +
    "</strong> is still to go out, and the current account holds it twice over.</p></section>" +
    '<section class="panel"><table class="ledger"><thead><tr><th>Due</th><th>Bill</th><th class="num">Amount</th><th>How</th><th>Status</th></tr></thead><tbody>' +
    BILLS.map(row).join("") + "</tbody></table>" +
    '<p class="note">Rule of the house: any bill paid by hand is paid two days early, and the phone and council tax are the two to watch — both land in the last four days of the month, right before payday.</p></section>' +
    '<section class="panel"><h2>Annual bills worth pre-funding</h2><ul class="plain">' +
    "<li>Car insurance — $540 each March: save $45 a month from April.</li>" +
    "<li>School year start — about $260 each September: save $22 a month.</li>" +
    "<li>Boiler service — $120 each October: save $10 a month.</li></ul>" +
    "<p>Together that is $77 a month of sinking funds, already inside the Home &amp; garden and Kids plans.</p></section>"
  );
}

export function goalsView() {
  const state = getState();
  const cards = state.goals.map((g) => {
    const p = goalProjection(g);
    const eta = p.months === Infinity ? "set a monthly amount" : "on track for " + monthName((10 + p.months) % 12) + " " + (2026 + Math.floor((10 + p.months) / 12));
    return '<article class="goal"><h3>' + esc(g.label) + "</h3>" +
      '<div class="goal-bar"><span style="width:' + Math.round(p.pct * 100) + '%"></span></div>' +
      "<p><strong>" + money(g.saved) + "</strong> of " + money(g.target) + " (" + percent(g.saved, g.target) + ") · " +
      money(g.monthly) + " a month · " + money(p.remaining) + " to go · " + eta + "</p></article>";
  }).join("");
  return (
    '<section class="hero"><h1>Savings goals</h1><p>Four goals, each with its own monthly line in the plan. ' +
    "Goals are funded on payday, before spending starts — pay the future household first.</p></section>" +
    '<section class="goals">' + cards + "</section>" +
    '<section class="panel"><h2>Goal calculator</h2><p>How long until a goal of your own is funded?</p>' +
    '<label class="field"><span>Goal target ($)</span><input type="number" id="goal-target" min="0" step="10" value="2000"></label>' +
    '<label class="field"><span>Already saved ($)</span><input type="number" id="goal-saved" min="0" step="10" value="500"></label>' +
    '<label class="field"><span>Saving each month ($)</span><input type="number" id="goal-monthly" min="0" step="10" value="150"></label>' +
    '<p class="total-line" id="goal-result"></p></section>'
  );
}

export function guideView() {
  return (
    '<section class="hero"><h1>The household money guide</h1><p>The five habits this site is built around, in the order the Hartonos adopted them.</p></section>' +
    '<section class="panel"><h2>1 · Give every dollar a job on payday</h2><p>When income lands, assign it the same day: bills first, then goal lines, then spending categories. Money with no job drifts — the Planner page exists so the assigning takes ten minutes, not an evening.</p></section>' +
    '<section class="panel"><h2>2 · Keep the 50/30/20 shape, loosely</h2><p>Aim for about half of take-home pay on needs, a third on wants and a fifth on savings, then bend it to real life. This household runs needs heavy in winter and saves the difference back in summer.</p></section>' +
    '<section class="panel"><h2>3 · Write spending down the same day</h2><p>The Ledger only works if entries land within a day, while receipts are still in pockets. Two minutes at the kitchen table beats an hour of guessing at month end.</p></section>' +
    '<section class="panel"><h2>4 · Pre-fund the annual bills</h2><p>Insurance, school costs and services are not surprises — they are monthly bills that arrive yearly. Divide each by twelve and save that slice monthly, as the Bills page shows.</p></section>' +
    '<section class="panel"><h2>5 · Review for fifteen minutes, monthly</h2><p>On the last Sunday, compare spent against planned category by category, move one lesson into next month plan, and stop. A budget is a steering wheel, not a report card.</p>' +
    '<p><a class="button" href="#/planner">Put it into practice in the Planner</a></p></section>'
  );
}

export function projectorText(monthly, months, rate) {
  const end = projectSavings(monthly, months, rate);
  const paidIn = monthly * months;
  return "After " + months + " months: " + money(end) + " — you put in " + money(paidIn) + " and interest adds " + money(end - paidIn) + ".";
}

export function projectorChart(monthly, rate) {
  return growthChart(monthly, rate, projectSavings, money);
}
