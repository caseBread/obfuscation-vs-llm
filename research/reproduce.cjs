const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { rollup } = require('rollup')
const babel = require('@babel/core')
const t = require('@babel/types')
const generate = require('@babel/generator').default
const { transformModule, verifyPair } = require('../dist')
const { runtimeId, runtimeSource } = require('../dist/runtime')
const published = require('./published-runs.json')
const { renderReport } = require('./report.cjs')

const output = path.join(__dirname, 'results')
const seed = 'catalog-ablation-20261125'
const sha = (value) => createHash('sha256').update(value).digest('hex')
const upstream = '93dfa7eaf785043d038a4e5f20ba358d90f6edd9'
const expected = {
  source: '90aec2196734ebe27f4ccbfb41909ff79cce65a3c33de0f56202af8f875291bf',
  contract: '21ad33092151a656026ccab6ada438ab5386e7f7dc7fd1e5d9a86856aca50324',
  tests: '860295ee78023454f52c3ed155f1254b477a90a0fe576717e7cd96897009d914'
}
async function extractGame() {
  // Select upstream declarations as AST nodes. Keep initializer call order, helpers and catalog intact.
  const body = []
  for (const file of ['pieces', 'engine']) {
    const code = await fs.readFile(path.join(__dirname, '10block', file + '.ts'), 'utf8')
    const ast = babel.transformSync(code, {
      filename: file + '.ts',
      code: false,
      ast: true,
      babelrc: false,
      configFile: false,
      plugins: ['@babel/plugin-transform-typescript']
    }).ast
    for (const item of ast.program.body) {
      const decl = t.isExportNamedDeclaration(item) ? item.declaration : item
      const name = t.isFunctionDeclaration(decl)
        ? decl.id.name
        : t.isVariableDeclaration(decl)
          ? decl.declarations[0].id.name
          : ''
      if (!name || (file === 'pieces' && !['line', 'square', 'CATALOG', 'findPieceById'].includes(name)))
        continue
      if (['lineBonus', 'streakMultiplier'].includes(name)) t.addComment(item, 'leading', ' @obfuscate:vm ')
      body.push(item)
    }
  }
  const scoring = await fs.readFile(path.join(__dirname, '10block', 'scoring.mjs'), 'utf8')
  return generate(t.program(body), { comments: true }).code + '\n' + scoring
}
const piece = { id: 'single', family: 'single', cells: [[0, 0]], bbox: { w: 1, h: 1 } }
const board = Array.from({ length: 10 }, () => Array(10).fill(null))
const gomoku = Array.from({ length: 15 }, () => Array(15).fill(null))
for (let col = 2; col < 7; col++) gomoku[9][col] = 'black'
const cases = {
  findPieceById: [['single'], ['l2-ne'], ['absent']],
  canPlace: [
    [board, piece, 0, 0],
    [board, piece, 10, 0]
  ],
  applyPlacement: [[board, piece, 0, 0]],
  hasAnyLegalPlacement: [
    [board, [piece]],
    [board, []]
  ],
  resolveClears: [[board]],
  move: [
    ['#..$.#', 2, 1],
    ['#.$##', 1, 1]
  ],
  canPlay: [[gomoku, 9, 7]],
  countRay: [[gomoku, 9, 4, 0, 1, 'black']],
  lineLength: [[gomoku, 9, 4, 0, 1, 'black']],
  wins: [
    [gomoku, 9, 4, 'black'],
    [gomoku, 0, 0, 'black']
  ]
}

