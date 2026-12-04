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
  if (!inBounds(r, c) || board[r][c] !== stone) {
    return false;
  }

  const directions = [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ];

  return directions.some(([dr, dc]) =>
    lineLength(board, r, c, dr, dc, stone) >= 5
  );
}

export { canPlay, countRay, inBounds, lineLength, wins };