const { test } = require('node:test')
const assert = require('node:assert/strict')
const { mkdtemp, writeFile, readFile, rm } = require('node:fs/promises')
const { tmpdir } = require('node:os')
const path = require('node:path')
const { rollup } = require('rollup')
const plugin = require('../dist')
const original = path.resolve('examples/kernel.js')
const pairPattern = /\[\s*113\s*,\s*257\s*\]/

test('Vite and Rollup final bundles execute at every level', async () => {
  const { build } = await import('vite')
  const source = await readFile(original, 'utf8')
  assert.match(source, pairPattern)
  for (const builder of ['rollup', 'vite']) {
    for (const level of 'ABCDE') {
      const reports = []
      const options = { level, include: ['examples/**'], onReport: (r) => reports.push(r) }
      let chunks
      if (builder === 'rollup') {
        const b = await rollup({ input: original, plugins: [plugin.obfuscate.rollup(options)] })
        try {
          chunks = (await b.generate({ format: 'es' })).output
        } finally {
          await b.close()
        }
      } else {
        const b = await build({
          configFile: false,
          logLevel: 'silent',
          plugins: [plugin.obfuscate.vite(options)],
          build: {
            lib: { entry: original, formats: ['es'], fileName: 'kernel' },
            write: false,
            minify: false
          }
        })
        chunks = (Array.isArray(b) ? b[0] : b).output
      }
      const code = chunks.find((c) => c.type === 'chunk').code
      assert.equal(reports.length, 1)
      assert.equal(reports[0].verification, 'passed', JSON.stringify(reports[0]))
      const checked = await plugin.verifyPair(source, code, original)
      assert.equal(checked.verification, 'passed', builder + level + ': ' + checked.detail)
      if (level >= 'D') assert.equal((code.match(/function __vm0\s*\(/g) || []).length, 1)
      assert.equal(pairPattern.test(code), level !== 'E')
    }
  }
})
test('two TS kernels share one interpreter across modules on all adapters', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'vm-bundles-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const entry = path.join(root, 'entry.js')
  await writeFile(entry, "export { f } from './a.ts'; export { g } from './b.ts'")
  for (const [mod, name] of [
    ['a', 'f'],
    ['b', 'g']
  ]) {
    await writeFile(
      path.join(root, mod + '.ts'),
      '/* @obfuscate:vm */ export function ' + name + '(n: number){return n+3}'
    )
  }
  for (const adapter of ['rollup', 'vite', 'esbuild', 'webpack']) {
    const reports = []
    const p = plugin.obfuscate[adapter]({
      root,
      include: ['*.ts'],
      level: 'D',
      onReport: (r) => reports.push(r)
    })
    let code
    if (adapter === 'webpack') {
      const webpack = require('webpack')
      const compiler = webpack({
        mode: 'development',
        devtool: false,
        entry,
        plugins: [p],
        target: 'node',
        optimization: { minimize: false },
        output: { path: root, filename: 'result.cjs', library: { type: 'commonjs2' } }
      })
      try {
        const stats = await new Promise((res, rej) => compiler.run((e, s) => (e ? rej(e) : res(s))))
        assert.ok(!stats.hasErrors(), stats.toString({ all: false, errors: true }))
      } finally {
        await new Promise((res, rej) => compiler.close((e) => (e ? rej(e) : res())))
      }
      code = await readFile(path.join(root, 'result.cjs'), 'utf8')
      const api = require(path.join(root, 'result.cjs'))
      assert.deepEqual([api.f(2), api.g(7)], [5, 10])
    } else if (adapter === 'esbuild') {
      const b = await require('esbuild').build({
        entryPoints: [entry],
        bundle: true,
        write: false,
        format: 'esm',
        plugins: [p]
      })
      code = b.outputFiles[0].text
    } else if (adapter === 'rollup') {
      const b = await rollup({ input: entry, plugins: [p] })
      try {
        code = (await b.generate({ format: 'es' })).output[0].code
      } finally {
        await b.close()
      }
    } else {
      const { build } = await import('vite')
      const b = await build({
        root,
        configFile: false,
        logLevel: 'silent',
        plugins: [p],
        build: { lib: { entry, formats: ['es'], fileName: 'entry' }, write: false, minify: false }
      })
      code = (Array.isArray(b) ? b[0] : b).output[0].code
    }
    assert.equal(
      (code.match(/function __vm0\s*\(/g) || []).length,
      1,
      adapter + JSON.stringify(reports) + code.slice(0, 250)
    )
    assert.equal(
      reports.filter((r) => r.verification === 'passed' && r.applied.some((p) => p.pass === 'D')).length,
      2,
      adapter
    )
    if (adapter !== 'webpack') {
      const api = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))
      assert.deepEqual([api.f(2), api.g(7)], [5, 10])
    }
  }
})
