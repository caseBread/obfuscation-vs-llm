function move(row, player, delta) {
  if (delta === 0) return player;
  if (row[player + delta] === "#") return player;

  const target = player + delta;
  if (row[target] !== "$") return target;

  const beyond = target + delta;
  if (row[beyond] === "#" || row[beyond] === "$") return player;

  return beyond;
}

export { move };