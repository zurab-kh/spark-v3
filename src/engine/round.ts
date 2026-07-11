// ===== Жизненный цикл раунда =====

import { game, ai, S, save, showScreen, result } from '../lib/store.svelte'
import { RAKE, B_FLOOR, pick, rint, RIVALS } from '../lib/constants'
import { deriveB, sha256, hmac, rnd } from '../lib/fair'
import { initAudio, playShort, playWin, playLose } from '../lib/audio'
import { haptic } from '../lib/tg'
import { pickAIPersona, setAITarget } from '../lib/ai'
import { startGameLoop, stopGameLoop, applyLockout } from './gameLoop'
import { fmt } from '../lib/format'
import type { RoundResult, RoundSeeds } from '../lib/types'

let countdownEl: HTMLElement | null = null

/** Старт раунда (solo) */
export async function startRound(): Promise<void> {
  if (S.balance < game.stake) return

  initAudio()

  // provably-fair сиды
  S.nonce++
  const serverSeed = rnd(18)
  const commit = await sha256(serverSeed)
  const h = await hmac(serverSeed, `${S.clientSeed}:${S.nonce}`)
  const B = deriveB(h)
  game.seeds = { serverSeed, commit, clientSeed: S.clientSeed, nonce: S.nonce, B }
  save()

  // сброс состояния
  game.m = 1.00
  game.youPasses = 0
  game.oppPasses = 0
  game.B = B
  game.holder = Math.random() > 0.5 ? 1 : 2

  // AI
  if (game.role === 'solo') {
    ai.persona = pickAIPersona()
    if (!game.rivalName || game.rivalName === 'Rival') game.rivalName = pick(RIVALS)
  }

  // если AI держит первым — цель
  if (game.role === 'solo' && game.holder === 2) {
    setAITarget(ai, game.m, B)
  }

  // отсчёт
  await runCountdown()

  // старт игры
  beginPlay()
}

/** Отсчёт 3-2-1-GO */
async function runCountdown(): Promise<void> {
  countdownEl = document.getElementById('countdown')
  for (let n = 3; n > 0; n--) {
    showCountdownStep(String(n), 'приготовься')
    await sleep(700)
  }
  showCountdownStep('GO', 'держи мяч')
  await sleep(450)
  hideCountdown()
}

function showCountdownStep(num: string, sub: string): void {
  if (!countdownEl) countdownEl = document.getElementById('countdown')
  if (!countdownEl) return
  countdownEl.classList.add('on')
  const numEl = countdownEl.querySelector('.cd-num') as HTMLElement
  const subEl = countdownEl.querySelector('.cd-sub') as HTMLElement
  if (numEl) {
    numEl.textContent = num
    numEl.className = 'cd-num' + (num === 'GO' ? ' go' : '')
  }
  if (subEl) subEl.textContent = sub
}

function hideCountdown(): void {
  countdownEl?.classList.remove('on')
}

/** Начало игры — списание ставки */
export function beginPlay(): void {
  if (S.balance < game.stake) return
  S.balance -= game.stake
  save()

  game.phase = 'running'
  game.m = 1.00
  haptic('light')

  applyLockout()
  startGameLoop()
}

/** Взрыв */
export function handleShort(): void {
  if (game.phase === 'resolving') return  // anti-double-resolve
  game.phase = 'resolving'
  haptic(game.holder === 1 ? 'error' : 'success')
  playShort()
  stopGameLoop()

  setTimeout(resolveRound, 1500)
}

/** Разрешение раунда — расчёт выигрыша */
export function resolveRound(): void {
  if (game.phase !== 'resolving') return

  const playerFried = game.holder === 1
  const pot = game.stake * 2
  const winShare = pot * (1 - RAKE)
  let net: number

  if (!playerFried) {
    S.balance += winShare
    net = winShare - game.stake
    S.wins++
    S.streak++
    S.totalPL += net
    if (S.streak > S.longestStreak) S.longestStreak = S.streak
  } else {
    net = -game.stake
    S.losses++
    S.streak = 0
    S.totalPL -= game.stake
  }

  S.totalDuels++
  S.history.unshift({
    t: Date.now(),
    stake: game.stake,
    res: playerFried ? 0 : 1,
    net,
    opp: game.rivalName,
    b: game.B,
  })
  if (S.history.length > 12) S.history.length = 12
  save()

  // звук
  if (net > 0) playWin()
  else if (net < 0) playLose()

  // результат в store
  result.net = net
  result.playerFried = playerFried
  result.heat = Math.floor(game.B * 100)
  result.streak = S.streak

  game.phase = 'idle'
  showScreen('result')
}

function sleep(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms))
}

/** Сброс к лобби */
export function leaveToMenu(): void {
  stopGameLoop()
  game.phase = 'idle'
  game.role = 'solo'
  game.mode = 'ai'
  showScreen('menu')
}

/** Сгенерировать имя соперника для матчмейкинга */
export function pickRivalName(): string {
  return pick(RIVALS)
}
