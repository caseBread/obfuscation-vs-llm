// Next.js wraps webpack's input filesystem. Resolve the shared interpreter
// as an ordinary ESM file so both webpack and Next can load it.
const {writeFileSync} = require('node:fs')
const {runtimeSource} = require('../dist/runtime.js')
writeFileSync(require('node:path').join(__dirname, '../dist/interpreter.mjs'), runtimeSource + '\n')
