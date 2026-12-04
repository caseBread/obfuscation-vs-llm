// Independent one-row Sokoban movement kernel used as a no-table control.
/* @obfuscate:vm */
function move(row, player, delta) {
  const next = player + delta;
  if (delta !== 1) {
    if (delta !== -1) return player
  }
  if (next < 0) return player
  if (next >= row.length) return player
  if (row[next] === '#') return player
  if (row[next] === '$') {
    if (row[next + delta] !== '.') return player
  }
  return next
}

export { move };
