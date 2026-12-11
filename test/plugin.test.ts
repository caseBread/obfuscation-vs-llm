import { parse } from "@babel/parser";
import * as t from "@babel/types";
import { describe, it, expect } from "vitest";
import { readFileSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { collectAnnotated } from "../src/obf/transform.js";
import { unpluginObfuscate } from "../src/plugin.js";

const GAME = join(import.meta.dirname, "../src/games/blockdrop/game.mjs");
const SRC = readFileSync(GAME, "utf8");

// unplugin's rollup adapter exposes transform as a fn or {handler}
function rollupTransform(plugin: any) {
  const t = plugin.transform;
  return typeof t === "function" ? t : t.handler;
}

describe("collectAnnotated", () => {
  it("picks vm/data targets from @obfuscate annotations", () => {
    const src = `
      /* @obfuscate:vm */
      export function tick(n) { return n + 1; }
      function helper() {}
      /* @obfuscate:data */
      export const TABLE = [[0, 0], [1, 1]];
      export const plain = 5;
    `;
    const { vmFns, dataExports } = collectAnnotated(src);
    expect(vmFns).toEqual(["tick"]);
    expect(dataExports).toEqual(["TABLE"]);
  });
});

describe("unplugin wrapper (rollup adapter)", () => {
  it("transforms an included module and leaves behavior identical", async () => {
    const plugin: any = unpluginObfuscate.rollup({
      level: "E",
      include: [/game\.mjs$/],
      vmFns: ["rotate", "fits", "place", "clearLines", "score"],
      dataExports: ["CATALOG"],
    });
    expect(plugin.name).toBe("unplugin-obfuscate-vm");

    const out = await rollupTransform(plugin).call({}, SRC, GAME);
    expect(out && out.code, "plugin should transform the module").toBeTruthy();
    expect(out.code).toContain("__vm0"); // runtime injected
    expect(out.code).not.toContain("cells:"); // CATALOG structure erased (level E)

    // the transformed module still behaves like the original
    const tmp = mkdtempSync(join(tmpdir(), "obf-plugin-"));
    const f = join(tmp, "out.mjs");
    writeFileSync(f, out.code);
    const mod: any = await import(pathToFileURL(f).href);
    const orig: any = await import(pathToFileURL(GAME).href);
    expect(mod.CATALOG).toEqual(orig.CATALOG);
    const grid = [[1, 0, 1], [0, 0, 0], [1, 1, 1]];
    expect(mod.clearLines(grid)).toEqual(orig.clearLines(grid));
    expect(mod.score(3, 2)).toBe(orig.score(3, 2));
  });

  it("skips modules outside the include filter", () => {
    const plugin: any = unpluginObfuscate.rollup({ level: "E", include: [/game\.mjs$/] });
    expect(plugin.transformInclude.call({}, "/some/other/file.js")).toBe(false);
    expect(plugin.transformInclude.call({}, GAME)).toBe(true);
  });
});

describe("private function patterns", () => {
  const marked = "/*! @obfuscate:vm-private */";

  it("uses distinct, repeatable instruction streams for identical functions", async () => {
    const src = `\n${marked} export function first(n) { return n * 3; }
      ${marked} export function second(n) { return n * 3; }
      export function plain(n) { return n * 3; }`;
    const plugin: any = unpluginObfuscate.rollup({});
    const build = (id: string) => rollupTransform(plugin).call({}, src, id);
    const { code } = await build("/app/a.js");
    const streams = [...code.matchAll(/return _vmPrivate\d*\((\[[\d, ]+\])/g)].map(m => m[1]);
    expect(new Set(streams).size).toBe(2);
    expect(code).not.toContain("__vm0");
    expect(code).toBe((await build("/app/a.js")).code);
    expect(code).not.toBe((await build("/app/b.js")).code);
    const disabled: any = unpluginObfuscate.rollup({ annotations: false });
    expect(await rollupTransform(disabled).call({}, src, "/app/a.js")).toBeNull();
  });

  it("defaults to rotating every interpreter dispatch and allows one global opt-out", async () => {
    const input = "export function a(x) { return x + 1 } export function b(x) { return x * 2 }";
    async function build(obfuscateInterpreter?: boolean) {
      const plugin = unpluginObfuscate.rollup({ vmFns: ["a"], privateVmFns: ["b"], obfuscateInterpreter });
      return (await rollupTransform(plugin).call({}, input, "/game.js")).code as string;
    }
    function dispatches(code: string) {
      const labels: number[][] = [];
      for (const fn of parse(code, { sourceType: "module" }).program.body) {
        if (!t.isFunctionDeclaration(fn)) continue;
        t.traverseFast(fn, node => {
          if (t.isSwitchStatement(node) && node.cases.length === 26) {
            labels.push(node.cases.map(c => {
              t.assertNumericLiteral(c.test);
              return c.test.value;
            }));
          }
        });
      }
      return labels;
    }
    const defaultBuild = await build();
    expect(defaultBuild).toBe(await build(true));
    const original = dispatches(await build(false));
    expect(original).toEqual([
      Array.from({ length: 26 }, (_, i) => i + 1),
      Array.from({ length: 26 }, (_, i) => i + 31),
    ]);
    expect(dispatches(defaultBuild)).toEqual(original.map(c => [...c.slice(9), ...c.slice(0, 9)]));
  });

  it("only emits an interpreter for supported, selected declarations", async () => {
    const src = `${marked} export async function later(n) { return n; }
      ${marked} export function pick(n) { return n + 1; }
      export function other() { function pick(n) { return n + 2; } return pick(5); }`;
    const plugin: any = unpluginObfuscate.rollup({});
    const { code } = await rollupTransform(plugin).call({}, src, "/app/c.js");
    expect(code.match(/function _vmPrivate\d*\(/g)).toHaveLength(1);
    expect(code).toContain("return n + 2;");
  });

  it("preserves mixed private, shared and data functions in a Vite TypeScript production build", async () => {
    const { build } = await import("vite");
    const { rmSync } = await import("node:fs");
    const root = mkdtempSync(join(tmpdir(), "private-vm-vite-"));
    try {
      writeFileSync(join(root, "entry.ts"), `
        /*! @obfuscate:data */ export const rates = [1, 3, 5];
        /*! @obfuscate:vm */ export function rate(i: number) { return rates[i]; }
        ${marked}
        export function price(n: number) {
          let total = 0;
          for (let i = 0; i < n; i++) total += Math.max(rate(i % 3), 2);
          return total;
        }
        export function doubled(n: number) { return n * 2; }
      `);
      await build({
        root, configFile: false, logLevel: "silent",
        plugins: [unpluginObfuscate.vite({ privateVmFns: ["doubled"] })],
        build: { minify: false, lib: { entry: join(root, "entry.ts"), formats: ["es"], fileName: () => "out.mjs" } },
      });
      const output = join(root, "dist/out.mjs");
      const code = readFileSync(output, "utf8");
      expect(code.match(/function _vmPrivate\d*\(/g)).toHaveLength(2);
      expect(code).toContain("function __vm0(");
      const mod = await import(pathToFileURL(output).href);
      expect(mod.rates).toEqual([1, 3, 5]);
      for (let n = 0; n <= 40; n++) {
        expect(mod.price(n)).toBe(Array.from({ length: n }, (_, i) => [2, 3, 5][i % 3]).reduce((a,b) => a+b, 0));
        expect(mod.doubled(n)).toBe(2 * n);
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("vmScope all", () => {
  it("selects a page or the whole project without annotations and respects exclusions", async () => {
    const { build } = await import("vite");
    const { mkdirSync, rmSync } = await import("node:fs");
    const root = mkdtempSync(join(tmpdir(), "vm-scope-"));
    try {
      mkdirSync(join(root, "pages"));
      writeFileSync(join(root, "entry.ts"), `
        export * from "./pages/score";
        export * from "./other";
        export * from "./skip";
      `);
      writeFileSync(join(root, "pages/score.ts"), `
        export function score(n: number) { return n * 42 }
        export const label = (n: number) => score(n) + " pts";
        export const next = function(n: number) { return n + 17 };
        export async function later() { return 55 }
      `);
      writeFileSync(join(root, "other.ts"), "export function other(n: number) { return n - 21 }");
      writeFileSync(join(root, "skip.ts"), "export function skip(n: number) { return n + 36 }");
      for (const scope of ["page", "project", "selected"]) {
        const file = scope + ".mjs";
        await build({
          root, configFile: false, logLevel: "silent",
          plugins: [unpluginObfuscate.vite({
            vmScope: scope === "selected" ? "selected" : "all",
            include: scope === "page" ? ["pages/**"] : undefined,
            exclude: ["skip.ts"],
          })],
          build: { minify: false, lib: { entry: join(root, "entry.ts"), formats: ["es"], fileName: () => file } },
        });
        const path = join(root, "dist", file);
        const code = readFileSync(path, "utf8");
        expect(code.match(/return __vm0[\w$]*\(/g) ?? []).toHaveLength(
          scope === "selected" ? 0 : scope === "page" ? 3 : 4,
        );
        const mod = await import(pathToFileURL(path).href);
        expect([mod.score(2), mod.label(3), mod.next(5), await mod.later(), mod.other(5), mod.skip(5)])
          .toEqual([84, "126 pts", 22, 55, -16, 41]);
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("reads live bindings on demand and preserves guarded globals and methods", async () => {
    const plugin = unpluginObfuscate.rollup({ vmScope: "all" });
    const src = `
      let count = 0;
      function inc() { count++; }
      export const page = {
        update() { inc(); return count; },
        mounted() { return typeof missingBrowserGlobal !== "undefined"; }
      };
    `;
    const { code } = await rollupTransform(plugin).call({}, src, "/app/page.js");
    expect(code).toContain("return __vm0(");
    const mod = await import("data:text/javascript," + encodeURIComponent(code));
    expect([mod.page.update(), mod.page.update(), mod.page.mounted()]).toEqual([1, 2, false]);
  });

  it("keeps private overrides, avoids runtime collisions and skips unsupported code", async () => {
    const source = `
      const __vm0 = 7;
      export function a(n) { return n + __vm0; }
      export function b(n) { return n * 2; }
      export async function later() { return 55 }
    `;
    const plugin = unpluginObfuscate.rollup({ vmScope: "all", privateVmFns: ["b"] });
    const { code } = await rollupTransform(plugin).call({}, source, "/app/page.js");
    expect(code).toContain("_vmPrivate(");
    const mod = await import("data:text/javascript," + encodeURIComponent(code));
    expect([mod.a(1), mod.b(2), await mod.later()]).toEqual([8, 4, 55]);
    const untouched = await rollupTransform(plugin).call({}, "async function load() {}", "/app/other.js");
    expect(untouched).toBeNull();
  });
});
