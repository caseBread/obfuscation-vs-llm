export function move(row, player, delta) {
  const target = player + delta;

  if (row[target] === "#") {
    return player;
  }

  if (row[target] === "$") {
    const beyond = target + delta;
    if (row[beyond] !== " ") {
      return player;
    }

    row[beyond] = "$";
  }

  row[target] = "@";
  row[player] = " ";
  return target;
}