function inBounds(r, c) {
  return r >= 0 && r < 15 && c >= 0 && c < 15;
}

function canPlay(board, r, c) {
  return inBounds(r, c) && board[r][c] === null;
}

function countRay(board, r, c, dr, dc, stone) {
  let total = 0;

  // Bound traversal even for a caller-supplied zero direction.
  for (let i = 1; i < 15; i++) {
    const row = r + dr * i;
    const column = c + dc * i;

    if (!inBounds(row, column)) break;
    if (board[row][column] !== stone) break;
    total++;
  }

  return total;
}

function lineLength(board, r, c, dr, dc, stone) {
  return 1
    + countRay(board, r, c, dr, dc, stone)
    + countRay(board, r, c, -dr, -dc, stone);
}

function wins(board, r, c, stone) {
  if (!inBounds(r, c)) return false;
  if (stone === null) return false;
  if (board[r][c] !== stone) return false;

  if (lineLength(board, r, c, 1, 0, stone) >= 5) return true;
  if (lineLength(board, r, c, 0, 1, stone) >= 5) return true;
  if (lineLength(board, r, c, 1, 1, stone) >= 5) return true;
  return lineLength(board, r, c, 1, -1, stone) >= 5;
}

export { canPlay, countRay, inBounds, lineLength, wins };