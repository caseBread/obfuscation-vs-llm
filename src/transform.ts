import { virtualize } from './virtualize'
import { control } from './control'
import generate from '@babel/generator'
import { moduleKey } from './paths'
import { baseline } from './baseline'
import { hasDynamicScope, identifiers, parse } from './ast'
import { Options, Report } from './options'
import { verifyPair } from './verify'

export async function transformModule(code: string, id: string, options: Options = {}) {
  const level = options.level ?? 'B'
  const report: Report = {
    id,
    level,
    emitted: 'original',
    verifiedFunctions: 0,
    calls: 0,
    mismatches: 0,
    fallbacks: [],
    applied: [],
    verification: 'disabled'
  }
  if (options.verify === false) {
    options.onReport?.(report)
    return { code, map: null, report }
  }
  let output = code
  let map: ReturnType<typeof generate>['map'] = null
  try {
    if (level !== 'A') {
      const ast = parse(code, id)
      if (hasDynamicScope(ast)) throw Error('Dynamic evaluation or bundler-dependent import')
      const key = moduleKey(id, options.root)
      const fresh = identifiers(ast, (options.seed ?? '0') + '/' + key)
      const protectedNodes = new WeakSet<import('@babel/types').Node>()
      const compiled = level >= 'D' && virtualize(ast, options, fresh, report, protectedNodes, key)
      const flattened = level >= 'C' && control(ast, options, fresh, report, protectedNodes)
      const changed = baseline(ast, options, fresh, protectedNodes) || flattened || compiled
      if (changed) {
        const result = generate(
          ast,
          {
            shouldPrintComment: (comment) =>
              !/^\s*(?:@obfuscate:(?:vm|data)\s*$|[#@]\s*source(?:Mapping)?URL=)/.test(comment),
            sourceMaps: options.sourcemap === true,
            sourceFileName: id
          },
          code
        )
        output = result.code
        map = result.map
      }
    }
    Object.assign(report, await verifyPair(code, output, id, options))
    if (report.verification !== 'passed') throw Error(report.detail)
    report.emitted = output === code ? 'original' : 'transformed'
  } catch (e) {
    output = code
    map = null
    report.detail = e instanceof Error ? e.message : String(e)
    if (report.verification === 'disabled') report.verification = 'inconclusive'
    report.fallbacks.push({ target: id, reason: report.detail, to: 'original' })
  }
  options.onReport?.(report)
  return { code: output, map, report }
}
