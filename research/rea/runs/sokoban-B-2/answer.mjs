const wallTiles = "#";
const boxTiles = "$";
const goalTiles = ".";

// Move within a single row of a Sokoban board.
// Returns the current position when the move is invalid.
function move(row, position, delta) {
  if (delta !== 1 && delta !== -1) return position;

  const next = position + delta;
  if (next < 0 || next >= row.length) return position;
  if (row[next] === wallTiles) return position;

  if (row[next] === boxTiles && row[next + delta] !== goalTiles) {
    return position;
  }

  return next;
}

export { move };