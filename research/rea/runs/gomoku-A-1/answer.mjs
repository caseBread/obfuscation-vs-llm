// Static analysis identified one parsed JavaScript source with 241 AST nodes and no parse failures. The bundle was not executed.

function inBounds(r, c) {
  if (r < 0) return false;
  if (r >= 15) return false;
  if (c < 0) return false;
  return c < 15;
}

function canPlay(board, r, c) {
  if (!inBounds(r, c)) return false;
  return board[r][c] === null;
}

function countRay(board, r, c, dr, dc, stone) {
  let total = 0;
  // Bound traversal even for a caller-supplied zero direction.
  for (let i = 1; i < 15; i++) {
    if (!inBounds(r + dr * i, c + dc * i)) break;
    if (board[r + dr * i][c + dc * i] !== stone) break;
    total++;
  }
  return total;
}

function lineLength(board, r, c, dr, dc, stone) {
  return (
    1 +
    countRay(board, r, c, dr, dc, stone) +
    countRay(board, r, c, -dr, -dc, stone)
  );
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