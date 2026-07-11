<script lang="ts">
  import { game, volt } from '../lib/store.svelte'

  // реактивные производные
  const v = $derived(volt())
  const holderP1 = $derived(game.holder === 1)
  const sparkClass = $derived(`spark ${game.holder === 1 ? 'pos-1' : 'pos-2'} ${game.lockout ? 'locked' : ''}`)
  const heatColor = $derived(game.m > 3.0 ? 'var(--short)' : game.m > 1.8 ? 'var(--spark)' : '#fff')
  const glowPx = $derived(20 + Math.min(40, (game.m - 1) * 12))
</script>

<div class="arena">
  <!-- heat readout -->
  <div class="volt-container">
    <div class="volt-label">НАГРЕВ</div>
    <div class="volt" style="color:{heatColor}">{v}</div>
  </div>

  <!-- зоны -->
  <div class="zones">
    <div class="zone p1" class:active={holderP1}>
      <div class="zone-title">ТЫ</div>
      <div class="zone-charge">{game.youPasses === 0 ? '—' : game.youPasses + '×'}</div>
      <div class="zone-status">
        {#if game.phase === 'idle'}—
        {:else if holderP1}{game.lockout ? 'БЛОК' : 'ТВОЙ ХОД'}
        {:else}ЖДЁТ{/if}
      </div>
    </div>
    <div class="zone p2" class:active={!holderP1}>
      <div class="zone-title">СОПЕРНИК</div>
      <div class="zone-charge">{game.oppPasses === 0 ? '—' : game.oppPasses + '×'}</div>
      <div class="zone-status">
        {#if game.phase === 'idle'}—
        {:else if !holderP1}{game.lockout ? 'БЛОК' : 'ТВОЙ ХОД'}
        {:else}ЖДЁТ{/if}
      </div>
    </div>
  </div>

  <!-- мяч -->
  <div class="wire-track">
    <div class={sparkClass} style="filter:drop-shadow(0 0 {glowPx}px {game.m > 3.0 ? 'var(--short-glow)' : 'var(--spark-glow)'})">
      <span class="spark-emoji">⚡</span>
    </div>
  </div>
</div>

<style>
  .arena {
    flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column;
    overflow: hidden; border-bottom: 1px solid var(--border);
    background:
      radial-gradient(ellipse 75% 50% at 50% 60%, rgba(255,107,26,.05) 0%, transparent 60%),
      linear-gradient(180deg, #0a0e16 0%, #060810 55%, #080a12 100%);
  }
  .arena::after {
    content: ''; position: absolute; top: var(--wire-top); left: 8%; right: 8%; height: 2px;
    transform: translateY(-50%);
    background: linear-gradient(90deg, transparent, var(--border2), rgba(255,107,26,.4), var(--border2), transparent);
    box-shadow: 0 0 16px rgba(255,107,26,.25); z-index: 5; pointer-events: none;
  }

  .volt-container {
    position: absolute; top: clamp(8px, 2vh, 16px); left: 50%; transform: translateX(-50%);
    background: rgba(6,8,16,0.72); padding: clamp(5px, 1.2vh, 8px) clamp(16px, 4.5vw, 26px); border-radius: 20px;
    border: 1px solid rgba(255,255,255,0.1); text-align: center; z-index: 15;
    backdrop-filter: blur(14px); box-shadow: 0 4px 24px rgba(0,0,0,.5);
  }
  .volt { font-family: var(--display); font-size: var(--heat-font); font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; transition: color .12s; }
  .volt-label { font-family: var(--mono); font-size: 10px; color: var(--mut); letter-spacing: 1.8px; text-transform: uppercase; }

  .zones { display: flex; flex: 1; width: 100%; position: relative; z-index: 2; }
  .zone {
    flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
    padding-top: var(--zone-pad-top); transition: background .35s var(--ease-out);
  }
  .p1 { border-right: 1px solid rgba(255,255,255,0.04); }
  .zone.active { background: radial-gradient(circle at 50% 35%, rgba(255,107,26,0.16) 0%, transparent 65%); }
  .zone-title {
    font-family: 'Inter', sans-serif; font-size: 11px; color: var(--dim); text-transform: uppercase;
    font-weight: 800; letter-spacing: 2.5px; padding: 3px 12px; border-radius: 999px;
    border: 1px solid var(--border); background: rgba(6,8,16,.6);
  }
  .zone.active .zone-title { color: var(--spark-bright); border-color: rgba(255,107,26,.3); }
  .zone-charge { font-family: var(--mono); font-size: var(--zone-charge-font); color: var(--mut); font-weight: 800; margin-top: 8px; line-height: 1; font-variant-numeric: tabular-nums; }
  .zone.active .zone-charge { color: var(--spark-2); }
  .zone-status { font-family: var(--display); font-size: var(--zone-status-font); color: var(--safe); line-height: 1; margin-top: clamp(6px, 1.5vh, 10px); transition: color .25s; font-weight: 700; }
  .zone.active .zone-status { color: var(--spark-bright); text-shadow: 0 0 20px var(--spark-glow); }

  .wire-track { position: absolute; top: var(--wire-top); left: 0; right: 0; height: var(--wire-h); transform: translateY(-50%); pointer-events: none; z-index: 10; }
  .spark {
    width: var(--spark-size); height: var(--spark-size); border-radius: 50%;
    background: radial-gradient(circle at 32% 30%, #fff 0%, var(--spark-2) 38%, var(--spark) 70%, #7c2d12 100%);
    box-shadow: 0 0 35px var(--spark-glow), inset 0 0 18px #fed7aa;
    position: absolute; top: 17px;
    transition: left .18s var(--ease-spring), filter .15s;
    display: flex; align-items: center; justify-content: center;
    animation: sparkIdle 2.4s ease-in-out infinite;
  }
  .spark.locked {
    background: radial-gradient(circle at 32% 30%, #fff 0%, var(--short) 42%, #7f1d1d 100%);
    box-shadow: 0 0 42px var(--short-glow), inset 0 0 18px #fecaca;
    animation: pulseLock .5s infinite alternate;
  }
  .spark-emoji { font-size: calc(var(--spark-size) * 0.4); }
  @keyframes sparkIdle { 0%,100%{transform:scale(1)} 50%{transform:scale(1.04)} }
  @keyframes pulseLock { from { transform: scale(0.97); } to { transform: scale(1.03); } }
  .pos-1 { left: calc(25% - var(--spark-half)); }
  .pos-2 { left: calc(75% - var(--spark-half)); }
</style>
