<script lang="ts">
  import { screen, game } from './lib/store.svelte'
  import Intro from './components/Intro.svelte'
  import Menu from './components/Menu.svelte'
  import Matchmaking from './components/Matchmaking.svelte'
  import Arena from './components/Arena.svelte'
  import Controls from './components/Controls.svelte'
  import Result from './components/Result.svelte'
</script>

<div class="app-container">
  {#if screen.current === 'intro'}
    <Intro />
  {:else if screen.current === 'menu'}
    <Menu />
  {:else if screen.current === 'match'}
    <Matchmaking />
  {:else if screen.current === 'game'}
    <Arena />
    <Controls />
  {:else if screen.current === 'result'}
    <Result />
  {/if}
</div>
