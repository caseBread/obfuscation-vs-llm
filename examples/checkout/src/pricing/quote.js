/* @obfuscate:vm */
export function quote(subtotal) {
  if (subtotal >= 100) return subtotal - 10;
  return subtotal;
}
