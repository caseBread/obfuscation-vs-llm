const BOARD_SIZE = 15;
const WIN_LENGTH = 5;

function inBounds(row, column) {
  return row >= 0 && row < BOARD_SIZE && column >= 0 && column < BOARD_SIZE;
}

function canPlay(board, row, column) {
  return inBounds(row, column) && board[row][column] === null;
}

function countRay(board, row, column, rowDirection, columnDirection, stone) {
  let count = 0;

  // The limit also prevents an infinite loop for a zero direction.
  for (let distance = 1; distance < BOARD_SIZE; distance++) {
    const nextRow = row + rowDirection * distance;
    const nextColumn = column + columnDirection * distance;

    if (!inBounds(nextRow, nextColumn)) break;
    if (board[nextRow][nextColumn] !== stone) break;
    count++;
  }

  return count;
}

function lineLength(board, row, column, rowDirection, columnDirection, stone) {
  return (
    1 +
    countRay(board, row, column, rowDirection, columnDirection, stone) +
    countRay(board, row, column, -rowDirection, -columnDirection, stone)
  );
}

function wins(board, row, column, stone) {
  if (!inBounds(row, column)) return false;
  if (stone === null || board[row][column] !== stone) return false;

  if (lineLength(board, row, column, 1, 0, stone) >= WIN_LENGTH) return true;
  if (lineLength(board, row, column, 0, 1, stone) >= WIN_LENGTH) return true;
  if (lineLength(board, row, column, 1, 1, stone) >= WIN_LENGTH) return true;

  return lineLength(board, row, column, 1, -1, stone) >= WIN_LENGTH;
}

export { canPlay, countRay, inBounds, lineLength, wins };