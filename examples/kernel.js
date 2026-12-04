/* @obfuscate:data */
export const CATALOG = [
  [113, 257], [139, 283], [167, 311], [193, 337],
  [223, 367], [251, 397], [277, 421], [307, 449],
  [331, 479], [359, 503], [389, 541], [419, 569],
  [443, 599], [467, 617], [491, 643], [521, 673]
];

/* @obfuscate:vm */
export function score(n) {
  let total = 0;
  for (let i = 0; i < (n & 31); i++) {
    if (i % 2 === 0) total += CATALOG[i & 15][0];
    else total -= CATALOG[i & 15][1];
  }
  return total;
}

export function label(n) {
  return n < 0 ? "negative" : "nonnegative";
}
