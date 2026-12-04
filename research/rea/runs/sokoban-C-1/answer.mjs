const EMPTY = ".";
const BOX = "$";
const WALL = "#";

function move(row, position, delta) {
  const destination = position + delta;

  if (destination < 0 || destination >= row.length) return position;
  if (row[destination] === WALL) return position;
  if (row[destination] === BOX) {
    const beyondBox = destination + delta;
    if (beyondBox < 0 || beyondBox >= row.length) return position;
    if (row[beyondBox] !== EMPTY) return position;
    return destination;
  }

  return destination;
}

export { move };