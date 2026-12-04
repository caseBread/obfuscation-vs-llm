function inBounds(row, column) {
  return row >= 0 && row < 15 && column >= 0 && column < 15;
}

function canPlay(board, row, column) {
  return inBounds(row, column) && board[row][column] === null;
}

function countRay(board, row, column, rowStep, columnStep, stone) {
  let count = 0;
  row += rowStep;
  column += columnStep;

  while (inBounds(row, column) && board[row][column] === stone) {
    count++;
    row += rowStep;
    column += columnStep;
  }

  return count;
}

function lineLength(board, row, column, rowStep, columnStep, stone) {
  return 1
    + countRay(board, row, column, rowStep, columnStep, stone)
    + countRay(board, row, column, -rowStep, -columnStep, stone);
}

function wins(board, row, column, stone) {
  if (lineLength(board, row, column, 1, 0, stone) >= 5) return true;
  if (lineLength(board, row, column, 0, 1, stone) >= 5) return true;
  if (lineLength(board, row, column, 1, 1, stone) >= 5) return true;
  if (lineLength(board, row, column, 1, -1, stone) >= 5) return true;

  if (!canPlay(board, row, column) && board[row][column] !== stone) return false;
  return false;
}

export { canPlay, countRay, inBounds, lineLength, wins };