async function bundle(code, id) {
  const build = await rollup({
    input: id,
    plugins: [
      {
        name: 'verified-candidate',
        resolveId(name) {
          if (name === id || name === runtimeId) return name
        },
        load(name) {
          if (name === id) return code
          if (name === runtimeId) return runtimeSource
        }
      }
    ]
  })
  try {
    return (await build.generate({ format: 'es', sourcemap: false })).output[0].code
  } finally {
    await build.close()
  }
}
async function api(code) {
  return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))
}
function medians() {
  const metrics = ['inputK', 'requests', 'seconds', 'usd']
  return Object.fromEntries(
    metrics.map((metric) => {
      const pos = published.columns.indexOf(metric)
      const med = (level) =>
        published.rows
          .filter((r) => r[0] === level)
          .map((r) => r[pos])
          .sort((a, b) => a - b)[1]
      const D = med('D'),
        E = med('E')
      return [metric, { D, E, changePercent: (E / D - 1) * 100 }]
    })
  )
}
async function main() {
  await fs.mkdir(output, { recursive: true })
  const original = await extractGame()
  await fs.writeFile(path.join(output,'10block-reference.mjs'),original)
  const inputs = { '10block': original }
  for (const name of ['sokoban', 'gomoku'])
    inputs[name] = await fs.readFile(path.join(__dirname, 'controls', name + '.mjs'), 'utf8')
  const rows = []
  for (const [game, source] of Object.entries(inputs)) {
    const id = path.join(__dirname, game + '.mjs')
    const base = await api(source)
    let previous
    for (const level of 'ABCDE') {
      const options = { root: __dirname, level, seed, cases, dataTargets: { '10block.mjs': ['CATALOG'] } }
      const candidate = await transformModule(source, id, options)
      assert.equal(candidate.report.verification, 'passed', JSON.stringify(candidate.report))
      if (level !== 'A') assert.equal(candidate.report.emitted, 'transformed')
      const code = await bundle(candidate.code, id)
      const checked = await verifyPair(source, code, id, options)
      assert.equal(checked.verification, 'passed', JSON.stringify(checked))
      const vmCount = (code.match(/function __vm0\s*\(/g) || []).length
      const structural = (code.match(/\bcells\s*:\s*\[\s*\[/g) || []).length
      if (level >= 'D') assert.equal(vmCount, 1, game + ' ' + level + ' ' + JSON.stringify(candidate.report))
      if (game === '10block') {
        const result = await api(code)
        assert.equal(result.CATALOG.length, 37)
        assert.deepEqual(result.CATALOG, base.CATALOG)
        for (const item of result.CATALOG) assert.strictEqual(result.findPieceById(item.id), item)
        assert.equal(result.lineBonus(-2), 0)
        if (level === 'D') {
          assert.ok(structural > 0)
          assert.equal(candidate.report.applied.filter((p) => p.pass === 'D').length, 4)
        }
        if (level === 'E') {
          assert.ok(candidate.report.applied.some((p) => p.target === 'CATALOG' && p.pass === 'E'))
          assert.equal(structural, 0)
        }
      } else {
        if (level >= 'D')
          assert.equal(
            candidate.report.applied.filter((p) => p.pass === 'D').length,
            game === 'sokoban' ? 1 : 5
          )
        if (level === 'E') assert.equal(code, previous)
      }
      const filename = game + '-' + level + '.mjs'
      await fs.writeFile(path.join(output, filename), code)
      rows.push({
        game,
        level,
        filename,
        bytes: Buffer.byteLength(code),
        sha256: sha(code),
        vmCount,
        coordinateLiterals: structural,
        calls: checked.calls,
        verifiedFunctions: checked.verifiedFunctions,
        mismatches: checked.mismatches,
        applied: candidate.report.applied,
        fallbacks: candidate.report.fallbacks
      })
      previous = code
    }
  }
  const results = {
    seed,
    node: process.version,
    upstream,
    expectedFrozen10Block: expected,
    extractedSha256: sha(original),
    exactInputMatch: sha(original) === expected.source,
    rows,
    published,
    publishedMedians: medians(),
    newModelRuns: []
  }
  await fs.writeFile(path.join(output, 'results.json'), JSON.stringify(results, null, 2) + '\n')
  await fs.writeFile(path.join(output, 'report.html'), renderReport(results))
  console.log(
    JSON.stringify(
      {
        bundles: rows.length,
        pairedCalls: rows.reduce((n, r) => n + r.calls, 0),
        mismatches: rows.reduce((n, r) => n + r.mismatches, 0),
        exactInputMatch: results.exactInputMatch,
        modelRuns: 0,
        tenBlock: rows
          .filter((r) => r.game === '10block' && r.level >= 'D')
          .map((r) => ({
            level: r.level,
            vmCount: r.vmCount,
            visibleTables: r.coordinateLiterals,
            passes: r.applied.filter((a) => a.pass === 'D' || a.pass === 'E')
          }))
      },
      null,
      2
    )
  )
}
module.exports = { cases }
if (require.main === module) main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
