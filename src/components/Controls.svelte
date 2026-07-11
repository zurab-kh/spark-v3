<script lang="ts">
  import { game } from '../lib/store.svelte'
  import { handlePass } from '../engine/gameLoop'

  // реактивные надписи кнопки
  const btnText = $derived(
    game.phase === 'idle' ? 'ГОТОВ?'
    : game.holder === 1
      ? game.lockout ? '⏳ ЗАРЯД' : 'ПЕРЕДАТЬ ⚡'
    : 'ОЖИДАНИЕ'
  )
  const btnSub = $derived(
    game.phase === 'idle' ? 'приготовься…'
    : game.holder === 1
      ? game.lockout ? 'мяч заряжается — держись' : `нагрев ${Math.floor(game.m * 100)}°`
    : 'мяч у соперника'
  )
  const disabled = $derived(game.phase !== 'running' || game.holder !== 1 || game.lockout)
  const btnClass = $derived(
    'pass-btn' + (game.holder === 1 && game.lockout ? ' cooldown-state' : '')
  )
</script>

<div class="controls">
  <button class={btnClass} {disabled} onclick={handlePass}>
    <span class="btn-text">{btnText}</span>
    <span class="btn-sub">{btnSub}</span>
  </button>
</div>

<style>
  .controls {
    flex: none; padding: var(--controls-pad-y) max(14px, env(safe-area-inset-right)) max(18px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left));
    background: rgba(6,8,16,0.9); backdrop-filter: blur(10px); z-index: 20; position: relative;
  }
  .pass-btn {
    width: 100%; height: var(--pass-h); border-radius: 18px; border: none; outline: none;
    background: linear-gradient(135deg, var(--spark-bright) 0%, var(--spark) 50%, #c2410c 100%);
    color: #fff; font-family: var(--display); font-size: var(--pass-font); font-weight: 700; letter-spacing: 2px;
    text-transform: uppercase; cursor: pointer; transition: transform .1s var(--ease-out), box-shadow .15s;
    box-shadow: 0 var(--pass-shadow) 0 #9a3412, 0 var(--pass-shadow) 28px var(--spark-glow), inset 0 1px 0 rgba(255,255,255,.25);
    display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1;
    position: relative; overflow: hidden;
  }
  .pass-btn:active { transform: translateY(var(--pass-shadow)); box-shadow: 0 0 0 #9a3412, 0 0 18px var(--spark-glow); }
  .pass-btn:disabled {
    background: var(--panel2); color: var(--dim); box-shadow: none; transform: translateY(0); cursor: not-allowed; border: 1px solid var(--border);
  }
  .pass-btn.cooldown-state { background: var(--panel2); color: var(--mut); box-shadow: none; border: 1px solid var(--border); }
  .btn-text { font-size: var(--pass-font); }
  .btn-sub { font-family: var(--mono); font-size: clamp(10px, 3vw, 13px); letter-spacing: 0; opacity: 0.85; margin-top: 4px; text-transform: none; }
</style>
