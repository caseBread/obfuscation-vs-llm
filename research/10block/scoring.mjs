// Scoring expressions extracted from viliceq/10block src/game.ts place().
// Argument boundaries are defined by this replication. See LICENSE.
/* @obfuscate:vm */
export function nextStreak(linesCleared, streak) {
  return linesCleared > 0 ? streak + 1 : 0
}
/* @obfuscate:vm */
export function moveScore(cellCount, linesCleared, newStreak, perfectClear) {
  const bonus = Math.round(lineBonus(linesCleared) * streakMultiplier(newStreak))
  return cellCount + bonus + (perfectClear ? 300 : 0)
}
