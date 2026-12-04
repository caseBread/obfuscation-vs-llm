import {defineConfig} from 'vite'
import obfuscate from 'vite-plugin-obfuscate-vm/vite'
export default defineConfig({plugins:[obfuscate({level:'D',include:['src/pricing/**'],onReport(r){console.log('OBFUSCATION',JSON.stringify(r))}})]})
