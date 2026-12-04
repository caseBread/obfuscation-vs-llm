import type { NodePath } from '@babel/traverse'
import traverse from '@babel/traverse'
import * as t from '@babel/types'
import { dataTables } from './data'
import { Compiler } from './compiler'
import { functionName } from './control'
import { flow, Fn, Unsupported } from './flow'
import { Report, Options } from './options'
import { runtimeId } from './runtime'

export function marked(path: NodePath, tag: string) {
  let current: NodePath | null = path
  while (current) {
    if (current.node.leadingComments?.some((c) => c.value.trim() === '@obfuscate:' + tag)) return true
    const parent: NodePath | null = current.parentPath
    if (
      !parent ||
      !(parent.isExportDeclaration() || parent.isVariableDeclaration() || parent.isVariableDeclarator())
    )
      break
    current = parent
  }
  return false
}
function density(fn: Fn) {
  let decisions = 0,
    statements = 0
  fn.traverse({
    Function(p) {
      p.skip()
    },
    Statement(p) {
      if (!p.isBlockStatement()) statements++
      if (p.isLoop() || p.isIfStatement() || p.isSwitchStatement()) decisions++
    }
  })
  return Math.min(1, (3 * decisions) / Math.max(1, statements))
}
function usedAsValue(fn: Fn) {
  if (fn.parentPath.isCallExpression() || fn.parentPath.isNewExpression()) return true
  const name =
    fn.parentPath.isVariableDeclarator() && t.isIdentifier(fn.parentPath.node.id)
      ? fn.parentPath.node.id.name
      : functionName(fn)
  const binding = fn.parentPath.scope.getBinding(name)
  return (
    binding?.referencePaths.some(
      (ref) =>
        !ref.isExportDeclaration() &&
        !ref.parentPath?.isExportSpecifier() &&
        !(ref.parentPath?.isCallExpression() && ref.key === 'callee')
    ) ?? false
  )
}

export function virtualize(
  ast: t.File,
  options: Options,
  fresh: (hint: string) => string,
  report: Report,
  protectedNodes: WeakSet<t.Node>,
  key: string
) {
  const runtime = t.identifier(fresh('vm'))
  let used = false
  function visit(fn: Fn) {
    if (options.passes?.vm === false) return
    const annotated = marked(fn, 'vm')
    if (!annotated) {
      if (options.vm?.annotationOnly !== false || fn.getFunctionParent()) return
      const score = density(fn)
      if (score === 0 || score < (options.vm.heuristicThreshold ?? 0.6)) return
    }
    const target = functionName(fn)
    try {
      if (fn.node.async || fn.node.generator) throw new Unsupported('async/generator')
      if (usedAsValue(fn)) throw new Unsupported('callback or escaped function')
      if (!fn.node.params.every((p) => t.isIdentifier(p)))
        throw new Unsupported('rest/default/destructured parameter')
      fn.traverse({
        SpreadElement() {
          throw new Unsupported('spread argument')
        },
        ThisExpression() {
          throw new Unsupported('this dependence')
        }
      })
      const graph = flow(fn)
      const compiler = new Compiler(
        fn.node.params.map((p) => (p as t.Identifier).name),
        graph.locals,
        (name) => {
          const binding = fn.scope.getBinding(name)
          if (name === 'Math' && !binding) return true
          return name !== 'arguments' && !!binding?.scope.path.isProgram() && binding.constant
        },
        (name) => {
          const binding = fn.scope.getBinding(name)
          if (name === 'Math') return !binding
          return (
            annotated &&
            !!binding?.constant &&
            binding.scope.path.isProgram() &&
            binding.path.isFunctionDeclaration()
          )
        }
      )
      compiler.compile(graph)
      const old = fn.node.body
      fn.node.body = t.blockStatement(
        [t.returnStatement(compiler.call(runtime))],
        t.isBlockStatement(old) ? old.directives : []
      )
      protectedNodes.add(fn.node)
      used = true
      report.applied.push({ target, pass: 'D' })
      fn.skip()
    } catch (err) {
      if (!(err instanceof Unsupported)) throw err
      report.fallbacks.push({ target, reason: err.message, to: options.passes?.cff === false ? 'B' : 'C' })
    }
  }
  traverse(ast, { FunctionDeclaration: visit, FunctionExpression: visit, ArrowFunctionExpression: visit })
  if (report.level === 'E' && options.passes?.data !== false) {
    used = dataTables(ast, options, key, report, runtime, protectedNodes, marked) > 0 || used
  }
  if (used) {
    ast.program.body.unshift(
      t.importDeclaration([t.importSpecifier(runtime, t.identifier('__vm0'))], t.stringLiteral(runtimeId))
    )
  }
  return used
}
