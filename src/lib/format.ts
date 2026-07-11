// ===== Форматирование =====

export const heatOf = (mult: number): number => Math.floor(mult * 100)

export function fmt(v: number): string {
  return Number.isInteger(v) ? String(v) : v.toFixed(2)
}

/** USDT с разделением (убирает .00 для целых) */
export function fmtU(v: number): string {
  if (Number.isInteger(v)) return String(v)
  return v.toFixed(2)
}
