import { transformSync } from '@babel/core'
import traverse from '@babel/traverse'
import * as t from '@babel/types'
import { random } from './options'

export function parse(code: string, id: string) {
  const result = transformSync(code, {
    filename: id,
    ast: true,
    code: false,
    configFile: false,
    babelrc: false,
    sourceType: 'module',
    parserOpts: { plugins: ['jsx'] },
    plugins: /\.[cm]?tsx?$/.test(id)
      ? [
          [
            require.resolve('@babel/plugin-transform-typescript'),
            { isTSX: id.endsWith('.tsx'), onlyRemoveTypeImports: true }
          ]
        ]
      : []
  })
  if (!result?.ast) throw Error('Missing syntax tree')
  return result.ast
}

export function identifiers(ast: t.File, seed: string) {
  const used = new Set<string>()
  traverse(ast, {
    Identifier(p) {
      used.add(p.node.name)
    }
  })
  const next = random(seed)
  return (hint: string) => {
    let name: string
    do {
      name = '$' + hint + next().toString(36)
    } while (used.has(name))
    used.add(name)
    return name
  }
}

export function hasDynamicScope(ast: t.File) {
  let unsafe = false
  traverse(ast, {
    Identifier(p) {
      if (p.isReferencedIdentifier() && ['eval', 'require'].includes(p.node.name)) unsafe = true
    },
    Import() {
      unsafe = true
    },
    MetaProperty(p) {
      if (p.node.meta.name === 'import') unsafe = true
    }
  })
  return unsafe
}
