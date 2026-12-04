function move(row, position, delta) {
  const target = position + delta;

  if (delta === 1 || delta === -1) {
    if (target < 0 || target >= row.length) return position;
    if (row[target] === "$" || row[target] === "#") return position;
    if (row[target] !== ".") return;
    return target;
  }

  return;
}

export { move };