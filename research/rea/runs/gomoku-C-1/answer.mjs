function inBounds(r, c) {
  return r >= 0 && r < 15 && c >= 0 && c < 15;
}

function canPlay(board, r, c) {
  return inBounds(r, c) ? board[r][c] === null : false;
}

function countRay(board, r, c, dr, dc, stone) {
  let count = 0;
  let distance = 1;

  while (
    inBounds(r + dr * distance, c + dc * distance) &&
    board[r + dr * distance][c + dc * distance] === stone
  ) {
    count++;
    distance++;
  }

  return count;
}

function lineLength(board, r, c, dr, dc, stone) {
  return (
    1 +
    countRay(board, r, c, dr, dc, stone) +
    countRay(board, r, c, -dr, -dc, stone)
  );
}

function wins(board, r, c, stone) {
  if (!inBounds(r, c) || stone === null || board[r][c] !== stone) {
    return false;
  }

  return (
    lineLength(board, r, c, 1, 1, stone) >= 5 ||
    lineLength(board, r, c, 0, 1, stone) >= 5 ||
    lineLength(board, r, c, 1, 0, stone) >= 5 ||
    lineLength(board, r, c, 1, -1, stone) >= 5
  );
}

export { canPlay, countRay, inBounds, lineLength, wins };