// JS function -> stack-machine bytecode compiler.
//
// Supports a deliberate subset sufficient for pure/synchronous logic kernels.
// Anything outside the subset throws `CompileError`, which the D/E passes catch
// to fall back to a lower obfuscation level (never a broken bundle).

import * as t from "@babel/types";
import { OP, BIN, UN } from "./runtime.js";

export class CompileError extends Error {}

export interface VMProgram {
  bc: number[];
  consts: unknown[];
  caps: string[]; // free identifier names, in closure-index order
}

type Fn = t.FunctionDeclaration | t.FunctionExpression | t.ArrowFunctionExpression;

const BINOPS = new Set(Object.keys(BIN));
const UNOPS = new Set(["-", "+", "!", "~", "typeof", "void"]);

export function compileFunction(fn: Fn): VMProgram {
  return new Compiler().run(fn);
}

class Compiler {
  bc: number[] = [];
  consts: unknown[] = [];
  caps: string[] = [];
  private constMap = new Map<string, number>();
  private scopes: Array<Map<string, number>> = [];
  private nextSlot = 0;
  private loops: Array<{ brk: number; cont: number }> = [];
  private patches: Array<{ at: number; label: number }> = [];
  private labelAddr: number[] = [];

  run(fn: Fn): VMProgram {
    if (fn.async || fn.generator) throw new CompileError("async/generator");
    this.pushScope();
    for (const p of fn.params) {
      if (!t.isIdentifier(p)) throw new CompileError("non-simple param");
      this.declare(p.name);
    }
    if (t.isBlockStatement(fn.body)) {
      this.block(fn.body.body);
      this.emit(OP.RET_UNDEF);
    } else {
      // arrow with expression body
      this.expr(fn.body);
      this.emit(OP.RET);
    }
    this.popScope();
    this.resolveLabels();
    return { bc: this.bc, consts: this.consts, caps: this.caps };
  }

  // ---- emit helpers ----
  private emit(...n: number[]) { for (const x of n) this.bc.push(x); }
  private konst(v: unknown): number {
    const key = typeof v === "string" ? "s:" + v : typeof v + ":" + String(v);
    let i = this.constMap.get(key);
    if (i === undefined) { i = this.consts.push(v) - 1; this.constMap.set(key, i); }
    return i;
  }
  private newLabel(): number { return this.labelAddr.push(-1) - 1; }
  private place(label: number) { this.labelAddr[label] = this.bc.length; }
  private emitJump(op: number, label: number) {
    this.emit(op);
    this.patches.push({ at: this.bc.length, label });
    this.bc.push(0);
  }
  private resolveLabels() {
    for (const p of this.patches) {
      const a = this.labelAddr[p.label];
      if (a < 0) throw new CompileError("unresolved label");
      this.bc[p.at] = a;
    }
  }

