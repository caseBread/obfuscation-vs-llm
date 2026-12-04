export function move(row, player, delta) {
  if (delta !== -1 && delta !== 1) return row;

  const next = player + delta;
  if (row[next] === "#") return row;

  const beyond = next + delta;
  if (row[next] === "$" && row[beyond] !== " ") return row;

  const updated = row.split("");
  updated[player] = " ";
  updated[next] = row[next] === "$" ? "$" : "@";

  return updated.join("");
}