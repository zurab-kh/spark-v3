// ===== AI соперник =====

import { AI_PERSONAS, AI_BLUNDER_CHANCE, rint } from './constants'
import type { AIPersona } from './types'

export interface AIState {
  persona: AIPersona
  target: number   // m, при которой AI планирует пасовать
  reactAt: number  // timestamp, когда AI может действовать
  blunder: boolean // если true — AI «промахнётся» и сгорит
}

export function pickAIPersona(): AIPersona {
  const roll = Math.random()
  if (roll < 0.48) return 'timid'
  if (roll < 0.88) return 'balanced'
  return 'degen'
}

/** Рассчитать цель AI для текущего раунда */
export function setAITarget(ai: AIState, m: number, B: number): void {
  ai.blunder = Math.random() < AI_BLUNDER_CHANCE

  if (ai.blunder) {
    ai.target = B + 1  // всегда промахнётся → фрай
    ai.reactAt = performance.now() + rint(600, 1800)
    return
  }

  const [lo, hi] = AI_PERSONAS[ai.persona]
  let t = lo + Math.random() * (hi - lo)
  const ceiling = B - 0.14 - Math.random() * 0.18
  const floor = m + 0.10 + Math.random() * 0.12
  ai.target = Math.min(ceiling, Math.max(t, floor))
  if (ai.target <= m) ai.target = m + 0.10 + Math.random() * 0.25
  ai.reactAt = performance.now() + rint(520, 1380)
}
