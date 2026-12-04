import { createUnplugin } from 'unplugin'
import { moduleKey } from './paths'
import picomatch from 'picomatch'
import { transformModule } from './transform'
import { runtimeId, runtimeSource } from './runtime'
import type { Options } from './options'
export { transformModule }
export { verifyPair } from './verify'
export type { Level, Options, Report } from './options'
export const obfuscate = createUnplugin<Options | undefined>((options = {}, meta) => {
  const include = picomatch(options.include ?? ['**/*'])
  const exclude = picomatch(options.exclude ?? [])
  return {
    name: 'obfuscate-vm',
    enforce: 'pre',
    ...(meta.framework === 'webpack' ? {
      webpack(compiler: import('webpack').Compiler) {
        new compiler.webpack.NormalModuleReplacementPlugin(
          /^vite-plugin-obfuscate-vm\/runtime$/, require.resolve('./interpreter.mjs')
        ).apply(compiler)
      }
    } : {
    resolveId(id: string) {
      if (id === runtimeId) return runtimeId
    },
    load(id: string) {
      if (id === runtimeId) return runtimeSource
    },
    }),
    transformInclude(id) {
      const key = moduleKey(id, options.root)
      return (
        !id.includes('\0') &&
        !id.includes('/node_modules/') &&
        /\.[cm]?[jt]sx?$/.test(id) &&
        include(key) &&
        !exclude(key)
      )
    },
    async transform(code, id) {
      const result = await transformModule(code, id, options)
      if (!options.onReport && result.report.fallbacks.length) {
        for (const f of result.report.fallbacks) this.warn(f.target + ' → ' + f.to + ' (' + f.reason + ')')
      }
      if (result.report.emitted === 'transformed') return { code: result.code, map: result.map }
    }
  }
})
