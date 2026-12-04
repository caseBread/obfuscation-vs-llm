const wall = ["#", "$", "."];

function move(row, position, delta) {
  const next = position + delta;

  if (delta !== 1 && delta !== -1) return position;
  if (next < 0 || next >= row.length) return position;
  if (row[next] === wall[0]) return position;

  if (row[next] === wall[1] && row[next + delta] !== wall[2]) {
    return position;
  }

  return next;
}

export { move };