function move(row, player, delta) {
  const target = player + delta;

  if (row[target] === "#") {
    return { row, player };
  }

  if (row[target] === "$") {
    const beyond = target + delta;
    if (row[beyond] !== ".") {
      return { row, player };
    }

    const nextRow = row.slice();
    nextRow[target] = ".";
    nextRow[beyond] = "$";
    return { row: nextRow, player: target };
  }

  if (row[target] === ".") {
    return { row, player: target };
  }

  return { row, player };
}

export { move };