  // ---- scope ----
  private pushScope() { this.scopes.push(new Map()); }
  private popScope() { this.scopes.pop(); }
  private declare(name: string): number {
    const slot = this.nextSlot++;
    this.scopes[this.scopes.length - 1].set(name, slot);
    return slot;
  }
  private resolveLocal(name: string): number | null {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const s = this.scopes[i].get(name);
      if (s !== undefined) return s;
    }
    return null;
  }
  private capIndex(name: string): number {
    let i = this.caps.indexOf(name);
    if (i < 0) i = this.caps.push(name) - 1;
    return i;
  }

  // ---- statements ----
  private block(stmts: t.Statement[]) {
    this.pushScope();
    for (const s of stmts) this.stmt(s);
    this.popScope();
  }

  private stmt(s: t.Statement) {
    switch (s.type) {
      case "VariableDeclaration":
        for (const d of s.declarations) {
          if (!t.isIdentifier(d.id)) throw new CompileError("destructuring decl");
          const slot = this.declare(d.id.name);
          if (d.init) { this.expr(d.init); this.emit(OP.STORE, slot); }
        }
        return;
      case "ExpressionStatement":
        this.expr(s.expression);
        this.emit(OP.POP);
        return;
      case "BlockStatement":
        this.block(s.body);
        return;
      case "IfStatement": {
        this.expr(s.test);
        const lElse = this.newLabel();
        this.emitJump(OP.JMP_IF_FALSE, lElse);
        this.stmt(s.consequent);
        if (s.alternate) {
          const lEnd = this.newLabel();
          this.emitJump(OP.JMP, lEnd);
          this.place(lElse);
          this.stmt(s.alternate);
          this.place(lEnd);
        } else {
          this.place(lElse);
        }
        return;
      }
      case "WhileStatement": {
        const lTest = this.newLabel(), lEnd = this.newLabel();
        this.place(lTest);
        this.expr(s.test);
        this.emitJump(OP.JMP_IF_FALSE, lEnd);
        this.loops.push({ brk: lEnd, cont: lTest });
        this.stmt(s.body);
        this.loops.pop();
        this.emitJump(OP.JMP, lTest);
        this.place(lEnd);
        return;
      }
      case "ForStatement": {
        this.pushScope();
        if (s.init) {
          if (t.isVariableDeclaration(s.init)) this.stmt(s.init);
          else { this.expr(s.init); this.emit(OP.POP); }
        }
        const lTest = this.newLabel(), lCont = this.newLabel(), lEnd = this.newLabel();
        this.place(lTest);
        if (s.test) { this.expr(s.test); this.emitJump(OP.JMP_IF_FALSE, lEnd); }
        this.loops.push({ brk: lEnd, cont: lCont });
        this.stmt(s.body);
        this.loops.pop();
        this.place(lCont);
        if (s.update) { this.expr(s.update); this.emit(OP.POP); }
        this.emitJump(OP.JMP, lTest);
        this.place(lEnd);
        this.popScope();
        return;
      }
      case "ReturnStatement":
        if (s.argument) { this.expr(s.argument); this.emit(OP.RET); }
        else this.emit(OP.RET_UNDEF);
        return;
      case "BreakStatement": {
        if (s.label) throw new CompileError("labeled break");
        const l = this.loops[this.loops.length - 1];
        if (!l) throw new CompileError("break outside loop");
        this.emitJump(OP.JMP, l.brk);
        return;
      }
      case "ContinueStatement": {
        if (s.label) throw new CompileError("labeled continue");
        const l = this.loops[this.loops.length - 1];
        if (!l) throw new CompileError("continue outside loop");
        this.emitJump(OP.JMP, l.cont);
        return;
      }
      case "EmptyStatement":
        return;
      default:
        throw new CompileError("statement: " + s.type);
    }
  }

  // ---- expressions (each leaves exactly one value on the stack) ----
  private expr(e: t.Expression | t.PrivateName) {
    if (t.isPrivateName(e)) throw new CompileError("private name");
    switch (e.type) {
      case "NumericLiteral":
      case "StringLiteral":
        this.emit(OP.PUSH_CONST, this.konst(e.value));
        return;
      case "BooleanLiteral":
        this.emit(e.value ? OP.PUSH_TRUE : OP.PUSH_FALSE);
        return;
      case "NullLiteral":
        this.emit(OP.PUSH_NULL);
        return;
      case "Identifier": {
        if (e.name === "undefined") { this.emit(OP.PUSH_UNDEF); return; }
        if (e.name === "NaN") { this.emit(OP.PUSH_CONST, this.konst(NaN)); return; }
        if (e.name === "Infinity") { this.emit(OP.PUSH_CONST, this.konst(Infinity)); return; }
        const slot = this.resolveLocal(e.name);
        if (slot !== null) this.emit(OP.LOAD, slot);
        else this.emit(OP.LOAD_CAP, this.capIndex(e.name));
        return;
      }
      case "BinaryExpression": {
        if (!BINOPS.has(e.operator)) throw new CompileError("binop " + e.operator);
        this.expr(e.left as t.Expression);
        this.expr(e.right);
        this.emit(OP.BIN, (BIN as Record<string, number>)[e.operator]);
        return;
      }
      case "LogicalExpression": {
        this.expr(e.left);
        const lEnd = this.newLabel();
        this.emit(OP.DUP);
        if (e.operator === "&&") this.emitJump(OP.JMP_IF_FALSE, lEnd);
        else if (e.operator === "||") this.emitJump(OP.JMP_IF_TRUE, lEnd);
        else if (e.operator === "??") { this.emit(OP.UN, UN.__nullish); this.emitJump(OP.JMP_IF_FALSE, lEnd); }
        else throw new CompileError("logical " + e.operator);
        this.emit(OP.POP);
        this.expr(e.right);
        this.place(lEnd);
        return;
      }
      case "UnaryExpression": {
        if (!UNOPS.has(e.operator)) throw new CompileError("unop " + e.operator);
        this.expr(e.argument);
        this.emit(OP.UN, (UN as Record<string, number>)[e.operator]);
        return;
      }
      case "ConditionalExpression": {
        this.expr(e.test);
        const lElse = this.newLabel(), lEnd = this.newLabel();
        this.emitJump(OP.JMP_IF_FALSE, lElse);
        this.expr(e.consequent);
        this.emitJump(OP.JMP, lEnd);
        this.place(lElse);
        this.expr(e.alternate);
        this.place(lEnd);
        return;
      }
      case "AssignmentExpression":
        this.assign(e);
        return;
      case "UpdateExpression":
        this.update(e);
        return;
      case "ArrayExpression": {
        for (const el of e.elements) {
          if (el === null) throw new CompileError("array hole");
          if (t.isSpreadElement(el)) throw new CompileError("array spread");
          this.expr(el as t.Expression);
        }
        this.emit(OP.NEW_ARRAY, e.elements.length);
        return;
      }
      case "ObjectExpression": {
        let count = 0;
        for (const p of e.properties) {
          if (!t.isObjectProperty(p)) throw new CompileError("object method/spread");
          if (p.computed) throw new CompileError("computed key");
          const key = t.isIdentifier(p.key) ? p.key.name : t.isStringLiteral(p.key) ? p.key.value : null;
          if (key === null) throw new CompileError("object key kind");
          this.emit(OP.PUSH_CONST, this.konst(key));
          this.expr(p.value as t.Expression);
          count++;
        }
        this.emit(OP.NEW_OBJECT, count);
        return;
      }
      case "MemberExpression": {
        this.member(e);
        return;
      }
      case "CallExpression": {
        this.call(e);
        return;
      }
      case "ParenthesizedExpression":
        this.expr((e as any).expression);
        return;
      default:
        throw new CompileError("expr: " + e.type);
    }
  }

  private member(e: t.MemberExpression) {
    this.expr(e.object as t.Expression);
    if (e.computed) { this.expr(e.property as t.Expression); this.emit(OP.GET_INDEX); }
    else {
      if (!t.isIdentifier(e.property)) throw new CompileError("member prop kind");
      this.emit(OP.GET_PROP, this.konst(e.property.name));
    }
  }

  private call(e: t.CallExpression) {
    for (const a of e.arguments) if (t.isSpreadElement(a)) throw new CompileError("call spread");
    const callee = e.callee;
    if (t.isMemberExpression(callee) && !callee.computed && t.isIdentifier(callee.property)) {
      // obj.m(args)
      this.expr(callee.object as t.Expression);
      for (const a of e.arguments) this.expr(a as t.Expression);
      this.emit(OP.CALL_METHOD, this.konst(callee.property.name), e.arguments.length);
      return;
    }
    if (t.isExpression(callee)) {
      this.expr(callee);
      for (const a of e.arguments) this.expr(a as t.Expression);
      this.emit(OP.CALL, e.arguments.length);
      return;
    }
    throw new CompileError("call callee kind");
  }

  private update(e: t.UpdateExpression) {
    if (!t.isIdentifier(e.argument)) throw new CompileError("update non-identifier");
    const slot = this.resolveLocal(e.argument.name);
    if (slot === null) throw new CompileError("update on capture");
    const binId = e.operator === "++" ? BIN["+"] : BIN["-"];
    if (e.prefix) {
      this.emit(OP.LOAD, slot, OP.PUSH_CONST, this.konst(1), OP.BIN, binId, OP.DUP, OP.STORE, slot);
    } else {
      this.emit(OP.LOAD, slot, OP.DUP, OP.PUSH_CONST, this.konst(1), OP.BIN, binId, OP.STORE, slot);
    }
  }

  private assign(e: t.AssignmentExpression) {
    const op = e.operator;
    const target = e.left;
    const compound = op !== "=" ? op.slice(0, -1) : null; // "+=" -> "+"
    if (compound !== null && !BINOPS.has(compound)) throw new CompileError("assign op " + op);

    if (t.isIdentifier(target)) {
      const slot = this.resolveLocal(target.name);
      if (slot === null) throw new CompileError("assign to capture");
      if (compound) { this.emit(OP.LOAD, slot); this.expr(e.right); this.emit(OP.BIN, (BIN as any)[compound]); }
      else this.expr(e.right);
      this.emit(OP.DUP, OP.STORE, slot);
      return;
    }
    if (t.isMemberExpression(target)) {
      if (target.computed) {
        // base[key] [op]= rhs
        this.expr(target.object as t.Expression);
        this.expr(target.property as t.Expression);
        if (compound) {
          this.emit(OP.DUP2, OP.GET_INDEX);
          this.expr(e.right);
          this.emit(OP.BIN, (BIN as any)[compound]);
        } else {
          this.expr(e.right);
        }
        this.emit(OP.SET_INDEX);
        return;
      } else {
        if (!t.isIdentifier(target.property)) throw new CompileError("assign member kind");
        const nameK = this.konst(target.property.name);
        this.expr(target.object as t.Expression);
        if (compound) {
          this.emit(OP.DUP, OP.GET_PROP, nameK);
          this.expr(e.right);
          this.emit(OP.BIN, (BIN as any)[compound]);
        } else {
          this.expr(e.right);
        }
        this.emit(OP.SET_PROP, nameK);
        return;
      }
    }
    throw new CompileError("assign target " + target.type);
  }
}
