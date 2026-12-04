#!/usr/bin/env node
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { transformModule } from './transform'
import { Level } from './options'
async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      verify: { type: 'boolean' },
      level: { type: 'string', default: 'E' },
      seed: { type: 'string' }
    }
  })
  if (!values.verify || !positionals.length || !/^[ABCDE]$/.test(values.level!)) {
    throw Error('Usage: obfuscate-vm --verify [--level A|B|C|D|E] [--seed seed] module ...')
  }
  let verified = 0,
    fallbacks = 0,
    mismatches = 0
  for (const file of positionals) {
    const id = resolve(file)
    const result = await transformModule(await readFile(id, 'utf8'), id, {
      level: values.level as Level,
      seed: values.seed
    })
    console.log(JSON.stringify(result.report))
    verified += result.report.verifiedFunctions
    fallbacks += result.report.fallbacks.length
    mismatches += result.report.mismatches
    if (result.report.verification !== 'passed') process.exitCode = 1
  }
  console.log(JSON.stringify({ verifiedFunctions: verified, fallbacks, mismatches }))
}
main().catch((err) => {
  console.error(err.message)
  process.exitCode = 2
})
