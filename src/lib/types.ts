// ===== Типы игры =====

export type Phase = 'idle' | 'running' | 'resolving'
export type Mode = 'ai' | 'friend'
export type Role = 'solo' | 'host' | 'remote'
export type AIPersona = 'timid' | 'balanced' | 'degen'
export type Screen = 'intro' | 'menu' | 'match' | 'game' | 'result'

/** Запись истории дуэли */
export interface HistoryEntry {
  t: number       // timestamp
  stake: number
  res: 0 | 1      // 0 = проиграл (сгорел), 1 = выиграл (выжил)
  net: number     // чистый результат (+/−)
  opp: string     // имя соперника
  b: number       // точка взрыва
}

/** Сохраняемое состояние игрока */
export interface SaveData {
  balance: number
  wins: number
  losses: number
  draws: number
  streak: number
  longestStreak: number
  totalDuels: number
  totalPL: number
  history: HistoryEntry[]
  clientSeed: string
  nonce: number
}

/** Пров fairness сиды раунда */
export interface RoundSeeds {
  serverSeed: string
  commit: string
  clientSeed: string
  nonce: number
  B: number
}

/** Сообщения игрового протокола (P2P поверх WS relay) */
export type GameMsg =
  | { type: 'start'; serverSeed: string; commit: string; clientSeed: string; nonce: number; B: number; holder: number; rivalName: string }
  | { type: 'cd'; n: number }
  | { type: 'pass'; holder?: number; youPasses?: number; oppPasses?: number; m?: number }
  | { type: 'short'; loser: number; m: number }
  | { type: 'sync'; t: number; t0?: number; t1?: number }
  | { type: 'ping' | 'pong'; t: number }
  | { type: 'rematch-want' | 'rematch-leave' | 'lobby-exit' | 'bye' }

/** Результат раунда для UI */
export interface RoundResult {
  playerFried: boolean
  net: number
  verdict: string
  verdictColor: string
  sub: string
  badge: string
  heat: number
}
