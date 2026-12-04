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
