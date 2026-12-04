// Bytecode stack-machine runtime (`__vm0`) and the opcode table.
//
// The interpreter below is authored to be SELF-CONTAINED: its switch uses
// literal opcode numbers (not the `OP` names) and inlines the binary/unary
// dispatch, so `__vm0.toString()` alone is valid, injectable JS with no
// external references. The compiler emits code through the named `OP`/`BIN`/
// `UN` tables; their numeric values MUST stay equal to the literals in the
// switch. `test/vm.test.ts` fails loudly if they drift.

export const OP = {
  PUSH_CONST: 1, // +1 const index
  PUSH_UNDEF: 2,
  PUSH_TRUE: 3,
  PUSH_FALSE: 4,
  PUSH_NULL: 5,
  LOAD: 6, // +1 slot
  STORE: 7, // +1 slot (pops)
  LOAD_CAP: 8, // +1 closure index
  POP: 9,
  DUP: 10,
  BIN: 11, // +1 bin-op id (pops b,a -> a op b)
  UN: 12, // +1 un-op id (pops a)
  JMP: 13, // +1 target
  JMP_IF_FALSE: 14, // +1 target (pops)
  JMP_IF_TRUE: 15, // +1 target (pops)
  NEW_ARRAY: 16, // +1 count (pops count)
  NEW_OBJECT: 17, // +1 count (pops 2*count: key,val alternating)
  GET_INDEX: 18, // pops obj,key -> obj[key]
  SET_INDEX: 19, // pops obj,key,val ; pushes val
  GET_PROP: 20, // +1 name-const ; pops obj
  SET_PROP: 21, // +1 name-const ; pops obj,val ; pushes val
  CALL: 22, // +1 argc ; pops callee,args ; pushes result
  CALL_METHOD: 23, // +1 name-const,+1 argc ; pops obj,args
  RET: 24, // pops -> return
  RET_UNDEF: 25,
  DUP2: 26, // duplicate top two
} as const;

export const BIN = {
  "+": 1, "-": 2, "*": 3, "/": 4, "%": 5, "**": 6,
  "==": 7, "===": 8, "!=": 9, "!==": 10,
  "<": 11, "<=": 12, ">": 13, ">=": 14,
  "&": 15, "|": 16, "^": 17, "<<": 18, ">>": 19, ">>>": 20,
} as const;

export const UN = {
  "-": 1, "+": 2, "!": 3, "~": 4, typeof: 5, void: 6, __nullish: 7,
} as const;

/**
 * Execute a compiled program.
 * @param bc  flat bytecode array
 * @param K   constant pool
 * @param C   captured values (free identifiers), in the order the compiler produced
 * @param args call arguments (become locals 0..argc-1)
 */
