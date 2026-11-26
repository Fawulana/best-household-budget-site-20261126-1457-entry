# HearthLedger — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Fawulana/best-household-budget-site-20261126-1457-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Fawulana/best-household-budget-site-20261126-1457-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HearthLedger is a complete household budget site for one worked-example family — the Hartonos, November 2026 — built as plain static files with no build step and no network requests. Every figure is real arithmetic on the numbers shown, and editing the plan updates the whole site.

## Pages

- **Overview** (`#/`) — income, planned, spent and safe-to-spend cards, a spent-vs-planned bar chart for all twelve categories, and the 50/30/20 check as a donut.
- **Planner** (`#/planner`) — the core tool: edit any income source or category plan and all totals rebalance live; a savings projector with a 12-month growth chart; a debt pay-off check.
- **Ledger** (`#/ledger`) — 26 dated November transactions, plus a working add-entry form that updates the Overview immediately.
- **Bills** (`#/bills`) — the month's bill calendar with paid/due status and sinking funds for annual bills.
- **Goals** (`#/goals`) — four savings goals with progress and finish dates, plus a goal calculator.
- **Guide** (`#/guide`) — the five household money habits the site is built around.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies app/ + screenshots/ and writes dossier.json
```

No dependencies, no build step — Node 22 standard library only. The site itself is `app/index.html` with `style.css`, `data.js`, `store.js`, `format.js`, `charts.js`, `views.js` and `main.js`, each file with one clear job.

---

<sub>Entered on [make.fun](https://make.fun/?ref=fawulan&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
