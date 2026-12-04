import * as t from '@babel/types'
import { Flow, Unsupported } from './flow'
import { Op } from './runtime'

const binary = new Map<string, Op>([
  ['+', Op.Add],
  ['-', Op.Sub],
  ['*', Op.Mul],
  ['/', Op.Div],
  ['%', Op.Mod],
  ['**', Op.Pow],
  ['<', Op.Lt],
  ['<=', Op.Le],
  ['>', Op.Gt],
  ['>=', Op.Ge],
  ['==', Op.Eq],
  ['!=', Op.Ne],
  ['===', Op.StrictEq],
  ['!==', Op.StrictNe],
  ['&', Op.And],
  ['|', Op.Or],
  ['^', Op.Xor],
  ['<<', Op.Shl],
  ['>>', Op.Shr],
  ['>>>', Op.Ushr]
])
const unary = new Map<string, Op>([
  ['!', Op.Not],
  ['~', Op.Invert],
  ['-', Op.Neg],
  ['+', Op.Pos],
  ['void', Op.Void],
  ['typeof', Op.Typeof]
])
type Literal = number | string | boolean | null
export class Compiler {
  readonly code: number[] = []
  readonly pool: Literal[] = []
  readonly captures: string[] = []
  private readonly constants = new Map<Literal, number>()
  private readonly slots: Map<string, number>
  constructor(
    private args: string[],
    locals: string[],
    private canCapture: (name: string) => boolean,
    private canCall: (name: string) => boolean = () => false
  ) {
    this.slots = new Map([...args, ...locals].map((s, i) => [s, i]))
  }
  constant(value: Literal) {
    if (!this.constants.has(value)) {
      this.constants.set(value, this.pool.length)
      this.pool.push(value)
    }
    return this.constants.get(value)!
  }
  literalLeaves = 0
  // Compile a pure literal initializer in evaluation order. Containers are built
  // directly on the VM stack; no nested table is stored in the constant pool.
  private buildLiteral(node: t.Node): number {
    if (t.isArrayExpression(node)) {
      this.code.push(Op.NewArray)
      let leaves = 0
      for (const item of node.elements) {
        if (!item || t.isSpreadElement(item)) throw new Unsupported('array hole or spread')
        leaves += this.buildLiteral(item)
        this.code.push(Op.Append)
      }
      return leaves
    }
    if (t.isObjectExpression(node)) {
      this.code.push(Op.NewObject)
      let leaves = 0
      for (const prop of node.properties) {
        if (!t.isObjectProperty(prop) || prop.computed || prop.shorthand)
          throw new Unsupported('dynamic object property')
        const key = t.isIdentifier(prop.key)
          ? prop.key.name
          : t.isStringLiteral(prop.key) || t.isNumericLiteral(prop.key)
            ? String(prop.key.value)
            : undefined
        if (key === undefined || key === '__proto__') throw new Unsupported('special object key')
        leaves += this.buildLiteral(prop.value)
        this.code.push(Op.Define, this.constant(key))
      }
      return leaves
    }
    if (
      t.isNumericLiteral(node) ||
      t.isBooleanLiteral(node) ||
      t.isStringLiteral(node) ||
      t.isNullLiteral(node) ||
      (t.isUnaryExpression(node) && node.operator === '-' && t.isNumericLiteral(node.argument))
    ) {
      this.expression(node)
      return 1
    }
    if (t.isCallExpression(node) && t.isIdentifier(node.callee) && this.canCall(node.callee.name)) {
      this.expression(node.callee)
      let leaves = 0
      for (const arg of node.arguments) leaves += this.buildLiteral(arg)
      this.code.push(Op.Call, node.arguments.length)
      return leaves
    }
    throw new Unsupported('non-literal data element ' + node.type)
  }

