// ===== Константы игры =====

export const RTP = 0.95              // return-to-player
export const RAKE = 0.05             // комиссия с банка (5%)
export const MULT_CAP = 100          // макс точка взрыва
export const GROWTH_K = 0.00018      // базовый рост нагрева per ms
export const GROWTH_ACCEL = 0.010    // ускорение роста с m
export const B_FLOOR = 2.00          // мин точка взрыва (не мгновенный фрай)
export const COOLDOWN_MS = 500       // блокировка после получения мяча (мс)
export const START_BAL = 1000        // стартовый баланс (демо)
export const STAKES = [10, 50, 100, 250, 500] as const

export const SAVE_KEY = 'hotwire_v1'
export const SAVE_VER = 1

export const MATCH_MIN_MS = 1400
export const MATCH_MAX_MS = 4200

// Volt sync (host → guest)
export const VOLT_SYNC_MS = 25       // ~40Hz
export const VOLT_M_EPS = 0.006      // мин дельта m для отправки
export const REMOTE_EXTRAP_MAX_MS = 600
export const REMOTE_SMOOTH_MS = 55

// Multiplayer
export const MP_PING_MS = 20000
export const SIGNAL_URL = 'wss://hotwire-signal-production-045c.up.railway.app'

// Demo wallet
export const DEMO_DEPOSIT_ADDR = 'TDemoHotwire7xK9mPqR2vN4wL8jH5f'
export const WITHDRAW_FEE = 1
export const WITHDRAW_MIN = 10

// Соперники (фейковые имена)
export const RIVALS = [
  'volta', 'jolt_', 'ohm.eye', 'surge_07', 'arc.dx', 'kil0watt',
  'rez.in', 'static_x', 'fusebox', 'live_w1re', 'megawatt', 'ground.z',
] as const

// AI
export const AI_PERSONAS = {
  timid: [1.12, 1.42],
  balanced: [1.28, 1.72],
  degen: [1.55, 2.10],
} as const
export const AI_BLUNDER_CHANCE = 0.30  // 30% шанс AI сгорит

// утилиты
export const pick = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]
export const rint = (a: number, b: number): number => Math.floor(a + Math.random() * (b - a + 1))

/** Темп роста нагрева (ускоряется с m) */
export function growthK(mult: number): number {
  return GROWTH_K * (1 + (mult - 1) * GROWTH_ACCEL)
}

/** Экстраполяция m для remote (host authority + предсказание) */
export function extrapolateM(baseM: number, baseAt: number, at: number): number {
  return baseM * Math.exp(growthK(baseM) * Math.min(REMOTE_EXTRAP_MAX_MS, at - baseAt))
}
