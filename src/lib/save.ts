// ===== Save / Load (localStorage) =====

import { SAVE_KEY, SAVE_VER, START_BAL } from './constants'
import type { SaveData } from './types'

export function defaultSave(): SaveData {
  return {
    balance: START_BAL,
    wins: 0,
    losses: 0,
    draws: 0,
    streak: 0,
    longestStreak: 0,
    totalDuels: 0,
    totalPL: 0,
    history: [],
    clientSeed: 'player-' + Math.random().toString(36).slice(2, 8),
    nonce: 0,
  }
}

export function loadSave(): SaveData {
  const fallback = defaultSave()
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as { v?: number; s?: Partial<SaveData> }
    if (parsed.v !== SAVE_VER || !parsed.s || typeof parsed.s !== 'object') return fallback
    return { ...fallback, ...parsed.s } as SaveData
  } catch {
    return fallback
  }
}

export function saveSave(s: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: SAVE_VER, s }))
  } catch { /* quota / private mode — ignore */ }
}

export function wipeSave(): void {
  try { localStorage.removeItem(SAVE_KEY) } catch { /* noop */ }
}
