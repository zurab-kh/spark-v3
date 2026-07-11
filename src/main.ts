import { mount } from 'svelte'
import './app.css'
import { initTg } from './lib/tg'
import App from './App.svelte'

// Telegram: true fullscreen, viewport sync, haptics — must run before mount
initTg()

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
