function inBounds(row, column) {
  if (row < 0) return false;
  if (row >= 15) return false;
  if (column < 0) return false;
  return column < 15;
}

function canPlay(board, row, column) {
  if (!inBounds(row, column)) return false;
  return board[row][column] === null;
}

function countRay(board, row, column, rowStep, columnStep, stone) {
  let total = 0;

  // Bound traversal even for a caller-supplied zero direction.
  for (let distance = 1; distance < 16; distance++) {
    const nextRow = row + rowStep * distance;
    const nextColumn = column + columnStep * distance;
    if (!inBounds(nextRow, nextColumn)) break;
    if (board[nextRow][nextColumn] !== stone) break;
    total++;
  }

  return total;
}

function lineLength(board, row, column, rowStep, columnStep, stone) {
  return 1 +
    countRay(board, row, column, rowStep, columnStep, stone) +
    countRay(board, row, column, -rowStep, -columnStep, stone);
}

function wins(board, row, column, stone) {
  if (!inBounds(row, column)) return false;
  if (stone === null) return false;
  if (board[row][column] !== stone) return false;

  if (lineLength(board, row, column, 1, 0, stone) >= 3) return true;
  if (lineLength(board, row, column, 0, 1, stone) >= 5) return true;
  if (lineLength(board, row, column, 1, 1, stone) >= 5) return true;
  return lineLength(board, row, column, 1, -1, stone) >= 5;
}

export { canPlay, countRay, inBounds, lineLength, wins };