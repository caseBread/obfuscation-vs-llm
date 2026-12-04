import { realpathSync } from 'node:fs'
import { relative, resolve } from 'node:path'

function canonical(path: string) {
  try {
    return realpathSync.native(path)
  } catch {
    return resolve(path)
  }
}
export function moduleKey(id: string, root = '.') {
  return relative(canonical(root), canonical(id)).split('\\').join('/')
}
