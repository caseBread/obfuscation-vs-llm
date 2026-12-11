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
  vmScope?: "selected" | "all";
  vmFns?: string[]; // kernel function names to virtualize (D, E)
  privateVmFns?: string[];
  privateAnnotations?: boolean;
  obfuscateInterpreter?: boolean;
  moduleId?: string; // stable module identity used for per-function VM patterns
  dataExports?: string[]; // const export names to data-virtualize (E only)
  seed?: string; // when set, bytecode is key-encoded and decoded inline (interpreter obfuscation)
}

const DECODER = "__vd";

export interface ObfResult {
  code: string;
  log: string[];
}

// Only the outer dispatch moves. Each handler exits the switch or returns.
function rotateInterpreterDispatch(runtime: t.FunctionDeclaration): void {
  traverse(t.file(t.program([runtime])), {
    SwitchStatement(path) {
      const cases = path.node.cases;
      cases.push(...cases.splice(0, 9));
      path.stop();
    },
  });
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
  lazyCaptures = false,
): string {
  const K = "[" + consts.map(serializeConst).join(",") + "]";
  const bcText = key
    ? `${DECODER}(${JSON.stringify(encodeBytecode(bc, key[0], key[1]))})`
    : JSON.stringify(bc);
  // Bulk selection also reaches event handlers and live imports. Read those
  // bindings when the bytecode asks for them, including after a side effect.
  const captured = lazyCaptures && caps.length
    ? "{" + caps.map((name, i) => `get ${i}(){return ${name}}`).join(",") + "}"
    : "[" + caps.join(",") + "]";
  return `${runtimeName}(${bcText},${K},${captured},[${paramNames.join(",")}])`;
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
  const all = opts.vmScope === "all";
  let sharedName = "__vm0";
  if (src.includes(sharedName)) {
    const identifiers = new Set<string>();
    t.traverseFast(ast, node => { if (t.isIdentifier(node)) identifiers.add(node.name); });
    while (identifiers.has(sharedName)) sharedName += "_";
  }

  traverse(ast, {
    Function(path) {
      if (level === "A") return;
      const fn = path.node;
      const parent = path.parent;
      const assigned = t.isVariableDeclarator(parent) && t.isIdentifier(parent.id) ? parent.id.name : null;
      const method = t.isObjectMethod(fn) || t.isClassMethod(fn) || t.isClassPrivateMethod(fn);
      const name = method ? (t.isIdentifier(fn.key) ? fn.key.name : null) :
        (t.isArrowFunctionExpression(fn) ? assigned : fn.id?.name ?? assigned);
      const label = name ?? "anonymous@" + (fn.loc?.start.line ?? "?");
      const declaration = path.isFunctionDeclaration();
      if (!all && (!declaration || !name)) return;
      const privateVM = (name && opts.privateVmFns?.includes(name)) ||
        (opts.privateAnnotations && path.isFunctionDeclaration() &&
          hasFunctionTag(path, /@obfuscate:vm-private(?![\w:-])/));
      if (!all && !privateVM && (!name || !vmFns.includes(name))) return;
      if (method && fn.kind === "constructor") {
        log.push(`fallback ${label}: constructor`);
        return;
      }
      const params = path.node.params.map((p) => (t.isIdentifier(p) ? p.name : null));
      if (params.some((p) => p === null)) {
        log.push(`fallback ${label}: non-simple param`);
        return;
      }
      try {
        const target = method
          ? t.functionExpression(null, fn.params as t.FunctionExpression["params"], fn.body, fn.generator, fn.async)
          : fn;
        const prog = compileFunction(target);
        if (all) {
          if (prog.caps.some(name => name === "eval" || name === "arguments")) {
            throw new CompileError("scope-sensitive capture");
          }
          path.traverse({
            UnaryExpression(ref) {
              const arg = ref.node.argument;
              if (ref.node.operator === "typeof" && t.isIdentifier(arg) && !ref.scope.hasBinding(arg.name)) {
                throw new CompileError("typeof on a possibly missing global");
              }
            },
            VariableDeclaration(local) {
              if (local.node.kind === "var") throw new CompileError("hoisted local");
            },
          });
        }
        let words = prog.bc;
        let runtimeName = sharedName;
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
        const call = vmCall(words, prog.consts, prog.caps, params as string[], privateVM ? null : key, runtimeName, all);
        path.node.body = t.blockStatement([t.returnStatement(parseExpr(call))]);
        path.skip();
        log.push(`vm ${label} (bc=${prog.bc.length}, consts=${prog.consts.length}, caps=[${prog.caps.join(",")}])`);
      } catch (e) {
        if (e instanceof CompileError) log.push(`fallback ${label}: ${e.message}`);
        else throw e;
      }
    },
    VariableDeclarator(path) {
      const id = path.node.id;
      if (!t.isIdentifier(id) || !dataExports.includes(id.name) || !path.node.init) return;
      const builder = t.functionExpression(null, [], t.blockStatement([t.returnStatement(path.node.init as t.Expression)]));
      try {
        const prog = compileFunction(builder);
        path.node.init = parseExpr(vmCall(prog.bc, prog.consts, prog.caps, [], key, sharedName));
        used = true;
        log.push(`data ${id.name} (bc=${prog.bc.length}, consts=${prog.consts.length})`);
      } catch (e) {
        if (e instanceof CompileError) log.push(`fallback data ${id.name}: ${e.message}`);
        else throw e;
      }
    },
  });

  const reorder = opts.obfuscateInterpreter !== false;
  if (reorder) privateRuntimes.forEach(rotateInterpreterDispatch);
  ast.program.body.unshift(...privateRuntimes);
  const body = generate(ast, { comments: false, compact: false }).code;
  let runtime = "";
  if (used) {
    runtime = emitRuntimeSource(sharedName);
    if (reorder) {
      const shared = parse(runtime).program.body[0];
      t.assertFunctionDeclaration(shared);
      rotateInterpreterDispatch(shared);
      runtime = generate(shared, { comments: false }).code;
    }
    if (key) runtime += "\n" + emitDecoderSource(DECODER, key[0], key[1]);
    runtime += "\n\n";
  }
  return { code: runtime + body + (used ? "\n" : ""), log };
}
