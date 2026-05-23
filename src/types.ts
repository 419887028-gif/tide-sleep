export const SCREEN_OFF_MINUTES = 22 * 60 + 20; // 22:20
export const SLEEP_READY_MINUTES = 22 * 60 + 40; // 22:40

export type RitualKey = 'screenOff' | 'sleepReady';

export interface DayRecord {
  screenOffAt: string | null;
  sleepReadyAt: string | null;
  /** 手动使用冻结保护（计划例外） */
  manualFreeze: boolean;
}

export interface AppState {
  version: 1;
  records: Record<string, DayRecord>;
  streak: number;
  longestStreak: number;
  energy: number;
  freezeCount: number;
  lastFreezeEarnStreak: number;
  lastManualFreezeDate: string | null;
  /** 已完成日终结算的最近日期 */
  lastSettledDate: string | null;
}

export const DEFAULT_STATE: AppState = {
  version: 1,
  records: {},
  streak: 0,
  longestStreak: 0,
  energy: 72,
  freezeCount: 2,
  lastFreezeEarnStreak: 0,
  lastManualFreezeDate: null,
  lastSettledDate: null,
};
