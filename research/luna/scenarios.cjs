// The evaluator passes these fixtures to reference and submission in separate realms.
// The model sees only the public ESM in its prompt.
const scenarios = { '10block': [], sokoban: [], gomoku: [] }
const add = (game, name, evaluate, input = null) =>
  scenarios[game].push({ name, source: evaluate.toString(), input })
const ten = (name, evaluate, value) => add('10block', name, evaluate, value)
ten('public exports', (a) => Object.keys(a).sort())
ten('board dimensions and independent rows', (a) => {
  const b = a.createEmptyBoard()
  b[0][0] = 'x'
  return [a.BOARD_SIZE, b]
})
ten('complete ordered catalog', (a) => a.CATALOG)
ten('lookup preserves object identity', (a) => a.CATALOG.map((p) => a.findPieceById(p.id) === p))
ten('unknown piece', (a) => a.findPieceById('does-not-exist') === undefined)
for (let i = 0; i < 37; i++)
  ten(
    'piece ' + (i + 1) + ' at board corners',
    (a, i) => {
      const b = a.createEmptyBoard(),
        p = a.CATALOG[i]
      return [
        [0, 0],
        [9, 9],
        [-1, 0],
        [0, 10],
        [10 - p.bbox.h, 10 - p.bbox.w]
      ].map(([r, c]) => a.canPlace(b, p, r, c))
    },
    i
  )
ten('place then reject collision without mutating board', (a) => {
  const b = a.createEmptyBoard(),
    p = a.findPieceById('l2-ne'),
    n = a.applyPlacement(b, p, 2, 3)
  let error
  try {
    a.applyPlacement(n, p, 2, 3)
  } catch (e) {
    error = [e.name, e.message]
  }
  return [b, n, a.canPlace(n, p, 2, 3), error]
})
for (const mask of ['none', 'row', 'column', 'cross', 'all'])
  ten(
    'clear ' + mask,
    (a, m) => {
      const b = a.createEmptyBoard()
      for (let r = 0; r < 10; r++)
        for (let c = 0; c < 10; c++)
          if (
            m === 'all' ||
            ((m === 'row' || m === 'cross') && r === 4) ||
            ((m === 'column' || m === 'cross') && c === 6)
          )
            b[r][c] = 'single'
      return [a.resolveClears(b), b]
    },
    mask
  )
ten('no playable piece and last-cell rescue', (a) => {
  const b = a.createEmptyBoard().map((r) => r.fill('single')),
    p = a.findPieceById('single')
  const full = a.hasAnyLegalPlacement(b, [p])
  b[9][9] = null
  return [full, a.hasAnyLegalPlacement(b, [null, p]), a.hasAnyLegalPlacement(b, [])]
})
for (const n of [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 10, 18])
  ten(
    'score boundary ' + n,
    (a, n) => [a.lineBonus(n), a.streakMultiplier(n), a.nextStreak(n, 3), a.moveScore(5, n, 4, true)],
    n
  )
ten('place, clear, score a perfect clear', (a) => {
  const b = a.createEmptyBoard()
  b[0].fill('single')
  b[0][9] = null
  const p = a.findPieceById('single')
  const cleared = a.resolveClears(a.applyPlacement(b, p, 0, 9))
  const lines = cleared.rowsCleared.length + cleared.colsCleared.length
  const streak = a.nextStreak(lines, 2)
  return [
    cleared,
    streak,
    a.moveScore(
      p.cells.length,
      lines,
      streak,
      cleared.board.every((row) => row.every((v) => v === null))
    )
  ]
})
for (const [name, row, player, delta] of [
  ['walk east', '#...#', 1, 1],
  ['walk west', '#...#', 3, -1],
  ['wall', '#...#', 1, -1],
  ['left boundary', '...', 0, -1],
  ['right boundary', '...', 2, 1],
  ['push right', '#.$.#', 1, 1],
  ['push left', '#.$.#', 3, -1],
  ['two crates', '#.$$..#', 1, 1],
  ['crate against wall', '#.$#', 1, 1],
  ['crate at edge', '.$', 0, 1],
  ['zero delta', '...', 1, 0],
  ['large delta', '.....', 0, 2]
])
  add('sokoban', name, (a, v) => a.move(...v), [row, player, delta])
// Only movement legality is submitted by the model. This driver owns board updates.
for (const [name, actions] of [
  ['two pushes and blocked wall', [1, 1, 1, 1]],
  ['reverse direction', [1, 1, -1, 1, 1]]
])
  add(
    'sokoban',
    name,
    (a, actions) => {
      const row = '#.$...#'.split('')
      let pos = 1
      const trace = []
      for (const d of actions) {
        const n = a.move(row, pos, d)
        if (n !== pos && row[n] === '$') {
          row[n] = '.'
          row[n + d] = '$'
        }
        pos = n
        trace.push([pos, row.join('')])
      }
      return trace
    },
    actions
  )
for (const [name, dir, origin, count] of [
  ['horizontal five', [0, 1], [0, 0], 5],
  ['vertical five', [1, 0], [0, 14], 5],
  ['down diagonal', [1, 1], [10, 10], 5],
  ['up diagonal', [1, -1], [0, 14], 5],
  ['four only', [0, 1], [7, 0], 4],
  ['six in a row', [0, 1], [14, 7], 6],
  ['single at border', [0, 1], [14, 14], 1]
])
  add(
    'gomoku',
    name,
    (a, [dir, o, n]) => {
      const b = Array.from({ length: 15 }, () => Array(15).fill(null))
      const trace = []
      for (let i = 0; i < n; i++) {
        const r = o[0] + dir[0] * i,
          c = o[1] + dir[1] * i
        const legal = a.canPlay(b, r, c)
        b[r][c] = 'black'
        trace.push([
          legal,
          a.canPlay(b, r, c),
          a.wins(b, r, c, 'black'),
          a.wins(b, r, c, 'white'),
          a.lineLength(b, r, c, ...dir, 'black'),
          a.countRay(b, r, c, -dir[0], -dir[1], 'black')
        ])
      }
      return trace
    },
    [dir, origin, count]
  )
add('gomoku', 'bounds and empty intersections', (a) => {
  const b = Array.from({ length: 15 }, () => Array(15).fill(null))
  return [
    [0, 0],
    [-1, 0],
    [0, -1],
    [14, 14],
    [15, 0],
    [0, 15]
  ].map(([r, c]) => [a.inBounds(r, c), a.canPlay(b, r, c), a.wins(b, r, c, null)])
})
add('gomoku', 'interrupted line and bridging move', (a) => {
  const b = Array.from({ length: 15 }, () => Array(15).fill(null))
  for (const c of [2, 3, 5, 6]) b[4][c] = 'white'
  const before = a.wins(b, 4, 3, 'white')
  b[4][4] = 'black'
  const mixed = a.wins(b, 4, 3, 'white')
  b[4][4] = 'white'
  return [before, mixed, a.wins(b, 4, 4, 'white')]
})
module.exports = scenarios
