import traverse from '@babel/traverse'
import * as t from '@babel/types'
import { flow, Fn, Unsupported } from './flow'
import { Options, Report, random } from './options'

export function functionName(p: Fn) {
  return (
    ('id' in p.node && p.node.id?.name) ||
    (p.parentPath.isVariableDeclarator() &&
      t.isIdentifier(p.parentPath.node.id) &&
      p.parentPath.node.id.name) ||
    'anonymous@' + (p.node.loc?.start.line ?? '?')
  )
}

export function flatten(fn: Fn, fresh: (hint: string) => string, next: () => number) {
  const graph = flow(fn)
  const original = fn.node.body
  const state = t.identifier(fresh('state')),
    slots = t.identifier(fresh('slots'))
  const ids = graph.blocks.map(() => next() & 0x7fffffff)
  const set = (value: t.Expression) => t.expressionStatement(t.assignmentExpression('=', state, value))
  const cases = graph.blocks.map((b, i) => {
    const stmts: t.Statement[] = []
    if (b.kind === 'return') stmts.push(t.returnStatement(b.value))
    else {
      if (b.kind === 'exec') stmts.push(t.expressionStatement(b.expr), set(t.numericLiteral(ids[b.next])))
      else
        stmts.push(
          set(t.conditionalExpression(b.test, t.numericLiteral(ids[b.yes]), t.numericLiteral(ids[b.no])))
        )
      stmts.push(t.breakStatement())
    }
    return t.switchCase(t.numericLiteral(ids[i]), stmts)
  })
  // Permute layout as well as labels.
  for (let i = cases.length - 1; i > 0; i--) {
    const j = next() % (i + 1)
    ;[cases[i], cases[j]] = [cases[j], cases[i]]
  }
  const body = t.blockStatement(
    [
      t.variableDeclaration('let', [t.variableDeclarator(state, t.numericLiteral(ids[graph.entry]))]),
      t.variableDeclaration('const', [t.variableDeclarator(slots, t.arrayExpression([]))]),
      t.whileStatement(t.booleanLiteral(true), t.switchStatement(state, cases))
    ],
    t.isBlockStatement(original) ? original.directives : []
  )
  // Work on a detached tree. A rejected rewrite leaves the original function intact.
  const file = t.file(
    t.program([t.functionDeclaration(t.identifier(fresh('frame')), [], t.cloneNode(body, true))])
  )
  const indices = new Map(graph.locals.map((name, i) => [name, i]))
  traverse(file, {
    Identifier(p) {
      const i = indices.get(p.node.name)
      if (i === undefined) return
      const parent = p.parentPath
      if (p.isReferenced() || (parent.isAssignmentExpression() && p.key === 'left')) {
        if (parent.isObjectProperty() && parent.node.shorthand) parent.node.shorthand = false
        const slot = t.memberExpression(slots, t.numericLiteral(i), true)
        const bareCall =
          (parent.isCallExpression() || parent.isOptionalCallExpression()) && p.key === 'callee'
        const bareTag = parent.isTaggedTemplateExpression() && p.key === 'tag'
        p.replaceWith(bareCall || bareTag ? t.sequenceExpression([t.numericLiteral(0), slot]) : slot)
        p.skip()
      } else if (p.isBindingIdentifier() && !(parent.isObjectProperty() && p.key === 'key')) {
        throw new Unsupported('complex write to local slot')
      }
    }
  })
  fn.node.body = (file.program.body[0] as t.FunctionDeclaration).body
}

export function control(
  ast: t.File,
  options: Options,
  fresh: (hint: string) => string,
  report: Report,
  protectedNodes: WeakSet<t.Node>
) {
  const next = random(options.seed ?? '0')
  let changed = false
  function visit(fn: Fn) {
    if (protectedNodes.has(fn.node)) {
      fn.skip()
      return
    }
    if (options.passes?.cff === false) return
    const target = functionName(fn)
    try {
      flatten(fn, fresh, next)
      changed = true
      report.applied.push({ target, pass: 'C' })
      fn.skip()
    } catch (err) {
      if (!(err instanceof Unsupported)) throw err
      report.fallbacks.push({ target, reason: err.message, to: 'B' })
    }
  }
  traverse(ast, { FunctionDeclaration: visit, FunctionExpression: visit, ArrowFunctionExpression: visit })
  return changed
}
