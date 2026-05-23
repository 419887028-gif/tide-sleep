import { SCREEN_OFF_MINUTES, SLEEP_READY_MINUTES } from '../types';

export function dateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateKey(d);
}

export function minutesNow(d = new Date()): number {
  return d.getHours() * 60 + d.getMinutes();
}

export function formatClock(d: Date): string {
  return d.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatCountdown(targetMinutes: number, now = new Date()): string {
  const nowMin = minutesNow(now);
  let diff = targetMinutes - nowMin;
  if (diff < 0) diff += 24 * 60;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (h === 0) return `${m} 分钟`;
  return `${h} 小时 ${m} 分`;
}

export function isOnTimeScreenOff(at: Date): boolean {
  return minutesNow(at) <= SCREEN_OFF_MINUTES;
}

export function isOnTimeSleepReady(at: Date): boolean {
  return minutesNow(at) <= SLEEP_READY_MINUTES;
}

export function deadlineLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

export function phaseOfEvening(now = new Date()): 'day' | 'approach' | 'winddown' | 'sleep' {
  const min = minutesNow(now);
  if (min < 20 * 60 + 30) return 'day';
  if (min < SCREEN_OFF_MINUTES) return 'approach';
  if (min < SLEEP_READY_MINUTES) return 'winddown';
  return 'sleep';
}

export function daysAgoKey(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return dateKey(d);
}
