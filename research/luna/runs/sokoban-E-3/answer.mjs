export function move(row, player, delta) {
  if (row == null) return undefined;

  if (row[player] === undefined) return undefined;

  const next = player + delta;
  if (next < 0 || next >= row.length) return undefined;

  const cell = row[next];

  if (cell === "#") return undefined;

  if (cell === "$") {
    const beyond = row[next + delta];
    if (beyond === "#" || beyond === "$") return undefined;
    row[player] = " ";
    row[next + delta] = "$";
    row[next] = " ";
    return next;
  }

  row[player] = " ";
  row[next] = "@";
  return next;
}