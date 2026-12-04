import traverse from '@babel/traverse'
import * as t from '@babel/types'
import { Options, random } from './options'

export function baseline(
  ast: t.File,
  options: Options,
  fresh: (hint: string) => string,
  protectedNodes: WeakSet<t.Node>
) {
  const passes = options.passes ?? {}
  const next = random(options.seed ?? '0')
  const strings = new Map<string, number>()
  const getter = t.identifier(fresh('s'))
  let changed = false
  traverse(ast, {
    enter(p) {
      if (protectedNodes.has(p.node)) p.skip()
    },
    Function(p) {
      if (protectedNodes.has(p.node)) {
        p.skip()
        return
      }
      if (passes.rename === false) return
      for (const [name, binding] of Object.entries(p.scope.bindings)) {
        if (binding.kind !== 'param' && !binding.path.isVariableDeclarator()) continue
        // Preserve inferred .name on anonymous functions, classes and default initializers.
        if (!t.isIdentifier(binding.identifier) || name === 'arguments') continue
        if (binding.kind === 'param' && !p.node.params.some((param) => t.isIdentifier(param, { name })))
          continue
        if (
          binding.path.isVariableDeclarator() &&
          (!t.isIdentifier(binding.path.node.id) ||
            !t.isLiteral(binding.path.node.init) ||
            t.isRegExpLiteral(binding.path.node.init))
        )
          continue
        // V8 includes source identifiers in errors such as "piece.cells is not iterable".
        // Preserve names used to dereference, invoke or iterate user-supplied values.
        if (
          binding.referencePaths.some((ref) =>
            ref.findParent(
              (parent) =>
                parent.isMemberExpression() ||
                parent.isCallExpression() ||
                parent.isForOfStatement() ||
                parent.isSpreadElement() ||
                parent.isNewExpression() ||
                parent.isTaggedTemplateExpression()
            )
          )
        )
          continue
        if (binding.constantViolations.length) continue
        p.scope.rename(name, fresh('v'))
        changed = true
      }
    },
    StringLiteral(p) {
      // Only ordinary expression positions, never property names, directives or module specifiers.
      if (
        passes.strings === false ||
        !p.getFunctionParent() ||
        !p.isReferenced() ||
        p.parentPath.isTSLiteralType() ||
        p.parentPath.isJSXAttribute() ||
        p.parentPath.isImportAttribute() ||
        p.parentPath.isClassProperty() ||
        (p.parentPath.isObjectProperty() && p.key === 'key')
      )
        return
      if (!strings.has(p.node.value)) strings.set(p.node.value, strings.size)
      p.replaceWith(
        t.memberExpression(t.callExpression(getter, []), t.numericLiteral(strings.get(p.node.value)!), true)
      )
      changed = true
      p.skip()
    },
    NumericLiteral(p) {
      if (
        passes.numbers === false ||
        !p.getFunctionParent() ||
        !p.isReferenced() ||
        p.parentPath.isClassProperty() ||
        (p.parentPath.isObjectProperty() && p.key === 'key')
      )
        return
      const value = p.node.value
      if ((value | 0) !== value) return
      const mask = (next() & 0xffff) + 1
      p.replaceWith(t.binaryExpression('^', t.numericLiteral(value ^ mask), t.numericLiteral(mask)))
      changed = true
      p.skip()
    }
  })
  if (strings.size) {
    const cache = t.identifier(fresh('pool'))
    ast.program.body.unshift(
      t.variableDeclaration('var', [t.variableDeclarator(cache)]),
      t.functionDeclaration(
        getter,
        [],
        t.blockStatement([
          t.returnStatement(
            t.logicalExpression(
              '||',
              cache,
              t.assignmentExpression(
                '=',
                cache,
                t.arrayExpression([...strings.keys()].map((s) => t.stringLiteral(s)))
              )
            )
          )
        ])
      )
    )
  }
  return changed
}
