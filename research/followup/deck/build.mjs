import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import assert from 'node:assert/strict'
import { CATALOG } from '../../results/10block-A.mjs'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')
const response = await fetch('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js')
if (!response.ok) throw new Error('Three.js download failed')
const three = await response.text()
if (createHash('sha256').update(three).digest('hex') !== '170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa') throw new Error('Unexpected Three.js digest')
const { rows } = JSON.parse(await read('../results.json'))
const samples = {}
for (const level of ['A', 'B', 'E']) {
  const trials = rows.filter(r => r.game === '10block' && r.level === level)
  const sorted = trials.map(r => r.exactPieces).sort((a,b) => a-b)
  const trial = trials.find(r => r.exactPieces === sorted[Math.floor(sorted.length/2)])
  const source = await read('../../rea/runs/'+trial.name+'/answer.mjs')
  assert.equal(createHash('sha256').update(source).digest('hex'),trial.answerSha256)
  const { catalog } = JSON.parse(execFileSync(process.execPath, [
    '--permission','--experimental-vm-modules','--no-warnings',
    fileURLToPath(new URL('../../luna/evaluate.cjs',import.meta.url))
  ], {input:JSON.stringify({source,game:'10block',scenarios:[]}),timeout:9000}))
  const matches = CATALOG.map((p,i)=>isDeepStrictEqual(p,catalog[i]))
  assert.equal(matches.filter(Boolean).length,trial.exactPieces)
  samples[level] = {catalog,matches,run:trial.name,correct:trial.exactPieces}
}
const readApp = await read("app.js")
const html = (await read('template.html')).replace('/*LIB*/', () => three)
  .replace('/*DATA*/', () => JSON.stringify({rows, catalog: CATALOG, samples}).replaceAll('<','\\u003c'))
  .replace('/*APP*/', () => readApp)
await writeFile(new URL('../presentation.html', import.meta.url), html)
