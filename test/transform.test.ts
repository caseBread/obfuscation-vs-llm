import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { obfuscate, type Level } from "../src/obf/transform.js";

const GAME = join(import.meta.dirname, "../src/games/blockdrop/game.mjs");
const SRC = readFileSync(GAME, "utf8");
const VM_FNS = ["rotate", "fits", "place", "clearLines", "score"];
const DATA = ["CATALOG"];

type Mod = Record<string, any>;
const tmp = mkdtempSync(join(tmpdir(), "obf-"));

async function buildMod(level: Level): Promise<{ mod: Mod; code: string; log: string[] }> {
  const { code, log } = obfuscate(SRC, level, { vmFns: VM_FNS, dataExports: DATA });
  const file = join(tmp, `blockdrop-${level}.mjs`);
  writeFileSync(file, code);
  const mod = await import(pathToFileURL(file).href + "?t=" + Date.now());
  return { mod, code, log };
}

// deterministic-ish fuzz inputs for each public fn
const ri = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
function randGrid(h: number, w: number) {
  return Array.from({ length: h }, () => Array.from({ length: w }, () => (Math.random() < 0.45 ? ri(1, 3) : 0)));
}
function randCells() {
  return Array.from({ length: ri(1, 5) }, () => [ri(0, 3), ri(0, 3)]);
}

const CASES: Array<{ fn: string; gen: () => unknown[] }> = [
  { fn: "rotate", gen: () => [randCells()] },
  { fn: "fits", gen: () => { const h = ri(2, 5), w = ri(2, 5); return [randGrid(h, w), randCells(), ri(-1, w), ri(-1, h)]; } },
  { fn: "place", gen: () => { const h = ri(3, 5), w = ri(3, 5); return [randGrid(h, w), [[0, 0], [1, 0]], 0, 0, 9]; } },
  { fn: "clearLines", gen: () => [randGrid(ri(2, 5), ri(2, 4))] },
  { fn: "score", gen: () => [ri(0, 8), ri(0, 5)] },
];

let orig: Mod;
beforeAll(async () => {
  orig = await import(pathToFileURL(GAME).href);
});

describe("blockdrop obfuscation preserves behavior (equivalence gate)", () => {
  for (const level of ["A", "D", "E"] as Level[]) {
    it(`level ${level}: public API matches original over fuzzed inputs`, async () => {
      const { mod, log } = await buildMod(level);
      // every kernel/data target must actually transform (no silent fallback) for D/E
      if (level !== "A") {
        for (const f of VM_FNS) expect(log.some((l) => l.startsWith(`vm ${f} `)), `fallback: ${f}\n${log.join("\n")}`).toBe(true);
      }
      if (level === "E") expect(log.some((l) => l.startsWith("data CATALOG")), log.join("\n")).toBe(true);

      // CATALOG deep-equal
      expect(mod.CATALOG).toEqual(orig.CATALOG);
      // function outputs deep-equal over fuzz
      for (const c of CASES) {
        for (let i = 0; i < 120; i++) {
          const a1 = c.gen();
          const a2 = structuredClone(a1);
          expect(mod[c.fn](...a1)).toEqual(orig[c.fn](...a2));
        }
      }
    });
  }

  it("seeded E (encoded bytecode) stays equivalent and hides the raw bytecode", async () => {
    const { code, log } = obfuscate(SRC, "E", { vmFns: VM_FNS, dataExports: DATA, seed: "mtg-2026" });
    expect(log.some((l) => l.startsWith("data CATALOG"))).toBe(true);
    expect(code).toContain("__vd("); // decoder call present
    const file = join(tmp, "blockdrop-Eseed.mjs");
    writeFileSync(file, code);
    const mod: any = await import(pathToFileURL(file).href + "?t=" + Date.now());
    expect(mod.CATALOG).toEqual(orig.CATALOG);
    for (let i = 0; i < 120; i++) {
      const g = randGrid(ri(2, 5), ri(2, 4));
      expect(mod.clearLines(structuredClone(g))).toEqual(orig.clearLines(structuredClone(g)));
    }
  });

  it("level E erases the CATALOG literal structure from the source", async () => {
    const { code: codeA } = await buildMod("A");
    const { code: codeE } = await buildMod("E");
    expect(codeA).toContain("cells:");
    expect(codeA).toMatch(/\[\s*\[/); // nested coordinate arrays present
    expect(codeE).not.toContain("cells:"); // table structure gone
  });
});
