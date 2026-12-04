export function move(row, player, delta) {
  const target = player + delta;

  if (target < 0 || target >= row.length) {
    return { row, player, moved: false };
  }

  if (row[target] === "#") {
    return { row, player, moved: false };
  }

  if (row[target] === "$") {
    const boxDestination = target + delta;
    if (
      boxDestination < 0 ||
      boxDestination >= row.length ||
      row[boxDestination] === "#" ||
      row[boxDestination] === "$"
    ) {
      return { row, player, moved: false };
    }

    const nextRow = [...row];
    nextRow[target] = ".";
    nextRow[boxDestination] = "$";
    return { row: nextRow, player: target, moved: true };
  }

  return { row, player: target, moved: true };
}