export function __vm0(bc: number[], K: unknown[], C: unknown[], args: unknown[]): unknown {
  const S: any[] = [];
  const L: any[] = args.slice();
  let pc = 0;
  const n = bc.length;
  while (pc < n) {
    const op = bc[pc++];
    switch (op) {
      case 1: S.push(K[bc[pc++]]); break;
      case 2: S.push(undefined); break;
      case 3: S.push(true); break;
      case 4: S.push(false); break;
      case 5: S.push(null); break;
      case 6: S.push(L[bc[pc++]]); break;
      case 7: L[bc[pc++]] = S.pop(); break;
      case 8: S.push(C[bc[pc++]]); break;
      case 9: S.pop(); break;
      case 10: S.push(S[S.length - 1]); break;
      case 11: {
        const o = bc[pc++], b = S.pop(), a = S.pop();
        switch (o) {
          case 1: S.push(a + b); break;
          case 2: S.push(a - b); break;
          case 3: S.push(a * b); break;
          case 4: S.push(a / b); break;
          case 5: S.push(a % b); break;
          case 6: S.push(a ** b); break;
          case 7: S.push(a == b); break;
          case 8: S.push(a === b); break;
          case 9: S.push(a != b); break;
          case 10: S.push(a !== b); break;
          case 11: S.push(a < b); break;
          case 12: S.push(a <= b); break;
          case 13: S.push(a > b); break;
          case 14: S.push(a >= b); break;
          case 15: S.push(a & b); break;
          case 16: S.push(a | b); break;
          case 17: S.push(a ^ b); break;
          case 18: S.push(a << b); break;
          case 19: S.push(a >> b); break;
          case 20: S.push(a >>> b); break;
        }
        break;
      }
      case 12: {
        const o = bc[pc++], a = S.pop();
        switch (o) {
          case 1: S.push(-a); break;
          case 2: S.push(+a); break;
          case 3: S.push(!a); break;
          case 4: S.push(~a); break;
          case 5: S.push(typeof a); break;
          case 6: S.push(void a); break;
          case 7: S.push(a == null); break;
        }
        break;
      }
      case 13: pc = bc[pc]; break;
      case 14: { const t = bc[pc++]; if (!S.pop()) pc = t; break; }
      case 15: { const t = bc[pc++]; if (S.pop()) pc = t; break; }
      case 16: { let c = bc[pc++]; const a = new Array(c); for (let i = c - 1; i >= 0; i--) a[i] = S.pop(); S.push(a); break; }
      case 17: { let c = bc[pc++]; const o: any = {}; for (let i = 0; i < c; i++) { const v = S.pop(); const k = S.pop(); o[k] = v; } S.push(o); break; }
      case 18: { const k = S.pop(), o = S.pop(); S.push(o[k]); break; }
      case 19: { const v = S.pop(), k = S.pop(), o = S.pop(); o[k] = v; S.push(v); break; }
      case 20: S.push(S.pop()[K[bc[pc++]] as string]); break;
      case 21: { const nm = K[bc[pc++]] as string, v = S.pop(), o = S.pop(); o[nm] = v; S.push(v); break; }
      case 22: { let argc = bc[pc++]; const a = new Array(argc); for (let i = argc - 1; i >= 0; i--) a[i] = S.pop(); const fn = S.pop(); S.push(fn.apply(null, a)); break; }
      case 23: { const nm = K[bc[pc++]] as string; let argc = bc[pc++]; const a = new Array(argc); for (let i = argc - 1; i >= 0; i--) a[i] = S.pop(); const o = S.pop(); S.push(o[nm].apply(o, a)); break; }
      case 24: return S.pop();
      case 25: return undefined;
      case 26: { const a = S[S.length - 2], b = S[S.length - 1]; S.push(a); S.push(b); break; }
    }
  }
  return undefined;
}

/** The exact JS source injected into obfuscated bundles. Same text the tests run. */
export function emitRuntimeSource(name = "__vm0"): string {
  return __vm0.toString().replace(/^function\s+__vm0/, "function " + name);
}

/** Per-build key (a odd, b) derived from a seed string (FNV-1a). */
export function keyFromSeed(seed: string): [number, number] {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const a = (((h & 0x7fff) * 2) + 1) & 0xffff; // odd
  const b = (h >>> 13) & 0xffff;
  return [a, b];
}

/** Encode a bytecode array with a position-dependent XOR key (reversible). */
export function encodeBytecode(bc: number[], a: number, b: number): number[] {
  const out = new Array(bc.length);
  for (let i = 0; i < bc.length; i++) out[i] = bc[i] ^ (((i * a) + b) & 0xffff);
  return out;
}

/** Source of the inline decoder the obfuscated bundle must run before `__vm0`. */
export function emitDecoderSource(name: string, a: number, b: number): string {
  // Mangled on purpose: the attacker must recover this to decode any program/data.
  return `function ${name}(e){var o=new Array(e.length),i=0;for(;i<e.length;i++){o[i]=e[i]^((i*${a}+${b})&65535);}return o;}`;
}
