<script lang="ts">
  import { S, game, availableStakes, setStake } from '../lib/store.svelte'
  import { RAKE } from '../lib/constants'
  import { fmt } from '../lib/format'
  import Matchmaking from './Matchmaking.svelte'
  import { haptic } from '../lib/tg'

  const stakes = $derived(availableStakes())
  const winAmount = $derived(game.uiStake * 2 * (1 - RAKE))
  let matchmaking: Matchmaking

  function play() {
    if (S.balance < game.uiStake) return
    haptic('medium')
    matchmaking?.startMatchmaking()
  }
</script>

<div class="menu">
  <!-- потенциал выигрыша -->
  <div class="pot">
    <div class="pot-label">ВЫИГРАЙ</div>
    <div class="pot-amount">{fmt(winAmount)}<span class="u">USDT</span></div>
    <div class="pot-sub">ставка <b>{game.uiStake}</b> USDT</div>
  </div>

  <!-- выбор ставки -->
  <div class="chips">
    {#each stakes as s (s.value)}
      <button
        class="chip {s.selected ? 'sel' : ''}"
        disabled={s.disabled}
        onclick={() => setStake(s.value)}
      >{s.value}</button>
    {/each}
  </div>

  <!-- кнопка -->
  <button class="play" disabled={S.balance < game.uiStake} onclick={play}>ИГРАТЬ ▶</button>

  <!-- вызвать друга -->
  <button class="friend">⚡ ВЫЗВАТЬ ДРУГА →</button>
</div>

<Matchmaking bind:this={matchmaking} />

<style>
  .menu {
    flex: 1; display: flex; flex-direction: column; gap: 14px; padding: 16px;
    overflow-y: auto; -webkit-overflow-scrolling: touch;
    background:
      radial-gradient(ellipse 100% 40% at 50% 0%, rgba(255,107,26,.14) 0%, transparent 50%),
      rgba(5,5,7,.97);
  }
  .pot {
    text-align: center; padding: 28px 20px 24px; border-radius: 28px;
    background: linear-gradient(170deg, rgba(255,107,26,.12) 0%, rgba(20,14,10,.5) 45%, rgba(6,8,16,.85) 100%);
    border: 1px solid rgba(255,107,26,.2);
    box-shadow: 0 20px 60px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.06);
  }
  .pot-label { font-family: var(--mono); font-size: 11px; letter-spacing: .2em; text-transform: uppercase; color: var(--mut); font-weight: 700; }
  .pot-amount {
    font-family: var(--display); font-size: clamp(52px, 15vw, 72px); font-weight: 800; line-height: 1.05;
    background: linear-gradient(135deg, var(--spark-bright), var(--spark), #c2410c);
    -webkit-background-clip: text; background-clip: text; color: transparent;
    margin: 4px 0 6px; filter: drop-shadow(0 4px 24px var(--spark-glow));
  }
  .pot-amount .u { font-family: var(--mono); font-size: clamp(16px, 4vw, 20px); color: var(--mut); -webkit-text-fill-color: var(--mut); margin-left: 6px; font-weight: 700; }
  .pot-sub { font-family: var(--mono); font-size: 11px; color: var(--dim); }
  .pot-sub b { color: var(--spark-2); }

  .chips { display: flex; gap: 8px; flex-wrap: wrap; }
  .chip {
    flex: 1 1 18%; min-width: 58px; text-align: center; padding: 13px 0; border-radius: 12px; cursor: pointer;
    font-family: var(--mono); font-weight: 800; font-size: 17px;
    background: rgba(13,16,24,.8); border: 1.5px solid var(--border); color: var(--mut); transition: all .12s;
  }
  .chip.sel { border-color: var(--spark); color: var(--spark); background: rgba(255,107,26,.14); box-shadow: 0 0 18px rgba(255,107,26,.2); }
  .chip:active { transform: scale(.95); }
  .chip:disabled { opacity: .35; pointer-events: none; }

  .play {
    width: 100%; padding: 22px; border: none; border-radius: 20px; cursor: pointer;
    font-family: var(--display); font-weight: 700; font-size: 28px; letter-spacing: 2px; color: #fff;
    background: linear-gradient(180deg, var(--spark), #c2410c);
    box-shadow: 0 12px 40px var(--spark-glow), inset 0 1px 0 rgba(255,255,255,.22);
    transition: transform .08s;
  }
  .play:active { transform: scale(.98); }

  .friend {
    width: 100%; padding: 16px 18px; border-radius: 16px; cursor: pointer;
    border: 1px solid rgba(168,85,247,.25); background: rgba(168,85,247,.06);
    font-family: var(--display); font-size: 17px; font-weight: 700; color: #c4b5fd; letter-spacing: .5px;
  }
  .friend:active { transform: scale(.98); }
</style>
