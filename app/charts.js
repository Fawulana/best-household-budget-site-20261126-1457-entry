// charts.js — small inline-SVG charts drawn from the budget numbers.
// One job: turn rows of figures into bars and a donut, with no library
// and no network. Every chart carries a text summary for screen readers.

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

// Horizontal spent-vs-planned bars, one row per category.
export function barsChart(rows, moneyFn) {
  const max = Math.max(1, ...rows.map((r) => Math.max(r.planned, r.spent)));
  const rowH = 30;
  const height = rows.length * rowH + 8;
  const parts = rows.map((row, i) => {
    const y = 6 + i * rowH;
    const plannedW = Math.round((row.planned / max) * 300);
    const spentW = Math.round((Math.max(0, row.spent) / max) * 300);
    const over = row.spent > row.planned;
    return (
      '<text x="0" y="' + (y + 13) + '" class="chart-label">' + esc(row.label) + "</text>" +
      '<rect x="150" y="' + y + '" width="' + plannedW + '" height="15" class="bar-planned"></rect>' +
      '<rect x="150" y="' + y + '" width="' + spentW + '" height="15" class="' + (over ? "bar-over" : "bar-spent") + '"></rect>' +
      '<text x="' + (158 + Math.max(plannedW, spentW)) + '" y="' + (y + 13) + '" class="chart-value">' +
      moneyFn(row.spent) + " of " + moneyFn(row.planned) + "</text>"
    );
  });
  return (
    '<svg viewBox="0 0 640 ' + height + '" role="img" aria-label="Spending against plan by category" class="chart">' +
    parts.join("") + "</svg>"
  );
}

// Donut of the planned split across needs, wants and savings.
export function splitDonut(kinds, moneyFn) {
  const total = kinds.need + kinds.want + kinds.save || 1;
  const slices = [
    { key: "need", value: kinds.need, cls: "slice-need", label: "Needs" },
    { key: "want", value: kinds.want, cls: "slice-want", label: "Wants" },
    { key: "save", value: kinds.save, cls: "slice-save", label: "Savings" },
  ];
  const radius = 62;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  const circles = slices.map((slice) => {
    const frac = slice.value / total;
    const dash = frac * circ;
    const el =
      '<circle cx="90" cy="90" r="' + radius + '" class="donut ' + slice.cls + '" ' +
      'stroke-dasharray="' + dash.toFixed(1) + " " + (circ - dash).toFixed(1) + '" ' +
      'stroke-dashoffset="' + (-offset).toFixed(1) + '"></circle>';
    offset += dash;
    return el;
  });
  const legend = slices
    .map((s) => "<li><span class=\"swatch " + s.cls + "\"></span>" + s.label + ": " + moneyFn(s.value) + " (" + Math.round((s.value / total) * 100) + "%)</li>")
    .join("");
  return (
    '<div class="donut-wrap"><svg viewBox="0 0 180 180" role="img" aria-label="Planned split between needs, wants and savings" class="donut-chart">' +
    '<circle cx="90" cy="90" r="' + radius + '" class="donut-track"></circle>' + circles.join("") +
    '<text x="90" y="86" class="donut-center">planned</text><text x="90" y="106" class="donut-center-strong">' + moneyFn(total) + "</text></svg>" +
    '<ul class="donut-legend">' + legend + "</ul></div>"
  );
}

// Twelve-month savings growth line as a stepped area path.
export function growthChart(monthly, yearlyRatePct, projectFn, moneyFn) {
  const points = [];
  for (let m = 0; m <= 12; m += 1) points.push(projectFn(monthly, m, yearlyRatePct));
  const max = Math.max(1, points[12]);
  const coords = points.map((v, i) => (20 + i * 48) + "," + (150 - Math.round((v / max) * 130)));
  return (
    '<svg viewBox="0 0 620 175" role="img" aria-label="Projected savings growth over twelve months" class="chart">' +
    '<polyline points="' + coords.join(" ") + '" class="growth-line"></polyline>' +
    '<text x="20" y="170" class="chart-value">today</text>' +
    '<text x="470" y="170" class="chart-value">in 12 months: ' + moneyFn(points[12]) + "</text></svg>"
  );
}
