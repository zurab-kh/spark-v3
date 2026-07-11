<script lang="ts">
  import { match, game, showScreen } from '../lib/store.svelte'
  import { startRound } from '../engine/round'
  import { rint, pick, MATCH_MIN_MS, MATCH_MAX_MS, RIVALS } from '../lib/constants'

  let timer: ReturnType<typeof setInterval> | null = null
  let timeout: ReturnType<typeof setTimeout> | null = null
  let startedAt = 0

  export function startMatchmaking(): void {
    match.active = true
    match.title = 'Поиск соперника'
    match.meta = `Ставка ${game.uiStake} USDT · банк ${game.uiStake * 2}`
    match.seconds = 0
    startedAt = Date.now()
    showScreen('match')

    timer = setInterval(() => {
      const s = Math.floor((Date.now() - startedAt) / 1000)
      match.seconds = s
    }, 250)

    const delay = rint(MATCH_MIN_MS, MATCH_MAX_MS)
    timeout = setTimeout(() => {
      clearTimers()
      const opp = pick(RIVALS)
      game.rivalName = opp
      match.title = `Соперник: @${opp}`
      setTimeout(() => {
        game.role = 'solo'
        game.stake = game.uiStake
        game.rivalName = opp
        showScreen('game')
        startRound()
      }, 650)
    }, delay)
  }

  export function cancelMatchmaking(): void {
    clearTimers()
    match.active = false
    showScreen('menu')
  }

  function clearTimers(): void {
    if (timer) { clearInterval(timer); timer = null }
    if (timeout) { clearTimeout(timeout); timeout = null }
  }

  const timeStr = $derived(() => {
    const m = Math.floor(match.seconds / 60)
    const s = match.seconds % 60
    return `${m}:${String(s).padStart(2, '0')}`
  })
</script>

<div class="match">
  <div class="radar">
    <div class="ring"></div>
    <div class="ring r2"></div>
    <div class="core">⚡</div>
  </div>
  <div class="title">{match.title}<span class="dots"></span></div>
  <div class="meta">{match.meta}</div>
  <div class="timer">{timeStr()}</div>
  <button class="cancel" onclick={cancelMatchmaking}>ОТМЕНА</button>
</div>

<style>
  .match {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 20px;
    background: rgba(5,5,7,.97);
  }
  .radar { position: relative; width: 120px; height: 120px; margin-bottom: 24px; display: flex; align-items: center; justify-content: center; }
  .core {
    width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 26px; z-index: 2;
    background: radial-gradient(circle at 35% 32%, #fff, var(--spark-2) 38%, var(--spark) 70%, #7c2d12);
    box-shadow: 0 0 30px var(--spark-glow), 0 0 60px rgba(255,107,26,.2);
    animation: radarCore 1.6s ease-in-out infinite;
  }
  @keyframes radarCore { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
  .ring { position: absolute; inset: 0; border-radius: 50%; border: 2px solid var(--spark); animation: radarPulse 2s ease-out infinite; }
  .ring.r2 { animation-delay: 1s; }
  @keyframes radarPulse { 0%{opacity:.6;transform:scale(.4)} 100%{opacity:0;transform:scale(1.15)} }
  .title { font-family: var(--display); font-size: clamp(24px, 6.5vw, 30px); color: var(--ink); margin-bottom: 10px; font-weight: 700; }
  .meta { font-family: var(--mono); font-size: 13px; color: var(--mut); margin-bottom: 4px; }
  .timer { font-family: var(--mono); font-size: 18px; color: var(--spark); margin-bottom: 24px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .cancel {
    padding: 14px 40px; border-radius: 14px; cursor: pointer;
    background: var(--panel2); border: 1px solid var(--border); color: var(--ink);
    font-family: var(--display); font-size: 22px; font-weight: 700;
  }
  .cancel:active { transform: scale(.97); }
</style>
