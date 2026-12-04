export type Level = 'A' | 'B' | 'C' | 'D' | 'E'
export interface Options {
  level?: Level
  root?: string
  include?: string[]
  exclude?: string[]
  seed?: string
  vm?: { annotationOnly?: boolean; heuristicThreshold?: number }
  dataTargets?: Record<string, string[]>
  dataMinLeaves?: number
  passes?: Partial<Record<'rename' | 'strings' | 'numbers' | 'cff' | 'vm' | 'data', boolean>>
  verify?: boolean
  fuzzRuns?: number
  /** JSON argument tuples, keyed by public export name. */
  cases?: Record<string, unknown[][]>
  sourcemap?: boolean
  onReport?: (report: Report) => void
}
export interface Report {
  id: string
  level: Level
  emitted: 'original' | 'transformed'
  verifiedFunctions: number
  calls: number
  mismatches: number
  fallbacks: { target: string; reason: string; to: string }[]
  applied: { target: string; pass: string }[]
  verification: 'passed' | 'disabled' | 'inconclusive' | 'mismatch'
  detail?: string
}
export function random(seed: string) {
  let state = 2166136261
  for (const c of seed) state = Math.imul(state ^ c.charCodeAt(0), 16777619)
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state
  }
}
