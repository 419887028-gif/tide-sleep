import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, DayRecord, DEFAULT_STATE } from '../types';
import {
  dateKey,
  isOnTimeScreenOff,
  isOnTimeSleepReady,
  minutesNow,
  phaseOfEvening,
} from '../utils/date';

const STORAGE_KEY = 'tide-sleep-state-v1';

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as AppState;
    return { ...DEFAULT_STATE, ...parsed, version: 1 };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function emptyDay(): DayRecord {
  return { screenOffAt: null, sleepReadyAt: null, manualFreeze: false };
}

function daySuccess(record: DayRecord): boolean {
  if (record.manualFreeze) return true;
  if (!record.screenOffAt) return false;
  return isOnTimeScreenOff(new Date(record.screenOffAt));
}

function clampEnergy(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function recomputeStreak(records: Record<string, DayRecord>): number {
  let streak = 0;
  for (let i = 1; i < 400; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dateKey(d);
    const rec = records[key];
    if (!rec || !daySuccess(rec)) break;
    streak++;
  }
  const todayRec = records[dateKey()];
  if (todayRec && daySuccess(todayRec)) streak++;
  return streak;
}

function maybeEarnFreeze(state: AppState, streak: number): AppState {
  if (streak < 7 || streak % 7 !== 0) return state;
  if (state.lastFreezeEarnStreak >= streak) return state;
  if (state.freezeCount >= 3) {
    return { ...state, lastFreezeEarnStreak: streak };
  }
  return {
    ...state,
    freezeCount: state.freezeCount + 1,
    lastFreezeEarnStreak: streak,
  };
}

function settleDay(state: AppState, dayKey: string): AppState {
  const rec = state.records[dayKey];
  if (rec && daySuccess(rec)) return state;

  if (rec?.manualFreeze) return state;

  if (state.freezeCount > 0) {
    return {
      ...state,
      freezeCount: state.freezeCount - 1,
      records: {
        ...state.records,
        [dayKey]: { ...(rec ?? emptyDay()), manualFreeze: true },
      },
      energy: clampEnergy(state.energy - 8),
    };
  }

  return {
    ...state,
    streak: 0,
    energy: clampEnergy(state.energy - 22),
    records: {
      ...state.records,
      [dayKey]: rec ?? emptyDay(),
    },
  };
}

function yesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateKey(d);
}

function runEndOfDaySettlement(state: AppState): AppState {
  const today = dateKey();

  if (!state.lastSettledDate) {
    return { ...state, lastSettledDate: yesterdayDateKey() };
  }

  let next = { ...state };
  const cursor = new Date(next.lastSettledDate + 'T12:00:00');
  cursor.setDate(cursor.getDate() + 1);

  const end = new Date(today + 'T12:00:00');
  end.setDate(end.getDate() - 1);

  while (cursor <= end) {
    const key = dateKey(cursor);
    next = settleDay(next, key);
    next.lastSettledDate = key;
    cursor.setDate(cursor.getDate() + 1);
  }

  const streak = recomputeStreak(next.records);
  next = {
    ...next,
    streak,
    longestStreak: Math.max(next.longestStreak, streak),
  };
  return maybeEarnFreeze(next, streak);
}

export function useSleepHabit() {
  const [state, setState] = useState<AppState>(() => {
    const loaded = loadState();
    const settled = runEndOfDaySettlement(loaded);
    saveState(settled);
    return settled;
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setState((s) => {
      const next = runEndOfDaySettlement(s);
      saveState(next);
      return next;
    });
  }, [tick]);

  const todayKey = dateKey();
  const today = state.records[todayKey] ?? emptyDay();
  const phase = phaseOfEvening();
  const nowMin = minutesNow();

  const screenOffDone = Boolean(today.screenOffAt);
  const sleepReadyDone = Boolean(today.sleepReadyAt);

  const status = useMemo(() => {
    const messages: Record<string, string> = {
      day: '海面平静。今晚 22:20 放下屏幕，22:40 准备入眠。',
      approach: screenOffDone
        ? '屏幕已放下。在 22:40 前慢慢放松。'
        : `距离 22:20 还有约 ${Math.max(0, 22 * 60 + 20 - nowMin)} 分钟。`,
      winddown: sleepReadyDone
        ? '今夜仪式已完成。安心休息。'
        : screenOffDone
          ? '退潮时刻。可做三次缓慢呼吸。'
          : '请先确认已放下屏幕。',
      sleep: sleepReadyDone ? '晚安。' : '已过 22:40，仍可轻轻记下，不必苛责。',
    };
    return messages[phase];
  }, [phase, screenOffDone, sleepReadyDone, nowMin]);

  const markScreenOff = useCallback(() => {
    setState((prev) => {
      const at = new Date().toISOString();
      const rec: DayRecord = {
        ...(prev.records[todayKey] ?? emptyDay()),
        screenOffAt: at,
      };
      const records = { ...prev.records, [todayKey]: rec };
      const streak = recomputeStreak(records);
      const energy = clampEnergy(prev.energy + (isOnTimeScreenOff(new Date(at)) ? 14 : 5));
      let next: AppState = {
        ...prev,
        records,
        streak,
        longestStreak: Math.max(prev.longestStreak, streak),
        energy,
      };
      next = maybeEarnFreeze(next, streak);
      saveState(next);
      return next;
    });
  }, [todayKey]);

  const markSleepReady = useCallback(() => {
    setState((prev) => {
      const at = new Date().toISOString();
      const base = prev.records[todayKey] ?? emptyDay();
      const rec: DayRecord = { ...base, sleepReadyAt: at };
      const records = { ...prev.records, [todayKey]: rec };
      const energy = clampEnergy(prev.energy + (isOnTimeSleepReady(new Date(at)) ? 10 : 3));
      const next = { ...prev, records, energy };
      saveState(next);
      return next;
    });
  }, [todayKey]);

  const useManualFreeze = useCallback(() => {
    setState((prev) => {
      if (prev.freezeCount <= 0) return prev;
      if (prev.lastManualFreezeDate === todayKey) return prev;
      const rec: DayRecord = {
        ...(prev.records[todayKey] ?? emptyDay()),
        manualFreeze: true,
      };
      const next: AppState = {
        ...prev,
        freezeCount: prev.freezeCount - 1,
        lastManualFreezeDate: todayKey,
        records: { ...prev.records, [todayKey]: rec },
        energy: clampEnergy(prev.energy + 6),
      };
      saveState(next);
      return next;
    });
  }, [todayKey]);

  const recentWeek = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = dateKey(d);
      const rec = state.records[key];
      return {
        key,
        label: d.toLocaleDateString('zh-CN', { weekday: 'short' }),
        done: rec ? daySuccess(rec) : false,
        partial: Boolean(rec?.screenOffAt && !daySuccess(rec)),
        isToday: key === todayKey,
      };
    });
  }, [state.records, todayKey]);

  return {
    state,
    today,
    phase,
    status,
    screenOffDone,
    sleepReadyDone,
    markScreenOff,
    markSleepReady,
    useManualFreeze,
    recentWeek,
    canManualFreeze:
      state.freezeCount > 0 &&
      state.lastManualFreezeDate !== todayKey &&
      !today.manualFreeze,
  };
}
