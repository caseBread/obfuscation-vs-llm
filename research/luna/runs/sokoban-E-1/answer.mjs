function move(row, player, delta) {
  const length = row.length;

  if (player < 0 || player >= length || row[player] === "#") {
    return false;
  }

  const target = player + delta;
  if (target < 0 || target >= length || row[target] === "#") {
    return false;
  }

  if (row[target] === "$") {
    const beyond = target + delta;
    if (beyond < 0 || beyond >= length || row[beyond] === "#" || row[beyond] === "$") {
      return false;
    }
    row[beyond] = "$";
  }

  row[target] = row[player];
  row[player] = ".";
  return true;
}

export { move };