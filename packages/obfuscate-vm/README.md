# obfuscate-vm

A build plugin that compiles selected synchronous JavaScript functions to stack-machine bytecode. Level D transforms functions and level E also transforms selected constant data. Unsupported functions are skipped. Use Node.js 22.13 or later.

Install with `npm install -D obfuscate-vm`.

## Vite

```js
import { defineConfig } from "vite";
import obfuscate from "obfuscate-vm/vite";

export default defineConfig({
  plugins: [obfuscate({
    include: ["src/game/**"],
    level: "E",
    vmFns: ["score"],
    dataExports: ["CATALOG"],
  })],
});
```

## Project and page scope

Set `vmScope: "all"` to compile supported functions without annotating each one.
Choose one configuration:

```js
// All application JS/TS modules in the build
obfuscate({ vmScope: "all", verbose: true })

// One page or directory, relative to the project root
obfuscate({ vmScope: "all", include: ["src/pages/checkout/**"], verbose: true })
```

For a single page file use `include: ["src/pages/Checkout.tsx"]`. Include any shared
source directories you also want processed. The filter matches module paths, not
browser URLs. Use `exclude` to omit paths. Application functions in each module
share an interpreter unless explicitly marked private. Top-level module setup
stays in JavaScript. Unsupported functions (for example async functions or
functions with destructured parameters) keep their original bodies. Check
`verbose` build logs for `vm` and `fallback` entries. The default `vmScope: "selected"`
continues to use annotations and explicit names.

## Next.js with webpack

In `next.config.mjs`, enable the transform for the browser build. For Next.js 16 or later, build with `next build --webpack`.

```js
import obfuscate from "obfuscate-vm/webpack";

export default {
  webpack(config, { isServer }) {
    if (!isServer) {
      config.plugins.push(obfuscate({ include: ["src/game/**"], vmFns: ["score"] }));
    }
    return config;
  },
};
```

Rollup, esbuild and Rspack adapters are available at the corresponding package subpaths. You can also mark targets with `/* @obfuscate:vm */` or `/* @obfuscate:data */` when earlier build steps preserve comments. Set `verbose: true` to see transform decisions.

## Per-function VM patterns

At level D or E, mark a named function declaration to generate a dedicated instruction set and interpreter for that function. Use a preserved comment in TypeScript so that the annotation reaches the plugin.

```ts
/*! @obfuscate:vm-private */
export function discount(price: number) {
  return Math.floor(price * 0.9);
}
```

You can also specify `privateVmFns: ["discount"]` in the plugin options. Each successfully compiled private function adds one interpreter. Functions selected with `vmFns` or `@obfuscate:vm` share the module's normal interpreter.

The plugin reorders the instruction handlers in every generated shared and private interpreter by default. Set `obfuscateInterpreter: false` to use the original handler order while keeping the selected VM transformations.
