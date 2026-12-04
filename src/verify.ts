import { build } from 'esbuild'
import { createContext, Script, type Context } from 'node:vm'
import { dirname, extname } from 'node:path'
import { isDeepStrictEqual, types } from 'node:util'
import { Options, Report, random } from './options'
import { runtimeId, runtimeSource } from './runtime'

type Verification = Pick<Report, 'verification' | 'detail' | 'verifiedFunctions' | 'mismatches' | 'calls'>
function run(ctx: Context, code: string) {
  return new Script(code).runInContext(ctx, { timeout: 250 })
}
async function load(code: string, id: string) {
  const ext = extname(id).slice(1)
  const result = await build({
    stdin: {
      contents: code,
      resolveDir: dirname(id),
      sourcefile: id,
      loader: ext === 'tsx' || ext === 'jsx' ? ext : ext.endsWith('ts') ? 'ts' : 'js'
    },
    bundle: true,
    write: false,
    platform: 'neutral',
    format: 'cjs',
    target: 'es2022',
    logLevel: 'silent',
    plugins: [
      {
        name: 'verify-runtime',
        setup(b) {
          b.onResolve({ filter: /^vite-plugin-obfuscate-vm\/runtime$/ }, () => ({
            path: runtimeId,
            namespace: 'vm'
          }))
          b.onLoad({ filter: /.*/, namespace: 'vm' }, () => ({ contents: runtimeSource }))
        }
      }
    ]
  })
  const ctx = createContext({}, { microtaskMode: 'afterEvaluate' })
  run(
    ctx,
    '"use strict"; const api = (() => { const module = { exports: {} }; const exports = module.exports;\n' +
      result.outputFiles[0].text +
      '\nreturn module.exports })(); let args, outcome, settled;'
  )
  return ctx
}

// Preserve property order, holes, descriptors, signed zero, cycles and shared references.
function snapshot(root: unknown): unknown {
  const seen = new Map<object, number>()
  function visit(value: unknown): unknown {
    if (typeof value === 'function' || typeof value === 'symbol')
      throw Error('Unsupported public value: ' + typeof value)
    if (value === null || typeof value !== 'object') return value
    if (seen.has(value)) return { ref: seen.get(value) }
    seen.set(value, seen.size)
    if (types.isProxy(value)) throw Error('Unsupported public proxy')
    const error = types.isNativeError(value)
    const errorName = error ? value.name : undefined
    const proto = Object.getPrototypeOf(value)
    const array = Array.isArray(value)
    if (!error && !array && proto && Object.getPrototypeOf(proto) !== null)
      throw Error('Unsupported object prototype')
    const props = Reflect.ownKeys(value)
      .filter((key) => !(error && key === 'stack'))
      .map((key) => {
        const d = Object.getOwnPropertyDescriptor(value, key)!
        if (typeof key !== 'string' || !('value' in d)) throw Error('Unsupported accessor or symbol key')
        return [key, d.enumerable, d.configurable, d.writable, visit(d.value)]
      })
    return { array, errorName, nullProto: proto === null, extensible: Object.isExtensible(value), props }
  }
  return visit(root)
}
function publicState(ctx: Context) {
  return snapshot(
    run(
      ctx,
      'Object.keys(api).sort().map(k => typeof api[k] === "function" ? [k,"function",api[k].name,api[k].length] : [k,"value",api[k]])'
    )
  )
}
// Encode fixtures as realm-local values. JSON alone collapses NaN and signed zero.
function argumentSource(value: unknown): string {
  if (value === undefined) return 'void 0'
  if (typeof value === 'number') return Object.is(value, -0) ? '-0' : String(value)
  if (typeof value === 'bigint') return String(value) + 'n'
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value)
  if (Array.isArray(value)) return '[' + value.map(argumentSource).join(',') + ']'
  if (typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return (
      '({' +
      Object.entries(value)
        .map(([k, v]) => '[' + JSON.stringify(k) + ']:' + argumentSource(v))
        .join(',') +
      '})'
    )
  }
  throw Error('Unsupported fuzz fixture')
}
function invoke(ctx: Context, name: string, tuple: unknown[]) {
  const literal = argumentSource(tuple)
  run(
    ctx,
    'args = ' +
      literal +
      '; settled = false; outcome = undefined; try {' +
      'const result = (0, api[' +
      JSON.stringify(name) +
      '])(...args);' +
      'if (result instanceof Promise) result.then(v => { outcome = ["resolve",v]; settled = true }, e => { outcome = ["reject",e]; settled = true });' +
      'else { outcome = ["return",result]; settled = true } } catch (e) { outcome = ["throw",e]; settled = true }'
  )
  if (!run(ctx, 'settled')) throw Error('Pending async operation: ' + name)
  return {
    result: snapshot(
      run(ctx, '[outcome,args,Object.keys(api).sort().filter(k=>typeof api[k]!=="function").map(k=>api[k])]')
    ),
    returned: run(ctx, 'outcome[0] === "return" || outcome[0] === "resolve"') as boolean
  }
}
export async function verifyPair(
  before: string,
  after: string,
  id: string,
  options: Options = {}
): Promise<Verification> {
  const stats: Verification = { verification: 'passed', verifiedFunctions: 0, calls: 0, mismatches: 0 }
  const mismatch = (detail: string): Verification => ({
    ...stats,
    verification: 'mismatch',
    mismatches: 1,
    detail
  })
  try {
    const runs = options.fuzzRuns ?? 32
    if (!Number.isSafeInteger(runs) || runs < 1) throw Error('fuzzRuns must be a positive integer')
    const [a, b] = await Promise.all([load(before, id), load(after, id)])
    if (!isDeepStrictEqual(publicState(a), publicState(b)))
      return mismatch('Public exports differ at initialization')
    const keys: string[] = run(a, 'Object.keys(api).sort()')
    if (!keys.length) throw Error('No public exports to check')
    const next = random(options.seed ?? '0')
    for (const key of keys) {
      const fn = run(a, 'api[' + JSON.stringify(key) + ']')
      if (typeof fn !== 'function') continue
      const edges = [
        undefined,
        -0,
        NaN,
        1.5,
        null,
        false,
        true,
        '',
        'abc',
        [],
        [1, 2],
        {},
        -1,
        0,
        1,
        2,
        7,
        16
      ]
      const fixtures = options.cases && Object.hasOwn(options.cases, key) ? options.cases[key] : []
      const tuples = [[], ...fixtures]
      for (let i = 0; i < runs; i++) {
        tuples.push(
          Array.from({ length: Math.max(1, fn.length) }, (_, j) =>
            i < edges.length ? edges[(i + j) % edges.length] : (next() % 65) - 16
          )
        )
      }
      let returned = false
      for (const tuple of tuples) {
        const left = invoke(a, key, tuple),
          right = invoke(b, key, tuple)
        stats.calls++
        if (!isDeepStrictEqual(left.result, right.result))
          return mismatch(key + '(' + argumentSource(tuple) + ')')
        returned ||= left.returned
      }
      if (!returned) throw Error('No returning test case for ' + key)
      stats.verifiedFunctions++
    }
  } catch (err) {
    stats.verification = 'inconclusive'
    stats.detail = err instanceof Error ? err.message : String(err)
  }
  return stats
}
