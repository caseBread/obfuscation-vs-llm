const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { transformModule, verifyPair } = require('../dist')
const id = resolve('examples/kernel.js')
const source = readFileSync(id, 'utf8')

for (const level of ['A', 'B', 'C', 'D', 'E']) {
  test('public API equivalence at level ' + level, async () => {
    const result = await transformModule(source, id, { level })
    assert.equal(result.report.verification, 'passed', result.report.detail)
    assert.equal(result.report.verifiedFunctions, 2)
    assert.equal(result.report.mismatches, 0)
    assert.equal(result.code === source, level === 'A')
    assert.equal(result.map, null)
    if (level === 'E') {
      assert.ok(result.report.applied.some((p) => p.pass === 'E'))
      assert.doesNotMatch(result.code, /\[\s*113,\s*257\s*\]/)
    }
    if (level === 'D')
      assert.ok(
        result.report.applied.some((p) => p.pass === 'D' && p.target === 'score'),
        JSON.stringify(result.report)
      )
    if (level === 'C') {
      assert.match(result.code, /switch/)
      assert.match(result.code, /\$slots/)
      assert.equal(result.report.applied.length, 2)
    }
  })
}
test('verifier detects a wrong result, mutation, or exception', async () => {
  for (const bad of ['return -0', 'if (Array.isArray(x)) x.push(1); return 0', 'throw Error("wrong")']) {
    const r = await verifyPair('export function f(x){return 0}', 'export function f(x){' + bad + '}', id)
    assert.equal(r.verification, 'mismatch')
  }
})
test('inconclusive verification keeps original bytes', async () => {
  const code = 'export function fail(x){throw Error("always")}'
  const result = await transformModule(code, id, { level: 'B' })
  assert.equal(result.report.verification, 'inconclusive')
  assert.equal(result.code, code)
})

test('annotated callbacks, spread, rest and async use C', async () => {
  const code = `
    /* @obfuscate:vm */ function cb(x){return x+1}
    export function use(n){return [n].map(cb)}
    /* @obfuscate:vm */ export function spread(x){return Math.max(...[0,x])}
    /* @obfuscate:vm */ export function rest(...xs){return xs.length}
    /* @obfuscate:vm */ export async function later(n){return n+1}
  `
  const r = await transformModule(code, id, { level: 'D' })
  assert.equal(r.report.verification, 'passed', r.report.detail)
  for (const name of ['cb', 'spread', 'rest', 'later']) {
    assert.ok(r.report.fallbacks.some((f) => f.target === name && f.to === 'C'))
    assert.ok(r.report.applied.some((p) => p.target === name && p.pass === 'C'))
  }
})

