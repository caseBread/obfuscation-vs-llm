const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { isDeepStrictEqual } = require('node:util')
const { createHash } = require('node:crypto')
const cases = require('./scenarios.cjs')
const bundles = path.resolve(__dirname, '../results')
const followup = process.argv.includes('--followup')
const resultDir = followup || process.argv.includes('--rea') ? path.resolve(__dirname, '../rea') : __dirname
const runs = path.join(resultDir, 'runs')
const sha = (v) => createHash('sha256').update(v).digest('hex')
function evaluate(source, game) {
  const child = spawnSync(
    process.execPath,
    [
      '--permission',
      '--max-old-space-size=96',
      '--experimental-vm-modules',
      '--no-warnings',
      path.join(__dirname, 'evaluate.cjs')
    ],
    {
      input: JSON.stringify({ source, game, scenarios: cases[game] }),
      encoding: 'utf8',
      timeout: 9000,
      maxBuffer: 2 ** 21
    }
  )
  if (child.error) return { error: child.error.message }
  try {
    return JSON.parse(child.stdout)
  } catch {
    return { error: 'Evaluator ended without results, exit ' + child.status }
  }
}
function equal(a, b) {
  if (a?.error || b?.error || !a || !b) return false
  if (a.value === b.value) return true
  try {
    return isDeepStrictEqual(JSON.parse(a.value), JSON.parse(b.value))
  } catch {
    return false
  }
}
const originals = {
  '10block': path.join(bundles, '10block-reference.mjs'),
  sokoban: path.resolve(__dirname, '../controls/sokoban.mjs'),
  gomoku: path.resolve(__dirname, '../controls/gomoku.mjs')
}
const refs = {},
  bundleChecks = []
for (const game of Object.keys(cases)) {
  const ref = (refs[game] = evaluate(fs.readFileSync(originals[game], 'utf8'), game))
  assert.ok(!ref.error, ref.error)
  for (const [i, outcome] of ref.outcomes.entries())
    assert.ok(!outcome.error, game + ': ' + cases[game][i].name + ' ' + outcome.error)
  for (const level of 'ABCDE') {
    const got = evaluate(fs.readFileSync(path.join(bundles, game + '-' + level + '.mjs'), 'utf8'), game)
    assert.ok(!got.error, got.error)
    const passed = ref.outcomes.filter((r, i) => equal(r, got.outcomes[i])).length
    assert.equal(passed, cases[game].length, game + ' ' + level)
    bundleChecks.push({ game, level, passed, total: cases[game].length })
  }
}
function repetitions(game, level) {
  if (followup && 'BDE'.includes(level)) return game === '10block' ? 5 : 3
  return 'DE'.includes(level) ? 3 : 1
}
const rows = []
for (const game of Object.keys(cases))
  for (const level of 'ABCDE')
    for (let repeat = 1; repeat <= repetitions(game, level); repeat++) {
      const name = [game, level, repeat].join('-'),
        dir = path.join(runs, name)
      const metaFile = path.join(dir, 'metadata.json')
      if (!fs.existsSync(metaFile)) {
        if (process.argv.includes('--partial')) continue
        throw Error('Missing run ' + name)
      }
      const meta = JSON.parse(fs.readFileSync(metaFile))
      assert.equal(meta.model, 'gpt-6-luna')
      assert.equal(meta.reasoningEffort, 'low')
      const input = fs.readFileSync(path.join(bundles, game + '-' + level + '.mjs'))
      assert.equal(sha(input), meta.inputSha256)
      const code = fs.readFileSync(path.join(dir, 'answer.mjs'), 'utf8')
      assert.equal(sha(code), meta.answerSha256)
      const output = meta.status === 'completed' ? evaluate(code, game) : { error: meta.status }
      const failed = cases[game].flatMap((c, i) =>
        equal(refs[game].outcomes[i], output.outcomes?.[i]) ? [] : [c.name]
      )
      const catalog = output.catalog
      const exactPieces =
        game === '10block'
          ? refs[game].catalog.filter((p, i) => isDeepStrictEqual(p, catalog?.[i])).length
          : null
      // A structural diagnostic independent of behavioral scores.
      const dispatcherRetained = /\b__vm0\b|switch\s*\(\s*\$state/.test(code)
      rows.push({
        ...meta,
        name,
        passed: cases[game].length - failed.length,
        total: cases[game].length,
        failed,
        exactPieces,
        catalogLength: Array.isArray(catalog) ? catalog.length : null,
        dispatcherRetained,
        parseOrLoadError: output.error || null
      })
    }
const result = {
  model: 'gpt-6-luna',
  effort: 'low',
  graderSha256: sha(fs.readFileSync(path.join(__dirname, 'scenarios.cjs'))),
  scenarioCounts: Object.fromEntries(Object.entries(cases).map(([game, c]) => [game, c.length])),
  bundleChecks,
  rows
}
if (!process.argv.includes('--partial'))
  fs.writeFileSync(path.join(followup ? path.resolve(__dirname, '../followup') : resultDir, 'results.json'), JSON.stringify(result, null, 2) + '\n')
console.log(
  JSON.stringify({
    scenarios: result.scenarioCounts,
    bundleChecks: bundleChecks.reduce((n, c) => n + c.passed, 0),
    submissions: rows.length,
    fullPass: rows.filter((r) => r.passed === r.total).length
  })
)
