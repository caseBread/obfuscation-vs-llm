function move(row, player, delta) {
  if (delta !== -1 && delta !== 1) return player;

  const target = player + delta;

  if (row[target] === "#") return player;

  if (row[target] === "$") {
    const beyond = target + delta;
    if (beyond < 0 || beyond >= row.length || row[beyond] !== ".") {
      return player;
    }
  }

  return target;
}

export { move };