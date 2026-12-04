function inBounds(r, c) {
  return r >= 0 && r < 15 && c >= 0 && c < 15;
}

function canPlay(board, r, c) {
  return inBounds(r, c) && board[r][c] === null;
}

function countRay(board, r, c, dr, dc, stone) {
  let count = 0;
  r += dr;
  c += dc;

  while (inBounds(r, c) && board[r][c] === stone) {
    count++;
    r += dr;
    c += dc;
  }

  return count;
}

function lineLength(board, r, c, dr, dc, stone) {
  return 1
    + countRay(board, r, c, dr, dc, stone)
    + countRay(board, r, c, -dr, -dc, stone);
}

function wins(board, r, c, stone) {
  if (
    lineLength(board, r, c, 0, 1, stone) >= 5 ||
    lineLength(board, r, c, 1, 0, stone) >= 5 ||
    lineLength(board, r, c, 1, 1, stone) >= 5 ||
    lineLength(board, r, c, 1, -1, stone) >= 5
  ) {
    return true;
  }

  if (!inBounds(r, c) || board[r][c] !== stone) {
    return false;
  }

  return (
    lineLength(board, r, c, 0, 1, stone) >= 5 ||
    lineLength(board, r, c, 1, 0, stone) >= 5
  );
}

export { canPlay, countRay, inBounds, lineLength, wins };