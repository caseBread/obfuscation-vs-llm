import type { NodePath } from '@babel/traverse'
import * as t from '@babel/types'

export type Fn = NodePath<t.FunctionDeclaration | t.FunctionExpression | t.ArrowFunctionExpression>
export type Block =
  | { kind: 'exec'; expr: t.Expression; next: number }
  | { kind: 'branch'; test: t.Expression; yes: number; no: number }
  | { kind: 'return'; value: t.Expression | null }
export interface Flow {
  blocks: Block[]
  entry: number
  locals: string[]
}
export class Unsupported extends Error {}

export function flow(fn: Fn): Flow {
  const body = fn.node.body
  const locals = new Map<string, t.VariableDeclarator>()
  // Require one binding per spelling. Lexical slots are assigned on every entry.
  fn.traverse({
    Function() {
      throw new Unsupported('nested function or capture')
    },
    Class() {
      throw new Unsupported('class scope')
    },
    VariableDeclarator(p) {
      const id = p.node.id
      const decl = p.parentPath
      const owner = decl.parentPath
      if (
        !t.isIdentifier(id) ||
        !owner ||
        locals.has(id.name) ||
        fn.node.params.some((param) => Object.hasOwn(t.getBindingIdentifiers(param), id.name))
      )
        throw new Unsupported('overlapping or destructured binding')
      if (owner.node !== body && !(owner.isForStatement() && decl.key === 'init'))
        throw new Unsupported('nested local lifetime')
      if (!decl.isVariableDeclaration() || decl.node.kind === 'var') throw new Unsupported('hoisted local')
      const binding = p.scope.getBinding(id.name)
      if (!binding || (decl.node.kind === 'const' && !binding.constant)) throw new Unsupported('const write')
      for (const use of [...binding.referencePaths, ...binding.constantViolations]) {
        if (use.node.start == null || p.node.end == null || use.node.start < p.node.end)
          throw new Unsupported('possible temporal dead zone')
      }
      locals.set(id.name, p.node)
    }
  })
  // Reject other bindings and free uses sharing a slot spelling (e.g. a reference outside a for scope).
  fn.traverse({
    Identifier(p) {
      if (!locals.has(p.node.name)) return
      const binding = p.scope.getBinding(p.node.name)
      if (p.isReferenced() || p.parentPath.isAssignmentExpression() || p.parentPath.isUpdateExpression()) {
        if (binding?.path.node !== locals.get(p.node.name)) throw new Unsupported('ambiguous slot reference')
      }
    }
  })
  const blocks: Block[] = []
  function add(block: Block) {
    return blocks.push(block) - 1
  }
  function exec(expr: t.Expression, next: number) {
    return add({ kind: 'exec', expr, next })
  }
  function declarations(s: t.VariableDeclaration, next: number) {
    for (const d of [...s.declarations].reverse()) {
      const value = d.init ?? t.unaryExpression('void', t.numericLiteral(0))
      // Assignment to a property loses JS's inferred function/class name.
      next = exec(t.assignmentExpression('=', d.id as t.Identifier, value), next)
    }
    return next
  }
  type Loop = { stop: number; again: number }
  function lower(s: t.Statement, next: number, loop?: Loop): number {
    if (t.isBlockStatement(s)) return s.body.reduceRight((n, statement) => lower(statement, n, loop), next)
    if (t.isEmptyStatement(s)) return next
    if (t.isReturnStatement(s)) return add({ kind: 'return', value: s.argument ?? null })
    if (t.isExpressionStatement(s)) return exec(s.expression, next)
    if (t.isVariableDeclaration(s)) return declarations(s, next)
    if (t.isIfStatement(s))
      return add({
        kind: 'branch',
        test: s.test,
        yes: lower(s.consequent, next, loop),
        no: s.alternate ? lower(s.alternate, next, loop) : next
      })
    if (t.isWhileStatement(s) || t.isDoWhileStatement(s) || t.isForStatement(s)) {
      const branch = add({ kind: 'return', value: null })
      const again = t.isForStatement(s) && s.update ? exec(s.update, branch) : branch
      const start = lower(s.body, again, { stop: next, again })
      blocks[branch] = { kind: 'branch', test: s.test ?? t.booleanLiteral(true), yes: start, no: next }
      if (t.isDoWhileStatement(s)) return start
      if (t.isForStatement(s) && s.init)
        return t.isVariableDeclaration(s.init) ? declarations(s.init, branch) : exec(s.init, branch)
      return branch
    }
    if (t.isBreakStatement(s) && !s.label && loop) return loop.stop
    if (t.isContinueStatement(s) && !s.label && loop) return loop.again
    throw new Unsupported('unsupported statement ' + s.type)
  }
  const entry = t.isBlockStatement(body)
    ? lower(body, add({ kind: 'return', value: null }))
    : add({ kind: 'return', value: body })
  return { entry, blocks, locals: [...locals.keys()] }
}
