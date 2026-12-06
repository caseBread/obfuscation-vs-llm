// Bundler plugin: the one function a user drops into their build config.
//
// Works across Vite / Rollup / webpack / esbuild / Rspack via unplugin. The
// user sets `level` and `include`; which functions get virtualized is decided
// by `@obfuscate:vm` / `@obfuscate:data` annotations (or explicit option lists).
// A module that fails to transform is left untouched — the build never breaks.
//
//   // vite.config.ts
//   import obfuscate from 'obfuscate-vm/vite'
//   export default defineConfig({ plugins: [obfuscate({ level: 'E', include: ['src/game/**'] })] })

import { isAbsolute, relative } from "node:path";
import { createUnplugin } from "unplugin";
import { createFilter, type FilterPattern } from "@rollup/pluginutils";
import { obfuscate, collectAnnotated, type Level } from "./obf/transform.js";

export interface ObfuscatePluginOptions {
  /** A (passthrough) | D (logic VM) | E (D + data virtualization). Default: "E". */
  level?: Level;
  /** Globs/regex of modules to process. Default: all js/ts. */
  include?: FilterPattern;
  /** Globs/regex to skip. Default: node_modules and test files. */
  exclude?: FilterPattern;
  /** Also pick targets from `@obfuscate:*` annotations. Default: true. */
  annotations?: boolean;
  /** Explicit kernel function names to virtualize (merged with annotations). */
  vmFns?: string[];
  /** Named functions that each get a dedicated instruction set. */
  privateVmFns?: string[];
  /** Explicit data export names to virtualize for level E (merged with annotations). */
  dataExports?: string[];
  /** Log each module's transform decisions. Default: false. */
  verbose?: boolean;
}

export const unpluginObfuscate = createUnplugin((raw: ObfuscatePluginOptions = {}) => {
  const level: Level = raw.level ?? "E";
  const filter = createFilter(
    raw.include ?? [/\.[cm]?[jt]sx?$/],
    raw.exclude ?? [/node_modules/, /\.(test|spec)\./],
  );
  return {
    name: "unplugin-obfuscate-vm",
    // Run after other transforms so we see (mostly) plain JS, matching the
    // shipped-bundle threat model and keeping our parser off raw TS syntax.
    enforce: "post",
    transformInclude(id) {
      return filter(id);
    },
    transform(code, id) {
      if (level === "A") return null;
      const ann = raw.annotations === false ? { vmFns: [], dataExports: [] } : collectAnnotated(code);
      const vmFns = [...new Set([...(raw.vmFns ?? []), ...ann.vmFns])];
      const dataExports = [...new Set([...(raw.dataExports ?? []), ...ann.dataExports])];
      const privateAnnotations = raw.annotations !== false && code.includes("@obfuscate:vm-private");
      if (!vmFns.length && !dataExports.length && !raw.privateVmFns?.length && !privateAnnotations) return null;
      try {
        const moduleId = (isAbsolute(id) ? relative(process.cwd(), id) : id).replaceAll("\\", "/");
        const { code: out, log } = obfuscate(code, level, {
          vmFns, dataExports, privateAnnotations, privateVmFns: raw.privateVmFns, moduleId,
        });
        if (!log.length && !vmFns.length && !dataExports.length) return null;
        if (raw.verbose) for (const l of log) console.log(`[obfuscate] ${id}: ${l}`);
        return { code: out, map: null };
      } catch (e) {
        // Never break the build: skip this module and report.
        console.warn(`[obfuscate] skipped ${id}: ${(e as Error).message}`);
        return null;
      }
    },
  };
});

export default unpluginObfuscate;
export const vite = unpluginObfuscate.vite;
export const rollup = unpluginObfuscate.rollup;
export const webpack = unpluginObfuscate.webpack;
export const esbuild = unpluginObfuscate.esbuild;
export const rspack = unpluginObfuscate.rspack;
