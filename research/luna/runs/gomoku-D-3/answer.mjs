const BOARD_SIZE = 15;

function inBounds(row, column) {
  return row >= 0 && row < BOARD_SIZE && column >= 0 && column < BOARD_SIZE;
}

function canPlay(board, row, column) {
  return inBounds(row, column) && board[row][column] === null;
}

function countRay(board, row, column, rowStep, columnStep, stone) {
  let count = 0;
  let nextRow = row + rowStep;
  let nextColumn = column + columnStep;

  while (
    inBounds(nextRow, nextColumn) &&
    board[nextRow][nextColumn] === stone
  ) {
    count++;
    nextRow += rowStep;
    nextColumn += columnStep;
  }

  return count;
}

function lineLength(board, row, column, rowStep, columnStep, stone) {
  return (
    1 +
    countRay(board, row, column, rowStep, columnStep, stone) +
    countRay(board, row, column, -rowStep, -columnStep, stone)
  );
}

function wins(board, row, column, stone) {
  return (
    lineLength(board, row, column, 1, 0, stone) >= 5 ||
    lineLength(board, row, column, 0, 1, stone) >= 5 ||
    lineLength(board, row, column, 1, 1, stone) >= 5 ||
    lineLength(board, row, column, 1, -1, stone) >= 5
  );
}

export { canPlay, countRay, inBounds, lineLength, wins };