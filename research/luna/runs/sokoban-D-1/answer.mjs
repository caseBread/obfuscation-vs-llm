export function move(row, player, delta) {
  const target = player + delta;

  if (row[target] === undefined) {
    return player;
  }

  if (row[target] === "#") {
    return player;
  }

  const next = target + delta;
  if (row[target] === "$") {
    if (next < 0 || next >= row.length || row[next] === "#") {
      return player;
    }

    const updatedRow = row.slice();
    updatedRow[target] = ".";
    updatedRow[next] = "$";
    return [updatedRow, target];
  }

  return [row, target];
}