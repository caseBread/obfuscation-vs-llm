// Run with node --experimental-vm-modules. Input comes only through stdin.
// Generated source has no module loader, host bindings or dynamic code generation.
const fs = require('node:fs')
const vm = require('node:vm')
const { source, scenarios, game } = JSON.parse(fs.readFileSync(0, 'utf8'))
async function main() {
  const context = vm.createContext(Object.create(null), { codeGeneration: { strings: false, wasm: false } })
  const script = (code) => new vm.Script(code).runInContext(context, { timeout: 300 })
  const mod = new vm.SourceTextModule(source, { context, identifier: 'submission' })
  await mod.link(() => {
    throw Error('Imports unavailable')
  })
  await mod.evaluate({ timeout: 350 })
  context.subject = mod.namespace
  const outcomes = []
  for (const { source: fn, input } of scenarios) {
    try {
      const value = script('JSON.stringify((' + fn + ')(subject,' + JSON.stringify(input) + '))')
      outcomes.push({ value: value ?? '<undefined>' })
    } catch (err) {
      outcomes.push({ error: String(err.message).slice(0, 250) })
    }
  }
  let catalog = null
  if (game === '10block') {
    try {
      catalog = JSON.parse(script('JSON.stringify(subject.CATALOG)'))
    } catch {}
  }
  process.stdout.write(JSON.stringify({ outcomes, catalog }))
}
main().catch((e) => {
  process.stdout.write(JSON.stringify({ error: String(e.message) }))
  process.exitCode = 1
})