test('C preserves a bare call receiver and block scope', async () => {
  const code = `
    const j = 17;
    function receiver(){return this === undefined}
    export function bare(){const f = receiver; return f()}
    export function scopes(){for (let j = 0; j < 3; j++) {} return j}
  `
  const r = await transformModule(code, id, { level: 'C' })
  assert.equal(r.report.verification, 'passed', r.report.detail)
  assert.ok(r.report.applied.some((p) => p.target === 'bare' && p.pass === 'C'))
  assert.ok(r.report.fallbacks.some((p) => p.target === 'scopes'))
})
test('mismatch rejects the candidate and CI reports an unsuccessful check', async () => {
  const code = 'export function f(x){return f.toString() + x}'
  const r = await transformModule(code, id, { level: 'C' })
  assert.equal(r.report.verification, 'mismatch')
  assert.equal(r.report.mismatches, 1)
  assert.equal(r.code, code)
})
test('same seed is reproducible, C labels vary by seed; E without a large table equals D', async () => {
  const input =
    '/* @obfuscate:data */ export const tiny = [[1,2]]; export function f(n){let $state = n;return $state+1}'
  const run = (level, seed) => transformModule(input, id, { level, seed, sourcemap: true })
  const [a, b, c, d] = await Promise.all([run('D', '1'), run('E', '1'), run('E', '2'), run('E', '1')])
  for (const r of [a, b, c, d]) assert.equal(r.report.verification, 'passed')
  assert.equal(a.code, b.code)
  assert.equal(b.code, d.code)
  assert.notEqual(b.code, c.code)
  assert.ok(b.map.mappings.length)
})
test('heuristic and named data target are independently selectable', async () => {
  const input = source.replaceAll(/\/\* @obfuscate:(vm|data) \*\//g, '')
  const result = await transformModule(input, id, {
    level: 'E',
    vm: { annotationOnly: false },
    dataTargets: { 'examples/kernel.js': ['CATALOG'] }
  })
  assert.equal(result.report.verification, 'passed')
  assert.deepEqual(
    result.report.applied.filter((p) => p.pass === 'D' || p.pass === 'E').map((p) => p.target),
    ['score', 'CATALOG']
  )
  const off = await transformModule(input, id, {
    level: 'E',
    passes: { cff: false, vm: false, data: false, strings: false, numbers: false, rename: false }
  })
  assert.equal(off.code, input)
})
test('verifier distinguishes async rejection, signed zero and error properties', async () => {
  for (const [a, b] of [
    ['function f(){return 1}', 'async function f(){return 1}'],
    ['function f(x){return Object.is(x,-0)}', 'function f(x){return false}'],
    [
      'function f(x){if(x)throw Object.assign(Error(),{code:1})}',
      'function f(x){if(x)throw Object.assign(Error(),{code:2})}'
    ]
  ]) {
    assert.equal((await verifyPair('export ' + a, 'export ' + b, id)).verification, 'mismatch')
  }
})
test('an original identifier matching a generated state name remains distinct', async () => {
  const template = 'export function f(ARG){ let v = ARG; return v+1 }'
  const opts = { level: 'C', passes: { rename: false } }
  const first = await transformModule(template.replaceAll('ARG', 'x'), id, opts)
  const state = first.code.match(/let (\$state\w+) =/)[1]
  const colliding = await transformModule(template.replaceAll('ARG', state), id, opts)
  assert.equal(colliding.report.verification, 'passed')
  assert.ok(colliding.report.applied.some((p) => p.pass === 'C'))
  assert.notEqual(colliding.code.match(/let (\$state\w+) =/)[1], state)
})
test('E builds nested object tables and declines nonliteral entries', async () => {
  const code = `
    /* @obfuscate:data */ export const data = [{p:[-0,-2],"x":true},{p:[3,4],"x":false}];
    /* @obfuscate:data */ export const dynamic = [Math.max(1,2)];
  `
  const result = await transformModule(code, id, { level: 'E', dataMinLeaves: 1 })
  assert.equal(result.report.verification, 'passed')
  assert.deepEqual(result.report.applied, [{ target: 'data', pass: 'E' }])
  assert.ok(result.report.fallbacks.some((p) => p.target === 'dynamic'))
})
test('CLI returns distinct CI codes for success, rejection and usage errors', (t) => {
  const fs = require('node:fs')
  const path = require('node:path')
  const temp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'verify-cli-'))
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }))
  const bad = path.join(temp, 'bad.js')
  fs.writeFileSync(bad, 'export function f(x){return f.toString()+x}')
  const cli = (...args) =>
    require('node:child_process').spawnSync(process.execPath, [resolve('dist/cli.js'), ...args], {
      encoding: 'utf8'
    })
  assert.equal(cli('--verify', id).status, 0)
  const rejected = cli('--verify', bad)
  assert.equal(rejected.status, 1)
  assert.equal(JSON.parse(rejected.stdout.trim().split('\n').at(-1)).mismatches, 1)
  assert.equal(cli('--level', 'Z', id).status, 2)
})

test('verification uses strict ESM call semantics', async () => {
  const r = await verifyPair('export function f(){return this}', 'export function f(){return undefined}', id)
  assert.equal(r.verification, 'passed', r.detail)
})
