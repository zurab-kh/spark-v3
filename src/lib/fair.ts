// ===== Provably-fair система =====
// B = точка взрыва, вычисляется из HMAC-SHA256(serverSeed, clientSeed:nonce).
// Коммит (SHA-256 serverSeed) показывается ДО раунда — его нельзя подменить.

import { RTP, B_FLOOR, MULT_CAP } from './constants'

/** Uint8Array → lowercase hex */
function hex(b: Uint8Array): string {
  return Array.from(b).map(x => x.toString(16).padStart(2, '0')).join('')
}

/** n-байт криптослучайный hex */
export function rnd(n: number): string {
  const buf = new Uint8Array(n)
  crypto.getRandomValues(buf)
  return hex(buf)
}

/** SHA-256 → hex */
export async function sha256(s: string): Promise<string> {
  const data = new TextEncoder().encode(s)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return hex(new Uint8Array(buf))
}

/** HMAC-SHA256(key, message) → hex */
export async function hmac(key: string, message: string): Promise<string> {
  const keyData = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', keyData, new TextEncoder().encode(message))
  return hex(new Uint8Array(sig))
}

/**
 * deriveB — основная формула crash-точки.
 * u = первые 13 hex HMAC / 2^52 (равномерно в [0,1))
 * B = B_FLOOR + RTP/(1-u) - RTP  (хвост управляется RTP)
 */
export function deriveB(h: string): number {
  const E = Math.pow(2, 52)
  const x = parseInt(h.slice(0, 13), 16)
  const u = x / E
  let B = B_FLOOR + (RTP / (1 - u)) - RTP
  if (!isFinite(B) || B < B_FLOOR) B = B_FLOOR
  B = Math.min(B, MULT_CAP)
  return Math.max(B_FLOOR, Math.round(B * 100) / 100)
}
