import { writeFile } from "node:fs/promises";

for (const adapter of ["vite", "webpack", "rollup", "esbuild", "rspack"]) {
  const esm = `export { ${adapter} as default } from "./plugin.js";\n`;
  await writeFile(`dist/${adapter}.js`, esm);
  await writeFile(`dist/${adapter}.d.ts`, esm);
  await writeFile(`dist/${adapter}.cjs`, `module.exports = require("./plugin.js").${adapter};\n`);
  await writeFile(`dist/${adapter}.d.cts`, `declare const adapter: typeof import("./plugin.js").${adapter};\nexport = adapter;\n`);
}
