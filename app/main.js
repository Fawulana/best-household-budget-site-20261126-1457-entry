// main.js — routing and interaction wiring for HearthLedger.
// One job: pick the view for the current hash route, render it, and
// connect its controls to the store so edits update the whole site.

import {
  overviewView, plannerView, ledgerView, billsView, goalsView, guideView,
  projectorText, projectorChart,
} from "./views.js";
import { money, parseAmount, monthName } from "./format.js";
import {
  addTransaction, setPlanned, setIncome, totalIncome, totalPlanned,
  unallocated, goalProjection,
} from "./store.js";

const app = document.getElementById("app");

const ROUTES = {
  "": overviewView,
  "/": overviewView,
  "/planner": plannerView,
  "/ledger": ledgerView,
  "/bills": billsView,
  "/goals": goalsView,
  "/guide": guideView,
};

function currentRoute() {
  const raw = window.location.hash.replace(/^#/, "");
  return ROUTES[raw] ? raw : "/";
}

function markNav(route) {
  const name = route === "/" ? "overview" : route.slice(1);
  document.querySelectorAll("#main-nav a").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === name);
  });
}

function wirePlanner() {
  document.querySelectorAll("[data-income]").forEach((input) => {
    input.addEventListener("input", () => {
      setIncome(input.dataset.income, parseAmount(input.value));
      refreshPlannerTotals();
    });
  });
  document.querySelectorAll("[data-planned]").forEach((input) => {
    input.addEventListener("input", () => {
      setPlanned(input.dataset.planned, parseAmount(input.value));
      refreshPlannerTotals();
    });
  });
  const monthly = document.getElementById("proj-monthly");
  if (!monthly) return;
  const updateProjector = () => {
    const m = parseAmount(document.getElementById("proj-monthly").value);
    const n = Math.max(1, Math.round(parseAmount(document.getElementById("proj-months").value)));
    const r = parseAmount(document.getElementById("proj-rate").value);
    document.getElementById("proj-result").textContent = projectorText(m, n, r);
    document.getElementById("proj-chart").innerHTML = projectorChart(m, r);
  };
  ["proj-monthly", "proj-months", "proj-rate"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateProjector);
  });
  updateProjector();
}

function refreshPlannerTotals() {
  const incomeEl = document.getElementById("planner-income-total");
  if (incomeEl) incomeEl.textContent = money(totalIncome());
  const plannedEl = document.getElementById("planner-planned-total");
  if (plannedEl) plannedEl.textContent = money(totalPlanned());
  const freeEl = document.getElementById("planner-unallocated");
  if (freeEl) freeEl.textContent = money(unallocated());
}

function wireLedger() {
  const form = document.getElementById("add-tx");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const label = String(data.get("label") || "").trim();
    const amount = parseAmount(data.get("amount"));
    if (!label || amount <= 0) return;
    addTransaction(label, String(data.get("category")), amount);
    render();
    const note = document.getElementById("add-tx-note");
    if (note) note.textContent = "Added " + label + " at " + money(amount) + " — the totals above already include it.";
  });
}

function wireGoals() {
  const target = document.getElementById("goal-target");
  if (!target) return;
  const update = () => {
    const goal = {
      target: parseAmount(document.getElementById("goal-target").value),
      saved: parseAmount(document.getElementById("goal-saved").value),
      monthly: parseAmount(document.getElementById("goal-monthly").value),
    };
    const p = goalProjection(goal);
    const el = document.getElementById("goal-result");
    if (goal.monthly <= 0) {
      el.textContent = "Set a monthly amount above zero to see a finish date.";
    } else if (p.remaining <= 0) {
      el.textContent = "Already funded — " + money(goal.saved) + " covers the " + money(goal.target) + " target.";
    } else {
      const finishMonth = monthName((10 + p.months) % 12);
      const finishYear = 2026 + Math.floor((10 + p.months) / 12);
      el.textContent = money(p.remaining) + " to go: funded in " + p.months + " months, by " + finishMonth + " " + finishYear + ".";
    }
  };
  ["goal-target", "goal-saved", "goal-monthly"].forEach((id) => {
    document.getElementById(id).addEventListener("input", update);
  });
  update();
}

const PAGE_TITLES = {
  "/": "Overview",
  "/planner": "Budget Planner",
  "/ledger": "Spending Ledger",
  "/bills": "Bills Calendar",
  "/goals": "Savings Goals",
  "/guide": "Household Money Guide",
};

function render() {
  const route = currentRoute();
  document.title = "HearthLedger — " + (PAGE_TITLES[route] || "Household Budget");
  app.innerHTML = ROUTES[route]();
  markNav(route);
  if (route === "/planner") wirePlanner();
  if (route === "/ledger") wireLedger();
  if (route === "/goals") wireGoals();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
