export function move(row, player, delta) {
  if (player < 0 || player >= row.length) return player;

  const target = player + delta;
  if (target < 0 || target >= row.length) return player;
  if (row[target] === "#") return player;

  if (row[target] === "$") {
    const beyond = target + delta;
    if (beyond < 0 || beyond >= row.length) return player;
    if (row[beyond] !== " " && row[beyond] !== ".") return player;

    row[beyond] = "$";
  }

  row[player] = " ";
  row[target] = row[target] === "$" ? "@" : "@";
  return target;
}