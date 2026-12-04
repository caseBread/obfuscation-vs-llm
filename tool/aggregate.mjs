// Aggregate reconstruction-cost runs into per-level medians.
//
// The harness (harness/run.mjs) prints one JSON result object per run to
// stdout. Collect those lines into a .jsonl (e.g. `node harness/run.mjs
// blockdrop E sonnet rea >> recon-out/rea-reps2.jsonl`), then aggregate:
//
//   node tool/aggregate.mjs recon-out/rea-reps2.jsonl
//
// Prints per-level medians + the A->E deltas and a Markdown table, and writes
// a canonical summary next to the input (<input>.summary.json). recon-out/ is
// gitignored (measurement outputs stay local); this script is the committed,
// reproducible bridge from the raw runs to the numbers quoted in README /the
// report artifact. No company tooling; research use only.

import { readFileSync, writeFileSync } from "node:fs";

const METRICS = [
  ["durationS", "wall time (s)"],
  ["outputTokens", "output (reasoning) tokens"],
  ["inputTokens", "input tokens"],
  ["costUsd", "cost (USD)"],
  ["reaCalls", "REA tool calls"],
];

const median = (xs) => {
  const a = xs.filter((x) => typeof x === "number" && !Number.isNaN(x)).sort((p, q) => p - q);
  if (!a.length) return null;
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const pct = (from, to) => (from === 0 || from == null || to == null ? null : ((to - from) / from) * 100);
const fmtPct = (p) => (p == null ? "—" : `${p >= 0 ? "+" : ""}${p.toFixed(0)}%`);
const fmtNum = (k, v) =>
  v == null ? "—"
  : k === "costUsd" ? `$${v.toFixed(2)}`
  : k === "durationS" ? `${v.toFixed(1)}s`
  : Math.round(v).toLocaleString("en-US");

function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: node tool/aggregate.mjs <runs.jsonl>");
    process.exit(2);
  }
  const rows = readFileSync(file, "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => JSON.parse(l));
  if (!rows.length) {
    console.error(`no runs in ${file}`);
    process.exit(1);
  }

  const byLevel = new Map();
  for (const r of rows) {
    if (!byLevel.has(r.level)) byLevel.set(r.level, []);
    byLevel.get(r.level).push(r);
  }
  const levels = [...byLevel.keys()].sort();

  const agg = {};
  for (const lvl of levels) {
    const runs = byLevel.get(lvl);
    const m = { n: runs.length, accuracy: median(runs.map((r) => r.accuracy)) };
    for (const [k] of METRICS) m[k] = median(runs.map((r) => r[k]));
    agg[lvl] = m;
  }

  const game = rows[0].game ?? "?";
  const model = rows[0].model ?? "?";
  const rea = rows.some((r) => r.rea) ? "REA attacker (static-only)" : "no REA";

  // Console report.
  console.log(`\n${game} · ${model} · ${rea} · medians over n per level\n`);
  const base = levels[0];
  const header = ["metric", ...levels.map((l) => `${l} (n=${agg[l].n})`)];
  if (levels.length === 2) header.push(`Δ ${levels[0]}→${levels[1]}`);
  const lines = [header];
  lines.push(["accuracy", ...levels.map((l) => (agg[l].accuracy === 1 ? "pass" : agg[l].accuracy?.toFixed(3) ?? "—")), levels.length === 2 ? "preserved" : undefined].filter((x) => x !== undefined));
  for (const [k, label] of METRICS) {
    const row = [label, ...levels.map((l) => fmtNum(k, agg[l][k]))];
    if (levels.length === 2) row.push(fmtPct(pct(agg[base][k], agg[levels[1]][k])));
    lines.push(row);
  }
  const w = header.map((_, i) => Math.max(...lines.map((r) => (r[i] ?? "").length)));
  for (const r of lines) console.log("| " + r.map((c, i) => (c ?? "").padEnd(w[i])).join(" | ") + " |");
  console.log();

  const out = file.replace(/\.jsonl$/, "") + ".summary.json";
  const summary = {
    game, model, rea, date: new Date().toISOString().slice(0, 10),
    source: file,
    note: "input tokens are dominated by the agent's fixed system/tool context at this bundle size, so time and output (reasoning) tokens are the cleaner cost signals.",
    levels: agg,
    deltas: levels.length === 2
      ? Object.fromEntries(METRICS.map(([k]) => [k, pct(agg[base][k], agg[levels[1]][k])]))
      : null,
  };
  writeFileSync(out, JSON.stringify(summary, null, 2) + "\n");
  console.log(`wrote ${out}`);
}

main();
