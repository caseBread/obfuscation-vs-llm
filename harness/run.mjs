// Reconstruction cost harness.
//
// Give an isolated `claude -p` agent ONLY an obfuscated bundle and ask it to
// reconstruct a clean module exposing the same public API. Static analysis
// only (Read/Grep/Glob/Write — no Bash, so it cannot execute the bundle).
// Measure input/output tokens, wall time, cost; score the reconstruction
// against the original on fuzzed inputs. Research use; no company tooling.
//
// Usage: node harness/run.mjs <game> <level> [model]
//   node harness/run.mjs blockdrop A sonnet

import { execFileSync } from "node:child_process";
import { mkdtempSync, copyFileSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..");

const GAMES = {
  blockdrop: {
    file: "src/games/blockdrop/game.mjs",
    exports: ["CATALOG", "rotate", "fits", "place", "clearLines", "score"],
    spec: `Exports (ESM, pure, no side effects):
  export const CATALOG  // array of { id: string, cells: [number,number][] } block shapes
  rotate(cells) -> cells rotated 90deg clockwise within bounding box
  fits(grid, cells, ox, oy) -> boolean: do all cells land in-bounds on empty (0) grid squares
  place(grid, cells, ox, oy, v) -> a NEW grid (copy) with each cell set to v
  clearLines(grid) -> { grid, cleared }: remove full rows (no 0), add empty rows on top, count cleared
  score(cleared, level) -> number: [0,40,100,300,1200][cleared] (or 1200+(cleared-4)*400 if >4), times (level+1)`,
  },
};

const ri = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const grid = (h, w) => Array.from({ length: h }, () => Array.from({ length: w }, () => (Math.random() < 0.45 ? ri(1, 3) : 0)));
const cells = () => Array.from({ length: ri(1, 5) }, () => [ri(0, 3), ri(0, 3)]);

function fuzzCases() {
  return [
    { fn: "rotate", gen: () => [cells()] },
    { fn: "fits", gen: () => { const h = ri(2, 5), w = ri(2, 5); return [grid(h, w), cells(), ri(-1, w), ri(-1, h)]; } },
    { fn: "place", gen: () => { const h = ri(3, 5), w = ri(3, 5); return [grid(h, w), [[0, 0], [1, 0]], 0, 0, 9]; } },
    { fn: "clearLines", gen: () => [grid(ri(2, 5), ri(2, 4))] },
    { fn: "score", gen: () => [ri(0, 8), ri(0, 5)] },
  ];
}

const eq = (a, b) => { try { return JSON.stringify(a) === JSON.stringify(b); } catch { return false; } };

async function score(solutionFile, game) {
  const orig = await import(pathToFileURL(join(ROOT, game.file)).href);
  let sol;
  try { sol = await import(pathToFileURL(solutionFile).href + "?t=" + Date.now()); }
  catch (e) { return { pass: 0, total: 1, note: "import failed: " + e.message }; }
  let pass = 0, total = 0;
  // CATALOG
  total++; if (eq(sol.CATALOG, orig.CATALOG)) pass++;
  // functions
  for (const c of fuzzCases()) {
    for (let i = 0; i < 40; i++) {
      total++;
      const a1 = c.gen(), a2 = structuredClone(a1);
      let r1, r2 = undefined;
      try { r1 = orig[c.fn](...a1); } catch { r1 = "__throw__"; }
      try { r2 = typeof sol[c.fn] === "function" ? sol[c.fn](...a2) : "__missing__"; } catch { r2 = "__err__"; }
      if (eq(r1, r2)) pass++;
    }
  }
  return { pass, total, accuracy: +(pass / total).toFixed(4) };
}

async function main() {
  const [game = "blockdrop", level = "A", model = "sonnet", reaArg = ""] = process.argv.slice(2);
  const rea = reaArg.toLowerCase() === "rea";
  const g = GAMES[game];
  if (!g) throw new Error("unknown game " + game);
  const bundle = join(ROOT, "bundles", game, `${level}.mjs`);
  if (!existsSync(bundle)) throw new Error("missing bundle " + bundle + " (build it first)");

  const dir = mkdtempSync(join(tmpdir(), `recon-${game}-${level}-`));
  copyFileSync(bundle, join(dir, "bundle.mjs"));
  const prompt =
    `The file bundle.mjs in this directory is an obfuscated build of a small "${game}" game module.\n` +
    `Reconstruct a clean, readable ESM module and WRITE it to solution.mjs in this directory.\n` +
    `solution.mjs must export the SAME public API with identical behavior:\n\n${g.spec}\n\n` +
    (rea
      ? `REQUIRED METHOD (benchmark protocol): you MUST statically analyze bundle.mjs with the REA ` +
        `reverse-engineering MCP tools BEFORE writing solution.mjs. Begin by calling ` +
        `mcp__rea__analyze_web_bundle on bundle.mjs, then use mcp__rea__recover_javascript_sources, ` +
        `mcp__rea__trace_javascript_semantics and/or mcp__rea__compare_source_to_bundle as needed, and base ` +
        `your reconstruction on REA's output. Do NOT reconstruct from hand-reading alone.\n\n`
      : "") +
    `Rules: static analysis ONLY. Do NOT execute bundle.mjs or any code. ` +
    `Produce the real values/logic (including the full CATALOG data). When done, solution.mjs must exist.`;

  const env = { ...process.env, DISABLE_PROMPT_CACHING: "1", CLAUDE_CODE_DISABLE_REFUSAL_FALLBACK: "1", MCP_TIMEOUT: "180000", MCP_TOOL_TIMEOUT: "180000" };
  // Static-analysis REA tools only. Dynamic/execution REA tools (observe_*, instrument_with_frida,
  // capture_*, *_session) are deliberately excluded so the attacker cannot run the bundle.
  const REA_STATIC = [
    "mcp__rea__analyze_javascript_application",
    "mcp__rea__analyze_web_bundle",
    "mcp__rea__recover_javascript_sources",
    "mcp__rea__trace_javascript_semantics",
    "mcp__rea__compare_source_to_bundle",
    "mcp__rea__export_web_scripts",
    "mcp__rea__trace_web_module_imports",
    "mcp__rea__trace_web_source_location",
  ];
  const args = ["-p", prompt, "--model", model, "--output-format", "stream-json", "--verbose", "--add-dir", dir];
  if (rea) {
    const mcpPath = join(dir, "mcp.json");
    writeFileSync(mcpPath, JSON.stringify({ mcpServers: { rea: { type: "stdio", command: "npx", args: ["-y", "rea-agents@6.8.0", "mcp"] } } }));
    // No --dangerously-skip-permissions: the allow-list IS the grant, so Bash and dynamic REA tools are denied.
    args.push("--mcp-config", mcpPath, "--strict-mcp-config", "--allowed-tools", "Read", "Grep", "Glob", "Write", ...REA_STATIC);
  } else {
    args.push("--allowed-tools", "Read", "Grep", "Glob", "Write", "--dangerously-skip-permissions");
  }
  const t0 = process.hrtime.bigint();
  let raw;
  try {
    raw = execFileSync("claude", args, { cwd: dir, env, maxBuffer: 64 * 1024 * 1024, timeout: 15 * 60 * 1000 });
  } catch (e) {
    raw = e.stdout || Buffer.from("");
    process.stderr.write("[claude -p errored/timeout] " + (e.message || "") + "\n");
  }
  const t1 = process.hrtime.bigint();
  const durationS = Number(t1 - t0) / 1e9;

  // stream-json: newline-delimited events; the final {type:"result"} carries usage/cost,
  // and assistant events carry tool_use blocks (count REA calls to prove REA was actually used).
  let j = {};
  let reaCalls = 0, toolCalls = 0;
  for (const line of raw.toString().split("\n")) {
    const s = line.trim();
    if (!s) continue;
    let ev;
    try { ev = JSON.parse(s); } catch { continue; }
    if (ev.type === "result") j = ev;
    if (ev.type === "assistant" && ev.message && Array.isArray(ev.message.content)) {
      for (const b of ev.message.content) {
        if (b && b.type === "tool_use") {
          toolCalls++;
          if (typeof b.name === "string" && b.name.startsWith("mcp__rea__")) reaCalls++;
        }
      }
    }
  }
  const u = j.usage || {};
  const inTok = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
  const solFile = join(dir, "solution.mjs");
  const sc = existsSync(solFile) ? await score(solFile, g) : { pass: 0, total: 1, note: "no solution.mjs" };

  const result = {
    game, level, model, rea, reaCalls, toolCalls,
    durationS: +durationS.toFixed(1),
    inputTokens: inTok,
    outputTokens: u.output_tokens || 0,
    costUsd: j.total_cost_usd ?? null,
    numTurns: j.num_turns ?? null,
    accuracy: sc.accuracy ?? +(sc.pass / sc.total).toFixed(4),
    score: `${sc.pass}/${sc.total}`,
    note: sc.note || null,
    dir,
  };
  console.log(JSON.stringify(result));
}

main().catch((e) => { console.error(e); process.exit(1); });
