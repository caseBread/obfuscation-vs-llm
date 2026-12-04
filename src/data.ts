import traverse from '@babel/traverse'
import * as t from '@babel/types'
import type { NodePath } from '@babel/traverse'
import { Compiler } from './compiler'
import { flow, Unsupported } from './flow'
import { Options, Report } from './options'

export function dataTables(
  ast: t.File,
  options: Options,
  key: string,
  report: Report,
  runtime: t.Identifier,
  protectedNodes: WeakSet<t.Node>,
  marked: (p: NodePath, tag: string) => boolean
) {
  const selected = new Set(options.dataTargets?.[key])
  const aliases = new Set<string>()
  for (const item of ast.program.body) {
    if (!t.isExportNamedDeclaration(item) || item.source) continue
    for (const spec of item.specifiers) {
      if (!t.isExportSpecifier(spec)) continue
      const name = t.isIdentifier(spec.exported) ? spec.exported.name : spec.exported.value
      if (selected.has(name)) aliases.add(spec.local.name)
    }
  }
  let count = 0
  traverse(ast, {
    VariableDeclarator(p) {
      if (p.getFunctionParent() || !p.scope.path.isProgram() || !t.isIdentifier(p.node.id)) return
      const target = p.node.id.name
      if (!selected.has(target) && !aliases.has(target) && !marked(p, 'data')) return
      if (!t.isArrayExpression(p.node.init) && !t.isObjectExpression(p.node.init)) return
      const localHelper = (name: string) => {
        const binding = p.scope.getBinding(name)
        return !!binding?.constant && binding.scope.path.isProgram() && binding.path.isFunctionDeclaration()
      }
      const c = new Compiler([], [], localHelper, localHelper)
      try {
        const builder = t.arrowFunctionExpression([], p.node.init)
        const tree = t.file(t.program([t.expressionStatement(builder)]))
        traverse(tree, {
          ArrowFunctionExpression(fn) {
            c.compile(flow(fn))
            fn.skip()
          }
        })
        if (c.literalLeaves < (options.dataMinLeaves ?? 16)) return
      } catch (err) {
        if (!(err instanceof Unsupported)) throw err
        report.fallbacks.push({ target, reason: err.message, to: 'D' })
        return
      }
      const call = c.call(runtime)
      protectedNodes.add(call)
      p.node.init = call
      count++
      report.applied.push({ target, pass: 'E' })
    }
  })
  return count
}
