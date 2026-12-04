import { describe, it, expect } from "vitest";
import { parse } from "@babel/parser";
import * as t from "@babel/types";
import { compileFunction, type VMProgram } from "../src/vm/compile.js";
import { __vm0 } from "../src/vm/runtime.js";

type Fn = t.FunctionDeclaration | t.FunctionExpression | t.ArrowFunctionExpression;

function firstFn(src: string): { fn: Fn; text: string } {
  const ast = parse(src, { sourceType: "module" });
  for (const node of ast.program.body) {
    if (t.isFunctionDeclaration(node)) return { fn: node, text: src.slice(node.start!, node.end!) };
    if (t.isExpressionStatement(node) && (t.isFunctionExpression(node.expression) || t.isArrowFunctionExpression(node.expression)))
      return { fn: node.expression, text: src.slice(node.expression.start!, node.expression.end!) };
    if (t.isVariableDeclaration(node)) {
      const d = node.declarations[0];
      if (d.init && (t.isFunctionExpression(d.init) || t.isArrowFunctionExpression(d.init)))
        return { fn: d.init, text: src.slice(d.init.start!, d.init.end!) };
    }
  }
  throw new Error("no function found");
}

const CAP_SCOPE: Record<string, unknown> = { Math, Object, Array, JSON, String, Number };

function buildOriginal(text: string, caps: string[]): (...a: unknown[]) => unknown {
  const factory = new Function(...caps, "return (" + text + ");");
  return factory(...caps.map((n) => CAP_SCOPE[n])) as (...a: unknown[]) => unknown;
}

function runVM(prog: VMProgram, args: unknown[]): unknown {
  return __vm0(prog.bc, prog.consts, prog.caps.map((n) => CAP_SCOPE[n]), args);
}

/** Compile, then assert original and VM agree on every fuzzed input. */
function assertEquivalent(src: string, gen: () => unknown[], runs = 300) {
  const { fn, text } = firstFn(src);
  const prog = compileFunction(fn);
  const orig = buildOriginal(text, prog.caps);
  for (let i = 0; i < runs; i++) {
    const args = gen();
    const copyA = structuredClone(args);
    const copyB = structuredClone(args);
    expect(runVM(prog, copyA)).toEqual(orig(...copyB));
  }
  return prog;
}

const randInt = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
const randArr = (n: number, f: () => unknown) => Array.from({ length: n }, f);

describe("vm compiler <-> interpreter equivalence", () => {
  it("arithmetic, loop, array lookup, conditionals", () => {
    const src = `
      function score(board, weights) {
        let total = 0;
        for (let i = 0; i < board.length; i++) {
          const cell = board[i];
          if (cell > 0) total += weights[cell % weights.length] * (i + 1);
          else if (cell < 0) total -= 2;
        }
        return total > 100 ? 100 : total;
      }`;
    assertEquivalent(src, () => [
      randArr(randInt(0, 8), () => randInt(-3, 5)),
      randArr(randInt(1, 4), () => randInt(1, 9)),
    ]);
  });

  it("captures a global (Math) and calls a method", () => {
    const src = `function maxOf(xs){ let m = -Infinity; for (let i=0;i<xs.length;i++){ m = Math.max(m, xs[i]); } return m; }`;
    const prog = assertEquivalent(src, () => [randArr(randInt(1, 6), () => randInt(-50, 50))]);
    expect(prog.caps).toContain("Math");
  });

  it("nested loops, object/array literals, method call (push)", () => {
    const src = `
      function transform(grid) {
        const out = [];
        for (let y = 0; y < grid.length; y++) {
          const row = grid[y];
          for (let x = 0; x < row.length; x++) {
            if (row[x] !== 0) out.push({ x: x, y: y, v: row[x] * 2 });
          }
        }
        return out;
      }`;
    assertEquivalent(src, () => [randArr(randInt(0, 3), () => randArr(randInt(0, 3), () => randInt(0, 2)))]);
  });

  it("nullish, compound assign, indexed compound assign, logical, conditional", () => {
    const src = `
      function f(a, b) {
        let r = a ?? 10;
        r += b > 0 ? b : -b;
        const arr = [0, 0, 0];
        arr[((a % 3) + 3) % 3] += 5;
        return { r: r, arr: arr, big: (r > 50) && (b < 100) };
      }`;
    assertEquivalent(src, () => [
      Math.random() < 0.2 ? null : randInt(-9, 9),
      randInt(-120, 120),
    ]);
  });

  it("prefix/postfix update expressions", () => {
    const src = `function g(n){ let s=0; let i=0; while(i<n){ s += i++; } let j=n; let acc=0; while(j>0){ acc += --j; } return [s, acc]; }`;
    assertEquivalent(src, () => [randInt(0, 20)]);
  });

  it("emitted bytecode for a+1 has the expected shape (opcode-drift guard)", () => {
    const { fn } = firstFn(`function h(a){ return a + 1; }`);
    const prog = compileFunction(fn);
    // LOAD 0 | PUSH_CONST 0 | BIN '+'(1) | RET | (trailing RET_UNDEF, unreachable)
    expect(prog.bc).toEqual([6, 0, 1, 0, 11, 1, 24, 25]);
    expect(prog.consts).toEqual([1]);
    expect(__vm0(prog.bc, prog.consts, [], [41])).toBe(42);
  });
});
