<script lang="ts">
  import { showScreen, S, game } from '../lib/store.svelte'
  import { initAudio } from '../lib/audio'
  import { haptic } from '../lib/tg'
  import { START_BAL } from '../lib/constants'
  import { fmt } from '../lib/format'

  function enter() {
    initAudio()
    haptic('medium')
    showScreen('menu')
  }
</script>

<div class="intro">
  <div class="logo">⚡</div>
  <h1>SPARK</h1>
  <p class="sub">Передай мяч. Не держи его при взрыве.</p>
  <div class="steps">
    <div class="step"><span class="ic">🏃</span><span>ПЕРЕДАЙ</span></div>
    <div class="step"><span class="ic">⏱</span><span>ДЕРЖИ</span></div>
    <div class="step"><span class="ic">💥</span><span>ВЗОРВИСЬ</span></div>
  </div>
  <button class="cta" onclick={enter}>ИГРАТЬ</button>
  <p class="foot">Ставка <b>{game.uiStake} USDT</b> · победитель забирает 95% банка</p>
</div>

<style>
  .intro {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 20px; gap: 6px;
    background:
      radial-gradient(ellipse 90% 50% at 50% 30%, rgba(255,107,26,.20) 0%, transparent 60%),
      rgba(5,5,7,.98);
  }
  .logo {
    font-size: 72px; margin-bottom: 8px;
    filter: drop-shadow(0 0 32px var(--spark-glow));
    animation: floaty 4.2s ease-in-out infinite;
  }
  @keyframes floaty { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  h1 {
    font-family: var(--glitch); font-size: 80px; font-weight: 800; line-height: 1; margin: 0 0 8px;
    background: linear-gradient(135deg, var(--spark-bright), var(--spark), var(--violet));
    -webkit-background-clip: text; background-clip: text; color: transparent;
    filter: drop-shadow(0 4px 36px var(--spark-glow)); letter-spacing: 4px;
  }
  .sub { font-size: 17px; color: var(--mut); margin: 0 0 24px; font-weight: 500; }
  .steps { display: flex; gap: 12px; width: 100%; max-width: 380px; margin-bottom: 20px; }
  .step {
    flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px;
    font-family: var(--mono); font-size: 11px; color: var(--mut); letter-spacing: .08em; font-weight: 700;
    background: rgba(255,255,255,.03); border: 1px solid var(--border); border-radius: 14px; padding: 14px 6px;
  }
  .step .ic {
    width: 46px; height: 46px; border-radius: 50%; background: rgba(255,107,26,.1);
    border: 1px solid rgba(255,107,26,.25); display: flex; align-items: center; justify-content: center; font-size: 20px;
  }
  .cta {
    width: 100%; max-width: 380px; padding: 22px; border: none; border-radius: 18px;
    font-family: var(--display); font-size: 32px; font-weight: 700; letter-spacing: 2px; color: #fff; cursor: pointer;
    background: linear-gradient(135deg, var(--spark-bright), var(--spark), #c2410c);
    box-shadow: 0 8px 24px var(--spark-glow), inset 0 1px 0 rgba(255,255,255,.22);
    transition: transform .12s var(--ease-out);
  }
  .cta:active { transform: scale(.97); }
  .foot { font-family: var(--mono); font-size: 12px; color: var(--dim); margin-top: 18px; }
  .foot b { color: var(--spark); }
</style>
