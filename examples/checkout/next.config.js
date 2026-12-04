const obfuscate = require('vite-plugin-obfuscate-vm/webpack')
module.exports = {
  webpack(config, { dev, isServer }) {
    if (!dev && !isServer) {
      config.plugins.push(obfuscate({
        level: 'D', include: ['src/pricing/**'],
        onReport(r) {
          console.log('OBFUSCATION', JSON.stringify(r))
          if (!r.applied.some(p=>p.pass==='D') || r.emitted!=='transformed') throw Error('VM was not applied')
        }
      }))
    }
    return config
  }
}