  expression(e: t.Node): void {
    if (t.isNumericLiteral(e) || t.isStringLiteral(e) || t.isBooleanLiteral(e) || t.isNullLiteral(e)) {
      this.code.push(Op.Constant, this.constant(t.isNullLiteral(e) ? null : e.value))
    } else if (t.isArrayExpression(e) || t.isObjectExpression(e)) {
      this.literalLeaves += this.buildLiteral(e)
    } else if (t.isIdentifier(e)) {
      const index = this.slots.get(e.name)
      if (index !== undefined) this.code.push(Op.Load, index)
      else {
        if (!this.canCapture(e.name)) throw new Unsupported('unsupported capture ' + e.name)
        if (!this.captures.includes(e.name)) this.captures.push(e.name)
        this.code.push(Op.Capture, this.captures.indexOf(e.name))
      }
    } else if (t.isCallExpression(e)) {
      const callee = e.callee
      const mathMethod =
        t.isMemberExpression(callee) &&
        !callee.computed &&
        t.isIdentifier(callee.object, { name: 'Math' }) &&
        t.isIdentifier(callee.property) &&
        ['min', 'round'].includes(callee.property.name) &&
        this.canCall('Math')
      if (mathMethod && t.isMemberExpression(callee) && t.isIdentifier(callee.property)) {
        this.expression(callee.object)
        this.code.push(Op.Method, this.constant(callee.property.name))
      } else if (t.isIdentifier(callee) && this.canCall(callee.name)) this.expression(callee)
      else throw new Unsupported('unsupported call target')
      for (const arg of e.arguments) this.expression(arg)
      this.code.push(mathMethod ? Op.CallMethod : Op.Call, e.arguments.length)
    } else if (t.isMemberExpression(e) && !t.isSuper(e.object) && !t.isPrivateName(e.property)) {
      this.expression(e.object)
      if (e.computed) this.expression(e.property)
      else this.code.push(Op.Constant, this.constant((e.property as t.Identifier).name))
      this.code.push(Op.Get)
    } else if (t.isBinaryExpression(e) && binary.has(e.operator)) {
      this.expression(e.left)
      this.expression(e.right)
      this.code.push(binary.get(e.operator)!)
    } else if (t.isUnaryExpression(e) && unary.has(e.operator)) {
      this.expression(e.argument)
      this.code.push(unary.get(e.operator)!)
    } else if (t.isAssignmentExpression(e) && t.isIdentifier(e.left) && this.slots.has(e.left.name)) {
      const index = this.slots.get(e.left.name)!
      const op = binary.get(e.operator.slice(0, -1))
      if (e.operator !== '=' && op === undefined)
        throw new Unsupported('unsupported assignment ' + e.operator)
      if (op !== undefined) this.code.push(Op.Load, index)
      this.expression(e.right)
      if (op !== undefined) this.code.push(op)
      this.code.push(Op.Store, index)
    } else if (
      t.isUpdateExpression(e) &&
      e.prefix &&
      t.isIdentifier(e.argument) &&
      this.slots.has(e.argument.name)
    ) {
      const index = this.slots.get(e.argument.name)!
      this.code.push(Op.Load, index, e.operator === '++' ? Op.Increment : Op.Decrement, Op.Store, index)
    } else if (t.isConditionalExpression(e)) {
      this.expression(e.test)
      this.code.push(Op.Unless, 0)
      const onFalse = this.code.length - 1
      this.expression(e.consequent)
      this.code.push(Op.Jump, 0)
      const end = this.code.length - 1
      this.code[onFalse] = this.code.length
      this.expression(e.alternate)
      this.code[end] = this.code.length
    } else throw new Unsupported('unsupported VM expression ' + e.type)
  }
  compile(graph: Flow) {
    const addresses: number[] = []
    const fixups: [number, number][] = []
    const jump = (op: Op, block: number) => {
      this.code.push(op, 0)
      fixups.push([this.code.length - 1, block])
    }
    jump(Op.Jump, graph.entry)
    for (const block of graph.blocks) {
      addresses.push(this.code.length)
      if (block.kind === 'return') {
        if (block.value) this.expression(block.value)
        else this.code.push(Op.Undefined)
        this.code.push(Op.Return)
      } else if (block.kind === 'branch') {
        this.expression(block.test)
        jump(Op.Unless, block.no)
        jump(Op.Jump, block.yes)
      } else {
        // The old value of a standalone postfix update is discarded.
        const e = block.expr
        this.expression(t.isUpdateExpression(e) ? t.updateExpression(e.operator, e.argument, true) : e)
        this.code.push(Op.Pop)
        jump(Op.Jump, block.next)
      }
    }
    for (const [operand, block] of fixups) this.code[operand] = addresses[block]
  }
  call(runtime: t.Identifier) {
    return t.callExpression(runtime, [
      t.arrayExpression(this.code.map((n) => t.numericLiteral(n))),
      t.arrayExpression(this.pool.map((v) => t.valueToNode(v))),
      t.arrayExpression(this.captures.map((s) => t.arrowFunctionExpression([], t.identifier(s)))),
      t.arrayExpression(this.args.map((s) => t.identifier(s)))
    ])
  }
}
