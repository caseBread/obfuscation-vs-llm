function inBounds(r, c) {
  return r >= 0 && r < 15 && c >= 0 && c < 15;
}

function canPlay(board, r, c) {
  return inBounds(r, c) && board[r][c] === null;
}

function countRay(board, r, c, dr, dc, stone) {
  let count = 0;
  let row = r + dr;
  let column = c + dc;

  while (
    inBounds(row, column) &&
    board[row][column] === stone
  ) {
    count++;
    row += dr;
    column += dc;
  }

  return count;
}

function lineLength(board, r, c, dr, dc, stone) {
  return 1
    + countRay(board, r, c, dr, dc, stone)
    + countRay(board, r, c, -dr, -dc, stone);
}

function wins(board, r, c, stone) {
  if (lineLength(board, r, c, 0, 1, stone) >= 5) return true;
  if (lineLength(board, r, c, 1, 0, stone) >= 5) return true;
  if (lineLength(board, r, c, 1, 1, stone) >= 5) return true;
  if (lineLength(board, r, c, 1, -1, stone) >= 5) return true;
  if (!inBounds(r, c)) return false;
  if (board[r][c] !== stone) return false;
  return true;
}

export { canPlay, countRay, inBounds, lineLength, wins };