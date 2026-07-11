<script lang="ts">
  import { result, game, showScreen } from '../lib/store.svelte'
  import { startRound, leaveToMenu } from '../engine/round'
  import { fmtU } from '../lib/format'
  import { haptic } from '../lib/tg'

  const verdict = $derived(result.playerFried ? 'СГОРЕЛ' : 'ВЫЖИЛ')
  const vcol = $derived(result.playerFried ? 'var(--short)' : 'var(--safe)')
  const badge = $derived(result.playerFried ? '💥' : '⚡')
  const sub = $derived(
    result.playerFried
      ? 'Ты держал мяч в момент взрыва.'
      : result.streak > 2 ? `${result.streak} побед подряд!` : 'Соперник сгорел — банк твой.'
  )

  let displayAmt = $state(0)

  // count-up анимация суммы
  $effect(() => {
    displayAmt = 0
    const target = result.net
    const dur = 650
    const t0 = performance.now()
    let raf: number
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur)
      const eased = 1 - Math.pow(1 - p, 3)
      displayAmt = target * eased
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  })

  const amtStr = $derived(() => {
    const cur = displayAmt
    const sign = cur > 0 ? '+' : cur < 0 ? '−' : ''
    return sign + fmtU(Math.abs(cur))
  })

  function rematch() {
    haptic('medium')
    game.stake = game.uiStake
    showScreen('game')
    startRound()
  }
</script>

<div class="result {result.playerFried ? 'lose' : 'win'}">
  <div class="hero">
    <div class="badge">{badge}</div>
    <div class="verdict" style="color:{vcol};text-shadow:0 0 30px {vcol}">{verdict}</div>
    <div class="amt" style="color:{result.net >= 0 ? 'var(--safe)' : 'var(--short)'}">{amtStr()}</div>
    <p class="sub">{sub}</p>
  </div>

  <div class="meta">
    <div class="heat-chip"><span class="k">ВЗРЫВ</span><span class="v">{result.heat}</span><span class="u">HEAT</span></div>
  </div>

  <div class="actions">
    <button class="btn primary" onclick={rematch}>РЕВАНШ</button>
    <button class="btn ghost" onclick={leaveToMenu}>В ЛОББИ</button>
  </div>
</div>

<style>
  .result {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 20px; gap: 14px;
    background: rgba(5,5,7,.97);
  }
  .hero { padding: 20px 18px 16px; border-radius: 16px; margin-bottom: 14px; max-width: 360px; width: 100%; }
  .result.win .hero { background: linear-gradient(160deg, rgba(16,185,129,.14), rgba(8,8,10,.2)); border: 1px solid rgba(16,185,129,.28); }
  .result.lose .hero { background: linear-gradient(160deg, rgba(239,68,68,.14), rgba(8,8,10,.2)); border: 1px solid rgba(239,68,68,.32); }
  .badge { width: 48px; height: 48px; margin: 0 auto 8px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; background: rgba(16,185,129,.15); border: 1px solid rgba(16,185,129,.35); }
  .result.lose .badge { background: rgba(239,68,68,.15); border-color: rgba(239,68,68,.4); }
  .verdict { font-family: var(--display); font-size: clamp(40px, 11vw, 54px); font-weight: 700; line-height: 1; letter-spacing: 1px; }
  .amt { font-family: var(--mono); font-size: clamp(32px, 9vw, 42px); font-weight: 800; font-variant-numeric: tabular-nums; line-height: 1.1; margin: 8px 0 6px; }
  .sub { font-family: var(--mono); font-size: clamp(13px, 3.5vw, 14px); color: var(--mut); line-height: 1.45; margin: 0; }

  .meta { display: flex; flex-direction: column; align-items: center; gap: 10px; }
  .heat-chip { display: inline-flex; align-items: baseline; gap: 8px; padding: 10px 16px; border-radius: 12px; background: var(--panel); border: 1px solid var(--border); font-family: var(--mono); }
  .heat-chip .k { color: var(--mut); }
  .heat-chip .v { font-family: var(--display); font-size: 32px; font-weight: 700; color: var(--short); }
  .heat-chip .u { color: var(--spark); font-weight: 700; letter-spacing: .12em; font-size: 13px; }

  .actions { width: 100%; max-width: 360px; }
  .btn { width: 100%; padding: 16px; border-radius: 14px; cursor: pointer; font-family: var(--display); font-size: 24px; font-weight: 700; margin-bottom: 10px; transition: transform .12s; }
  .btn:active { transform: scale(.97); }
  .btn.primary { border: none; background: linear-gradient(135deg, var(--spark-bright), var(--spark), #c2410c); color: #fff; box-shadow: 0 8px 24px var(--spark-glow); }
  .btn.ghost { background: var(--panel2); border: 1px solid var(--border); color: var(--ink); }
</style>
