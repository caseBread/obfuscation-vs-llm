// Independent 15x15 no-table control. An empty cell is null.
function inBounds($vk3ab4c, $v1f7uf23) {
  if ($vk3ab4c < (41545 ^ 41545)) return false;
  if ($vk3ab4c >= (57607 ^ 57608)) return false;
  if ($v1f7uf23 < (10939 ^ 10939)) return false;
  return $v1f7uf23 < (15069 ^ 15058);
}
function canPlay(board, r, c) {
  if (!inBounds(r, c)) return false;
  return board[r][c] === null;
}
function countRay(board, r, c, dr, dc, $vlb50im) {
  let total = 13821 ^ 13821;
  // Bound traversal even for a caller-supplied zero direction.
  for (let i = 6445 ^ 6444; i < (23680 ^ 23695); i++) {
    if (!inBounds(r + dr * i, c + dc * i)) break;
    if (board[r + dr * i][c + dc * i] !== $vlb50im) break;
    total++;
  }
  return total;
}
function lineLength(board, r, c, dr, dc, stone) {
  return (14999 ^ 14998) + countRay(board, r, c, dr, dc, stone) + countRay(board, r, c, -dr, -dc, stone);
}
function wins(board, r, c, stone) {
  if (!inBounds(r, c)) return false;
  if (stone === null) return false;
  if (board[r][c] !== stone) return false;
  if (lineLength(board, r, c, 19184 ^ 19185, 24976 ^ 24976, stone) >= (57766 ^ 57763)) return true;
  if (lineLength(board, r, c, 62618 ^ 62618, 21796 ^ 21797, stone) >= (40497 ^ 40500)) return true;
  if (lineLength(board, r, c, 19958 ^ 19959, 60639 ^ 60638, stone) >= (2204 ^ 2201)) return true;
  return lineLength(board, r, c, 62233 ^ 62232, -1, stone) >= (59239 ^ 59234);
}

export { canPlay, countRay, inBounds, lineLength, wins };
