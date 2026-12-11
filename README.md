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

D and E also take an optional **`seed`** (interpreter obfuscation): the bytecode
is key-encoded (FNV-1a seed → key) and the bundle must run an inline decoder
`__vd` before `__vm0`, so the attacker has to recover the decoder before any
program or data can be read. The seeded variant is the one measured as `E`
below, and it is what drives most of the cost (see the ablation).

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
tool/aggregate.mjs    aggregate harness runs (.jsonl) into per-level medians + an A->E delta table
```

## Running

```bash
npm install          # uses public npm registry (see .npmrc)
npm test             # equivalence gates (fuzzed, mismatch 0 required)

# measure reconstruction cost of one level (append each run to a .jsonl)
node harness/run.mjs blockdrop A sonnet rea >> recon-out/rea.jsonl
node harness/run.mjs blockdrop E sonnet rea >> recon-out/rea.jsonl

# aggregate the runs into per-level medians + an A->E delta table
node tool/aggregate.mjs recon-out/rea.jsonl
```

`recon-out/` is gitignored (measurement outputs stay local); `tool/aggregate.mjs`
is the committed, reproducible bridge from the raw runs to the numbers below.

## Result (blockdrop, sonnet low, REA attacker, n=3 medians)

Direction matches the original study: obfuscation does not reduce reconstruction
accuracy, it raises cost. The attacker is REA restricted to static-analysis
tools (no code execution); `A` is the plain bundle, `E` is the seeded
bytecode-VM + data-virtualization bundle. Both reconstruct correctly in all 3
runs; only the cost differs.

| metric | A (plain) | E (obfuscated) | Δ |
| --- | --- | --- | --- |
| accuracy | pass (3/3) | pass (3/3) | preserved |
| output (reasoning) tokens | 6,131 | 29,118 | **+375%** |
| wall time | 197.6s | 334.0s | **+69%** |
| input tokens | 705,057 | 514,692 | −27% |
| cost | $1.47 | $1.32 | −10% |

Obfuscation hits **reasoning, not reading**. On the plain bundle the attacker
reads source and its input tokens are large; on `E` there is little to read but
the decoder `__vd` and the VM have to be run *in the model's head*, so reasoning
(output) tokens jump ~5×. Input tokens and dollar cost are therefore the weak
signals here — input is dominated by the agent's fixed system/tool context at
this bundle size, and sonnet's cheap input price keeps the bill from reflecting
the reasoning blow-up. Time and output tokens are the clean cost signals.

### Ablation — the seeded interpreter encoding is the driver

Two REA rounds bracket the `seed` (interpreter obfuscation) change. Same game,
same static-only attacker, same `E` logic+data virtualization — the only
difference is whether the bytecode/interpreter is key-encoded:

| `E` variant | output tokens vs A | wall time vs A |
| --- | --- | --- |
| data-virtualization only (no seed) | +41% | +9% |
| + seeded bytecode encoding | **+375%** | **+69%** |

Virtualizing logic and data alone is a modest tax; forcing the attacker to first
recover the decoder is what makes static reconstruction expensive. (n=3 per
round, two rounds rather than one controlled sweep — treat the magnitudes as
indicative.)

## Use as a bundler plugin

Install with `npm install -D obfuscate-vm` on Node.js 22.13 or later.
The package supports Vite, Rollup, webpack, esbuild and Rspack.

```ts
import { defineConfig } from "vite";
import obfuscate from "obfuscate-vm/vite";

export default defineConfig({
  plugins: [obfuscate({ vmScope: "all", include: ["src/pages/checkout/**"], verbose: true })],
});
```

This configuration tries every supported function in the checkout directory.
Omit `include` to cover application modules across the build. To select functions
by name or annotation, use the default `vmScope: "selected"`. The build log shows
which functions were transformed and which fell back to JavaScript.
See the [package guide](packages/obfuscate-vm/README.md) for data selection,
interpreter options and a Next.js example.

### Per-function VM rules

```ts
/*! @obfuscate:vm-private */
export function discount(price: number) {
  return Math.floor(price * 0.9);
}
```

Mark a named function declaration with `@obfuscate:vm-private` to give it a dedicated VM at level D or E. Use the preserved `/*!` comment shown above when TypeScript is transpiled before the plugin. You can also set `privateVmFns: ["discount"]` in the plugin options. A private selection takes precedence over `vmFns`. Plain `@obfuscate:vm` functions and level E data use the module's shared VM. Unsupported functions fall back without emitting a private runtime.

For each selected declaration, the compiler assigns opcode numbers and an operand key, and emits an interpreter with matching dispatch cases. The same module and function identities produce repeatable builds. Each successfully compiled private function adds one interpreter to the module. The scope of this option is a function declaration; the plugin does not infer page boundaries.

#### Component experiment on 10block

In 12 paired trials on two `10block` tasks, a disassembler supplied for a previously studied component decoded the target in 12/12 shared-rule trials and 0/12 changed-rule trials. With REA static analysis and shell access, `gpt-6.2-sol` at low reasoning effort still reconstructed every target. Changing rules took longer in 11/12 pairs (median paired increase of 3.09 seconds). Total tokens increased in 5/12 pairs. In a separate Vite production build protecting scoring, layout, and piece selection, three VMs increased first-screen Brotli-compressed JS by 4.9% over one shared VM (7.15 to 7.50 kB). Putting each VM runtime in a separate JS file increased the corresponding overhead to 16.7% (7.26 to 8.47 kB).

## Reconstruction attacker: REA

`harness/run.mjs blockdrop <level> sonnet rea` runs the attacker with the REA
(reverse-engineering) MCP server attached, restricted to its static-analysis
tools (no code execution). Needs `rea-agents` reachable and a longer
`MCP_TIMEOUT` (set by the harness). `reaCalls` in the result records how many
REA tools the attacker actually invoked.

## Status

Done: VM core (D), data virtualization (E), seeded interpreter encoding,
equivalence gates, reconstruction harness (incl. REA-attacker mode), `blockdrop`
sample, unplugin wrapper + Vite/Next examples, `tool/aggregate.mjs` + the n=3
REA result above. Next: B/C passes, `pushpuzzle` + `fiveinrow` samples, a
multi-game REA sweep.
