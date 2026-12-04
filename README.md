# obfuscation-vs-llm

Function-preserving JavaScript obfuscation (a bytecode VM + data virtualization)
and an AI-reconstruction **cost** harness. The research question:

> Does function-preserving JS obfuscation make it **more expensive** for an AI
> that only has the shipped bundle (static analysis) to reconstruct the logic?

The goal is **not** to block reconstruction (perfect obfuscation is impossible),
but to raise its **tokens / time / cost**. Two hard rules:

1. **Function preservation** — behavior is identical before and after. A
   transform that breaks equivalence is not applied (it falls back).
2. **Static-analysis threat model** — this raises the cost for an analyst (human
   or LLM) reading the source/bundle. It is **not** runtime protection: an
   attacker who executes the code can read the reconstructed values directly.

Research / local use only. No service-intrusion, detection-evasion, or
company/internal code or tooling is involved.

## Obfuscation levels

| Level | What it does |
| --- | --- |
| **A** | Passthrough (reference bundle). |
| **B** | Identifier renaming, string-array extraction, literal encoding. *(planned)* |
| **C** | Control-flow flattening + local→slot + seeded state numbers. *(planned)* |
| **D** | Selected logic kernels compiled to **stack-machine bytecode**, run by an injected interpreter `__vm0`. |
| **E** | D **plus data virtualization**: a readable data table (e.g. a shape `CATALOG`) is compiled to the same bytecode VM, so its literal structure vanishes from the source. |

Non-compilable functions (callbacks, spread/rest, async/generator, etc.) fall
back to a lower level and are logged — never a broken bundle.

## Layout

```
src/vm/runtime.ts     __vm0 stack-machine interpreter (self-contained, injectable) + opcode table
src/vm/compile.ts     JS function AST -> bytecode compiler (defined subset; throws CompileError to fall back)
src/obf/transform.ts  module source -> level A/D/E (kernel VM-ing + data virtualization)
src/games/<game>/     sample games (pure logic + a data table) — written from scratch
test/                 equivalence gates: compiler<->interpreter, and A/D/E <-> original
harness/run.mjs       reconstruction cost harness (isolated `claude -p`, static-only, token/time/cost + scoring)
```

## Running

```bash
npm install          # uses public npm registry (see .npmrc)
npm test             # equivalence gates (fuzzed, mismatch 0 required)

# build bundles for a game, then measure reconstruction cost of one level
node harness/run.mjs blockdrop A sonnet
node harness/run.mjs blockdrop E sonnet
```

## First result (blockdrop, sonnet low, n=1)

Direction matches the original study: obfuscation does not reduce reconstruction
accuracy, it raises cost.

| metric | A (plain) | E (obfuscated) | Δ |
| --- | --- | --- | --- |
| accuracy | 201/201 | 201/201 | preserved |
| wall time | 22.0s | 37.7s | +71% |
| output (reasoning) tokens | 2,434 | 5,075 | +108% |
| cost | $0.38 | $0.43 | +13% |
| input tokens | 178,527 | 189,408 | +6% |

Input tokens barely move because at this bundle size they are dominated by the
agent's fixed system/tool context, not the bundle — so time and output tokens
are the cleaner cost signals. n=1, high variance; reps and a larger catalog
would sharpen the magnitude.

## Use as a bundler plugin

`src/plugin.ts` wraps the engine as an [unplugin](https://unplugin.unjs.io/) —
one function in the build config, works across Vite / Rollup / webpack /
esbuild / Rspack. The user sets `level` and `include`; targets come from
`@obfuscate:vm` / `@obfuscate:data` annotations (or explicit `vmFns` /
`dataExports`). A module that fails to transform is left untouched. See
`examples/vite.config.ts` and `examples/next.config.js` (client bundles only).

```ts
import obfuscate from "obfuscate-vm/vite";
export default defineConfig({ plugins: [obfuscate({ level: "E", include: ["src/game/**"] })] });
```

## Reconstruction attacker: REA

`harness/run.mjs blockdrop <level> sonnet rea` runs the attacker with the REA
(reverse-engineering) MCP server attached, restricted to its static-analysis
tools (no code execution). Needs `rea-agents` reachable and a longer
`MCP_TIMEOUT` (set by the harness). `reaCalls` in the result records how many
REA tools the attacker actually invoked.

## Status

Done: VM core (D), data virtualization (E), equivalence gates, reconstruction
harness (incl. REA-attacker mode), `blockdrop` sample, unplugin wrapper +
Vite/Next examples. Next: B/C passes, `pushpuzzle` + `fiveinrow` samples,
multi-rep aggregation and a report.
