function move(row, player, delta) {
  const next = player + delta;

  if (delta !== 1 && delta !== -1) return player;
  if (next < 0 || next >= row.length) return player;
  if (row[next] === '#') return player;

  if (row[next] === '$' && row[next + delta] !== '.') return player;

  return next;
}

export { move };