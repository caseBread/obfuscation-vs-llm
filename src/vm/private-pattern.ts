// Specialize the bytecode and its matching interpreter together. Instruction
// widths are unchanged, so absolute branch targets keep their original offsets.
import { createHash } from "node:crypto";
import { parse } from "@babel/parser";
import _traverse from "@babel/traverse";
import * as t from "@babel/types";
import { emitRuntimeSource, OP } from "./runtime.js";

const traverse: typeof _traverse = (_traverse as any).default ?? _traverse;
const oneOperand = new Set<number>([
  OP.PUSH_CONST, OP.LOAD, OP.STORE, OP.LOAD_CAP, OP.BIN, OP.UN,
  OP.JMP, OP.JMP_IF_FALSE, OP.JMP_IF_TRUE, OP.NEW_ARRAY, OP.NEW_OBJECT,
  OP.GET_PROP, OP.SET_PROP, OP.CALL,
]);

export function specializeVM(bc: number[], name: t.Identifier, identity: string) {
  const digest = createHash("sha256").update(identity).digest();
  const ordered = Object.values(OP).sort((a, b) => digest[a] - digest[b] || a - b);
  const codes = new Map<number, number>(ordered.map((op, index) => [op, 31 + index]));
  const operandKey = 1 + digest[0];
  const words = bc.slice();
  for (let i = 0; i < words.length;) {
    const op = bc[i];
    const encoded = codes.get(op);
    if (encoded === undefined) throw new Error("unknown VM instruction: " + op);
    words[i++] = encoded;
    const width = op === OP.CALL_METHOD ? 2 : Number(oneOperand.has(op));
    for (let j = 0; j < width; j++) words[i++] ^= operandKey;
  }

  const ast = parse(emitRuntimeSource());
  const fn = ast.program.body[0];
  if (!t.isFunctionDeclaration(fn) || !t.isIdentifier(fn.params[0])) throw new Error("invalid VM runtime");
  fn.id = name;
  const bytecode = fn.params[0].name;
  traverse(ast, {
    SwitchStatement(path) {
      // Rewrite the outer instruction dispatch only. The nested binary and
      // unary switches already receive their decoded operand.
      const handlers = path.node.cases;
      if (handlers.length !== codes.size) throw new Error("invalid VM dispatch");
      for (const handler of handlers) {
        const label = handler.test;
        if (!t.isNumericLiteral(label) || !codes.has(label.value)) throw new Error("invalid VM handler");
        handler.test = t.numericLiteral(codes.get(label.value)!);
      }
      handlers.sort((a, b) => (a.test as t.NumericLiteral).value - (b.test as t.NumericLiteral).value);
      path.traverse({
        MemberExpression(read) {
          if (read.node.computed && t.isIdentifier(read.node.object, { name: bytecode })) {
            read.replaceWith(t.binaryExpression("^", read.node, t.numericLiteral(operandKey)));
            read.skip();
          }
        },
      });
      path.skip();
    },
  });
  return { words, runtime: fn };
}
