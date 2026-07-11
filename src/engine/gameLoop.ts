// ===== Игровой цикл (rAF) =====

import { game, ai, S, save } from '../lib/store.svelte'
import { growthK } from '../lib/constants'
import { playTick, playSpark } from '../lib/audio'
import { haptic } from '../lib/tg'
import { setAITarget } from '../lib/ai'
import { handleShort } from './round'

let rafId: number | null = null
let lastTime = 0

/** Запуск цикла */
export function startGameLoop(): void {
  lastTime = performance.now()
  if (rafId) cancelAnimationFrame(rafId)
  rafId = requestAnimationFrame(gameLoop)
}

/** Остановка цикла */
export function stopGameLoop(): void {
  if (rafId) { cancelAnimationFrame(rafId); rafId = null }
}

/** Проверка/снятие блокировки */
function tickLockout(now: number): void {
  if (game.lockout && now >= game.lockoutEnd) {
    game.lockout = false
  }
}

/** Основной цикл — рост нагрева, AI, детект взрыва */
function gameLoop(now: number): void {
  if (game.phase !== 'running') return

  tickLockout(now)
  const dt = Math.min(50, now - lastTime)
  lastTime = now

  // рост нагрева (экспоненциальный)
  const k = growthK(game.m)
  game.m *= Math.exp(k * dt)

  // вероятностный тик-звук (чаще при высоком нагреве)
  if (Math.random() < 0.04 * game.m) playTick(game.m)

  // AI пасует, если держатель = соперник
  if (game.role === 'solo' && game.holder === 2 && !game.lockout && !ai.blunder && game.m >= ai.target && now >= ai.reactAt) {
    game.oppPasses++
    playSpark()
    game.holder = 1
    applyLockout()
    setAITarget(ai, game.m, game.B)
  }

  // детект взрыва
  if (game.m >= game.B) {
    game.m = game.B
    handleShort()
    return
  }

  rafId = requestAnimationFrame(gameLoop)
}

/** Установка блокировки после получения мяча */
export function applyLockout(): void {
  game.lockout = true
  game.lockoutEnd = performance.now() + 500 // COOLDOWN_MS
  haptic('light')
}

/** Обработчик паса игрока */
export function handlePass(): void {
  if (game.phase !== 'running' || game.holder !== 1 || game.lockout) return
  game.youPasses++
  playSpark()
  haptic('medium')
  game.holder = 2
  applyLockout()
  if (game.role === 'solo') setAITarget(ai, game.m, game.B)
}
