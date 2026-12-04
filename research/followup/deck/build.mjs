import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { CATALOG } from '../../results/10block-A.mjs'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')
const response = await fetch('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js')
if (!response.ok) throw new Error('Three.js download failed')
const three = await response.text()
if (createHash('sha256').update(three).digest('hex') !== '170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa') throw new Error('Unexpected Three.js digest')
const { rows } = JSON.parse(await read('../results.json'))
const readApp = await read("app.js")
const html = (await read('template.html')).replace('/*LIB*/', () => three)
  .replace('/*DATA*/', () => JSON.stringify({rows, catalog: CATALOG}).replaceAll('<','\\u003c'))
  .replace('/*APP*/', () => readApp)
await writeFile(new URL('../presentation.html', import.meta.url), html)
