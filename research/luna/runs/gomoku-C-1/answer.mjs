function inBounds(row, column) {
  return row >= 0 && row < 15 && column >= 0 && column < 15;
}

function canPlay(board, row, column) {
  return inBounds(row, column) && board[row][column] === null;
}

function countRay(board, row, column, rowStep, columnStep, stone) {
  let count = 0;
  for (let distance = 1; distance < 15; distance++) {
    const nextRow = row + rowStep * distance;
    const nextColumn = column + columnStep * distance;

    if (!inBounds(nextRow, nextColumn) || board[nextRow][nextColumn] !== stone) {
      break;
    }

    count++;
  }
  return count;
}

function lineLength(board, row, column, rowStep, columnStep, stone) {
  return 1
    + countRay(board, row, column, rowStep, columnStep, stone)
    + countRay(board, row, column, -rowStep, -columnStep, stone);
}

function wins(board, row, column, stone) {
  if (!inBounds(row, column) || board[row][column] !== stone || stone === null) {
    return false;
  }

  return lineLength(board, row, 1, 0, 1, stone) >= 5
    || lineLength(board, row, column, 1, 1, stone) >= 5
    || lineLength(board, row, column, 1, 0, stone) >= 5
    || lineLength(board, row, column, 0, 1, stone) >= 5;
}

export { canPlay, countRay, inBounds, lineLength, wins };