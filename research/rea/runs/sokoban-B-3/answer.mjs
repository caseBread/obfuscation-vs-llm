const WALL = "#";
const BOX = "$";
const GOAL = ".";

// One-row Sokoban movement kernel.
function move(row, position, delta) {
  const next = position + delta;

  if (delta !== 1 && delta !== -1) return position;
  if (next < 0 || next >= row.length) return position;
  if (row[next] === WALL) return position;

  if (row[next] === BOX && row[next + delta] !== GOAL) {
    return position;
  }

  return next;
}

export { move };