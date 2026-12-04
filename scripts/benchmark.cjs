const { rollup } = require('rollup')
const { performance } = require('node:perf_hooks')
const { gzipSync } = require('node:zlib')
const path = require('node:path')
const { obfuscate } = require('../dist')

const iterations = 50000
const rounds = 9
function workload(api) {
  let checksum = 0
  for (let i = 0; i < iterations; i++) checksum += api.score(i) + api.label(i - 500).length
  return checksum
}
function initializationTime(factory) {
  const samples = []
  const batch = 1000
  for (let round = 0; round <= rounds; round++) {
    const start = performance.now()
    for (let i = 0; i < batch; i++) {
      const api = {}
      factory(api)
      if (api.CATALOG[0][0] !== 113) throw Error('Table initialization differs')
    }
    if (round) samples.push(((performance.now() - start) * 1000) / batch)
  }
  return samples.sort((a, b) => a - b)[Math.floor(samples.length / 2)]
}
async function main() {
  const rows = []
  let expected
  for (const level of 'ABCDE') {
    let report
    const bundle = await rollup({
      input: path.resolve('examples/kernel.js'),
      plugins: [
        obfuscate.rollup({
          level,
          seed: 'benchmark',
          onReport: (r) => {
            report = r
          }
        })
      ]
    })
    let code, factory
    try {
      code = (await bundle.generate({ format: 'es' })).output[0].code
      const cjs = (await bundle.generate({ format: 'cjs' })).output[0].code
      factory = new Function('exports', cjs)
    } finally {
      await bundle.close()
    }
    if (report?.verification !== 'passed' || (level !== 'A' && report.emitted !== 'transformed'))
      throw Error(JSON.stringify(report))
    const api = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))
    for (let i = 0; i < 3; i++) workload(api)
    const times = []
    for (let i = 0; i < rounds; i++) {
      const start = performance.now()
      const checksum = workload(api)
      times.push(performance.now() - start)
      expected ??= checksum
      if (checksum !== expected) throw Error('Benchmark checksum differs at level ' + level)
    }
    const median = times.sort((a, b) => a - b)[Math.floor(rounds / 2)]
    rows.push({
      level,
      bytes: Buffer.byteLength(code),
      gzipBytes: gzipSync(code).length,
      initMedianUs: initializationTime(factory),
      medianMs: median,
      relativeToA: median / (rows[0]?.medianMs ?? median),
      verifiedFunctions: report.verifiedFunctions,
      fallbacks: report.fallbacks.length,
      mismatches: report.mismatches
    })
  }
  console.log(
    JSON.stringify(
      { node: process.version, platform: process.platform, arch: process.arch, iterations, rounds, rows },
      null,
      2
    )
  )
}
main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
