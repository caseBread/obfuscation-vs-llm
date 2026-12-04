function inBounds(row, column) {
  return row >= 0 && row < 15 && column >= 0 && column < 15;
}

function canPlay(board, row, column) {
  return inBounds(row, column) && board[row][column] === null;
}

function countRay(board, row, column, rowStep, columnStep, stone) {
  let count = 0;
  let nextRow = row + rowStep;
  let nextColumn = column + columnStep;

  while (inBounds(nextRow, nextColumn) && board[nextRow][nextColumn] === stone) {
    count++;
    nextRow += rowStep;
    nextColumn += columnStep;
  }

  return count;
}

function lineLength(board, row, column, rowStep, columnStep, stone) {
  return 1
    + countRay(board, row, column, rowStep, columnStep, stone)
    + countRay(board, row, column, -rowStep, -columnStep, stone);
}

function wins(board, row, column, stone) {
  if (lineLength(board, row, column, 0, 1, stone) >= 5) return true;
  if (lineLength(board, row, column, 1, 0, stone) >= 5) return true;
  if (lineLength(board, row, column, 1, 1, stone) >= 5) return true;
  if (lineLength(board, row, column, 1, -1, stone) >= 5) return true;
  if (!canPlay(board, row, column)) return false;
  if (stone === null) return true;
  return inBounds(row, column);
}

export { canPlay, countRay, inBounds, lineLength, wins };