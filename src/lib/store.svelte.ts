// ===== Центральный реактивный стейт (Svelte 5 runes) =====

import type { Phase, Mode, Role, Screen, SaveData, RoundSeeds, AIPersona } from './types'
import type { AIState } from './ai'
import { loadSave, saveSave } from './save'
import { STAKES, START_BAL } from './constants'

// --- Save (persistent) ---
export const S = $state<SaveData>(loadSave())

export function save(): void {
  saveSave(S)
}

// --- Screen state machine ---
export const screen = $state<{ current: Screen }>({ current: 'intro' })

export function showScreen(s: Screen | null): void {
  screen.current = (s ?? 'game') as Screen
}

// --- Round / game state ---
export const game = $state({
  phase: 'idle' as Phase,
  mode: 'ai' as Mode,
  role: 'solo' as Role,
  m: 1.00,
  B: 2,
  holder: 1,           // 1 = ты, 2 = соперник
  youPasses: 0,
  oppPasses: 0,
  stake: 50,
  uiStake: 50,
  rivalName: '',
  lockout: false,
  lockoutEnd: 0,
  seeds: null as RoundSeeds | null,
})

// AI state (не реактивное — обновляется в gameLoop)
export const ai: AIState = {
  persona: 'balanced' as AIPersona,
  target: 0,
  reactAt: 0,
  blunder: false,
}

// --- Derived helpers ---
export function volt(): number {
  return Math.floor(game.m * 100)
}

// --- Результат раунда (для Result.svelte) ---
export const result = $state<{ net: number; playerFried: boolean; heat: number; streak: number }>({
  net: 0,
  playerFried: false,
  heat: 0,
  streak: 0,
})

// --- Матчмейкинг state ---
export const match = $state({
  active: false,
  title: 'Поиск соперника',
  meta: '',
  seconds: 0,
})

/** Баланс с цветом */
export function balanceColor(): string {
  return S.balance >= START_BAL ? 'var(--safe)' : 'var(--spark)'
}

/** Может ли игрок позволить себе выбранную ставку */
export function canAffordStake(): boolean {
  return S.balance >= game.uiStake
}

/** Установка ставки (из chips) */
export function setStake(s: number): void {
  if (s > S.balance) return
  game.uiStake = s
}

/** Доступные ставки с пометкой disabled */
export function availableStakes(): { value: number; disabled: boolean; selected: boolean }[] {
  return STAKES.map(s => ({
    value: s,
    disabled: s > S.balance,
    selected: s === game.uiStake,
  }))
}
