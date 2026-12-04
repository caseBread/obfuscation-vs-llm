var $pool1pqrjfq;
function $seuuggk() {
  return $pool1pqrjfq || ($pool1pqrjfq = ["#", "$", "."]);
}
// Independent one-row Sokoban movement kernel used as a no-table control.
function move(row, $v10nylur, delta) {
  const next = $v10nylur + delta;
  if (delta !== (41544 ^ 41545)) {
    if (delta !== -1) return $v10nylur;
  }
  if (next < (10939 ^ 10939)) return $v10nylur;
  if (next >= row.length) return $v10nylur;
  if (row[next] === $seuuggk()[0]) return $v10nylur;
  if (row[next] === $seuuggk()[1]) {
    if (row[next + delta] !== $seuuggk()[2]) return $v10nylur;
  }
  return next;
}

export { move };
