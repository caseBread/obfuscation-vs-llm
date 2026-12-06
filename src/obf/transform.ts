// Obfuscation transform: rewrite a JS module source into levels A / D / E.
//
//  A — passthrough (reference bundle: comments stripped, re-emitted).
//  D — selected logic kernels compiled to bytecode and replaced by a `__vm0`
//      call. Non-compilable kernels fall back (left as-is) and are logged.
//  E — D plus data virtualization: a readable data export (e.g. CATALOG) is
//      wrapped in a builder and compiled to the same bytecode VM, so its
//      literal structure vanishes from the source.

import { parse } from "@babel/parser";
import _traverse, { type NodePath } from "@babel/traverse";
import _generate from "@babel/generator";
import * as t from "@babel/types";
import { specializeVM } from "../vm/private-pattern.js";
import { compileFunction, CompileError } from "../vm/compile.js";
import { emitRuntimeSource, keyFromSeed, encodeBytecode, emitDecoderSource } from "../vm/runtime.js";

const traverse: typeof _traverse = (_traverse as any).default ?? _traverse;
const generate: typeof _generate = (_generate as any).default ?? _generate;

export type Level = "A" | "D" | "E";

export interface ObfOptions {
  vmFns?: string[]; // kernel function names to virtualize (D, E)
  privateVmFns?: string[];
  privateAnnotations?: boolean;
  moduleId?: string; // stable module identity used for per-function VM patterns
  dataExports?: string[]; // const export names to data-virtualize (E only)
  seed?: string; // when set, bytecode is key-encoded and decoded inline (interpreter obfuscation)
}

const DECODER = "__vd";

export interface ObfResult {
  code: string;
  log: string[];
}

function serializeConst(v: unknown): string {
  if (typeof v === "number") {
    if (Number.isNaN(v)) return "NaN";
    if (v === Infinity) return "Infinity";
    if (v === -Infinity) return "-Infinity";
    return String(v);
  }
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "boolean") return String(v);
  if (v === null) return "null";
  throw new Error("unexpected const kind: " + String(v));
}

function parseExpr(src: string): t.Expression {
  const ast = parse("(" + src + ")");
  return (ast.program.body[0] as t.ExpressionStatement).expression;
}

function vmCall(
  bc: number[],
  consts: unknown[],
  caps: string[],
  paramNames: string[],
  key: [number, number] | null,
  runtimeName = "__vm0",
): string {
  const K = "[" + consts.map(serializeConst).join(",") + "]";
  const bcText = key
    ? `${DECODER}(${JSON.stringify(encodeBytecode(bc, key[0], key[1]))})`
    : JSON.stringify(bc);
  return `${runtimeName}(${bcText},${K},[${caps.join(",")}],[${paramNames.join(",")}])`;
}

function hasFunctionTag(path: NodePath<t.FunctionDeclaration>, tag: RegExp): boolean {
  const owner = t.isExportDeclaration(path.parent) ? path.parent : null;
  return [path.node, owner].some(node => node?.leadingComments?.some(c => tag.test(c.value)));
}

/**
 * Scan source for `@obfuscate:vm` / `@obfuscate:data` annotations so a bundler
 * plugin can pick targets without the user naming functions by hand.
 */
export function collectAnnotated(src: string): { vmFns: string[]; dataExports: string[] } {
  const vmFns: string[] = [];
  const dataExports: string[] = [];
  const has = (node: t.Node | null | undefined, tag: string): boolean =>
    !!node?.leadingComments?.some((c) => c.value.includes(tag));
  let ast;
  try {
    ast = parse(src, { sourceType: "module", plugins: ["typescript", "jsx"] });
  } catch {
    return { vmFns, dataExports };
  }
  traverse(ast, {
    FunctionDeclaration(path) {
      const name = path.node.id?.name;
      if (!name) return;
      if (hasFunctionTag(path, /@obfuscate:vm(?![\w:-])/)) vmFns.push(name);
    },
    VariableDeclaration(path) {
      const tagged = has(path.node, "@obfuscate:data") || has(path.parent, "@obfuscate:data");
      if (!tagged) return;
      for (const d of path.node.declarations) if (t.isIdentifier(d.id)) dataExports.push(d.id.name);
    },
  });
  return { vmFns: [...new Set(vmFns)], dataExports: [...new Set(dataExports)] };
}

export function obfuscate(src: string, level: Level, opts: ObfOptions = {}): ObfResult {
  const log: string[] = [];
  const ast = parse(src, { sourceType: "module" });
  const vmFns = level === "A" ? [] : opts.vmFns ?? [];
  const dataExports = level === "E" ? opts.dataExports ?? [] : [];
  const key = level !== "A" && opts.seed ? keyFromSeed(opts.seed) : null;
  let used = false;
  const privateRuntimes: t.FunctionDeclaration[] = [];

  traverse(ast, {
    FunctionDeclaration(path) {
      const name = path.node.id?.name;
      if (!name || level === "A") return;
      const privateVM = opts.privateVmFns?.includes(name) ||
        (opts.privateAnnotations && hasFunctionTag(path, /@obfuscate:vm-private(?![\w:-])/));
      if (!privateVM && !vmFns.includes(name)) return;
      const params = path.node.params.map((p) => (t.isIdentifier(p) ? p.name : null));
      if (params.some((p) => p === null)) {
        log.push(`fallback ${name}: non-simple param`);
        return;
      }
      try {
        const prog = compileFunction(path.node);
        let words = prog.bc;
        let runtimeName = "__vm0";
        if (privateVM) {
          const id = path.scope.generateUidIdentifier("vmPrivate");
          const identity = JSON.stringify([opts.seed, opts.moduleId, name, id.name]);
          const pattern = specializeVM(words, id, identity);
          privateRuntimes.push(pattern.runtime);
          words = pattern.words;
          runtimeName = id.name;
        } else {
          used = true;
        }
        const call = vmCall(words, prog.consts, prog.caps, params as string[], privateVM ? null : key, runtimeName);
        path.node.body = t.blockStatement([t.returnStatement(parseExpr(call))]);
        log.push(`vm ${name} (bc=${prog.bc.length}, consts=${prog.consts.length}, caps=[${prog.caps.join(",")}])`);
      } catch (e) {
        if (e instanceof CompileError) log.push(`fallback ${name}: ${e.message}`);
        else throw e;
      }
    },
    VariableDeclarator(path) {
      const id = path.node.id;
      if (!t.isIdentifier(id) || !dataExports.includes(id.name) || !path.node.init) return;
      const builder = t.functionExpression(null, [], t.blockStatement([t.returnStatement(path.node.init as t.Expression)]));
      try {
        const prog = compileFunction(builder);
        path.node.init = parseExpr(vmCall(prog.bc, prog.consts, prog.caps, [], key));
        used = true;
        log.push(`data ${id.name} (bc=${prog.bc.length}, consts=${prog.consts.length})`);
      } catch (e) {
        if (e instanceof CompileError) log.push(`fallback data ${id.name}: ${e.message}`);
        else throw e;
      }
    },
  });

  ast.program.body.unshift(...privateRuntimes);
  const body = generate(ast, { comments: false, compact: false }).code;
  let runtime = "";
  if (used) {
    runtime = emitRuntimeSource("__vm0");
    if (key) runtime += "\n" + emitDecoderSource(DECODER, key[0], key[1]);
    runtime += "\n\n";
  }
  return { code: runtime + body + (used ? "\n" : ""), log };
}
