// ===== Telegram Mini App SDK wrapper (type-safe, null-safe) =====
// Приложение работает и вне Telegram (браузер/превью) — все вызовы в try/catch.

export type HapticType = 'light' | 'medium' | 'heavy' | 'error' | 'success' | 'warning' | 'select'

interface TgWebApp {
  ready(): void
  expand(): void
  requestFullscreen(): void
  exitFullscreen(): void
  isVersionAtLeast(version: string): boolean
  isFullscreen: boolean
  viewportStableHeight: number
  disableVerticalSwipes?(): void
  setHeaderColor?(color: string): void
  setBackgroundColor?(color: string): void
  onEvent(event: string, cb: () => void): void
  HapticFeedback?: {
    impactOccurred(style: string): void
    notificationOccurred(type: string): void
    selectionChanged(): void
  }
}

function getTg(): TgWebApp | null {
  try {
    const w = window as unknown as { Telegram?: { WebApp?: TgWebApp } }
    return w.Telegram?.WebApp ?? null
  } catch {
    return null
  }
}

export const tg = getTg()

/** ready + expand + disableVerticalSwipes + setHeaderColor + setBackgroundColor */
function applyViewport(): void {
  if (!tg) return
  try { tg.ready() } catch { /* noop */ }
  try { tg.expand() } catch { /* noop */ }
  try { tg.disableVerticalSwipes?.() } catch { /* noop */ }
  try { tg.setHeaderColor?.('#060810') } catch { /* noop */ }
  try { tg.setBackgroundColor?.('#060810') } catch { /* noop */ }
}

/** requestFullscreen (TG 8.0+) — прячет нативный хедер Telegram */
function requestFullscreenSafe(): void {
  if (!tg) return
  try {
    if (typeof tg.isVersionAtLeast === 'function' && !tg.isVersionAtLeast('8.0')) return
  } catch { return }
  try { if (tg.isFullscreen) return } catch { /* noop */ }
  try { if (typeof tg.requestFullscreen === 'function') tg.requestFullscreen() } catch { /* noop */ }
}

/** Резервируем место под плавающую кнопку «закрыть» в fullscreen */
function updateFullscreenReserve(): void {
  document.documentElement.style.setProperty('--tg-close-reserve', '52px')
  syncViewportHeight()
}

/** Синхронизация --app-h с реальной высотой вьюпорта Telegram */
export function syncViewportHeight(): void {
  let h = 0
  if (tg && tg.viewportStableHeight) h = tg.viewportStableHeight
  if (!h) h = window.innerHeight
  document.documentElement.style.setProperty('--app-h', `${h}px`)
}

/** Полная инициализация: fullscreen, цвета, тактильность */
export function initTg(): void {
  if (!tg) return
  document.body.classList.add('tg-fullscreen')
  applyViewport()
  updateFullscreenReserve()

  // Fullscreen запрашиваем поэтапно — WebView не сразу готов
  requestAnimationFrame(() => { applyViewport(); requestFullscreenSafe(); updateFullscreenReserve() })
  setTimeout(() => { applyViewport(); requestFullscreenSafe(); updateFullscreenReserve() }, 400)
  setTimeout(() => { updateFullscreenReserve() }, 1200)
  setTimeout(() => { try { tg.expand() } catch { /* noop */ } }, 1500)

  // Слушатели изменения вьюпорта/fullscreen
  try {
    tg.onEvent('viewportChanged', syncViewportHeight)
    tg.onEvent('fullscreenChanged', updateFullscreenReserve)
  } catch { /* noop */ }
  window.addEventListener('resize', syncViewportHeight)
  window.addEventListener('orientationchange', () => setTimeout(syncViewportHeight, 300))
}

/** Тактильная отдача */
export function haptic(type: HapticType = 'medium'): void {
  if (!tg?.HapticFeedback) return
  try {
    if (type === 'error' || type === 'success' || type === 'warning') {
      tg.HapticFeedback.notificationOccurred(type)
    } else if (type === 'select') {
      tg.HapticFeedback.selectionChanged()
    } else {
      tg.HapticFeedback.impactOccurred(type)
    }
  } catch { /* noop */ }
}
