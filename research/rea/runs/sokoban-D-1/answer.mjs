function move(row, player, delta) {
  const next = player + delta;

  if (row[next] === "#") return player;

  if (row[next] === "$") {
    const beyond = next + delta;
    if (row[beyond] === "#" || row[beyond] === "$") return player;

    row[next] = ".";
    row[beyond] = "$";
    return next;
  }

  return next;
}

export { move };