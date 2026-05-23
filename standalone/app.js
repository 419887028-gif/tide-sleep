const STORAGE_KEY = 'tide-sleep-state-v1';
const SCREEN_OFF = 22 * 60 + 20;
const SLEEP_READY = 22 * 60 + 40;

const DEFAULT = {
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

const $ = (s) => document.querySelector(s);

function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateKey(d);
}

function minutesNow(d = new Date()) {
  return d.getHours() * 60 + d.getMinutes();
}

function onTimeScreen(at) {
  return minutesNow(at) <= SCREEN_OFF;
}

function onTimeSleep(at) {
  return minutesNow(at) <= SLEEP_READY;
}

function emptyDay() {
  return { screenOffAt: null, sleepReadyAt: null, manualFreeze: false };
}

function daySuccess(r) {
  if (!r) return false;
  if (r.manualFreeze) return true;
  if (!r.screenOffAt) return false;
  return onTimeScreen(new Date(r.screenOffAt));
}

function clamp(n) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    return { ...DEFAULT, ...JSON.parse(raw), version: 1 };
  } catch {
    return cloneDefault();
  }
}

function save(s) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

function recomputeStreak(records) {
  let streak = 0;
  for (let i = 1; i < 400; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const rec = records[dateKey(d)];
    if (!rec || !daySuccess(rec)) break;
    streak++;
  }
  const t = records[dateKey()];
  if (t && daySuccess(t)) streak++;
  return streak;
}

function maybeEarnFreeze(state, streak) {
  if (streak < 7 || streak % 7 !== 0 || state.lastFreezeEarnStreak >= streak) return state;
  if (state.freezeCount >= 3) return { ...state, lastFreezeEarnStreak: streak };
  return { ...state, freezeCount: state.freezeCount + 1, lastFreezeEarnStreak: streak };
}

function settleDay(state, key) {
  const rec = state.records[key];
  if (rec && daySuccess(rec)) return state;
  if (rec?.manualFreeze) return state;
  if (state.freezeCount > 0) {
    return {
      ...state,
      freezeCount: state.freezeCount - 1,
      records: { ...state.records, [key]: { ...(rec || emptyDay()), manualFreeze: true } },
      energy: clamp(state.energy - 8),
    };
  }
  return {
    ...state,
    streak: 0,
    energy: clamp(state.energy - 22),
    records: { ...state.records, [key]: rec || emptyDay() },
  };
}

function runSettlement(state) {
  const today = dateKey();
  if (!state.lastSettledDate) return { ...state, lastSettledDate: yesterdayKey() };
  let next = { ...state };
  const cursor = new Date(state.lastSettledDate + 'T12:00:00');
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
  next = { ...next, streak, longestStreak: Math.max(next.longestStreak, streak) };
  return maybeEarnFreeze(next, streak);
}

function phase() {
  const m = minutesNow();
  if (m < 20 * 60 + 30) return 'day';
  if (m < SCREEN_OFF) return 'approach';
  if (m < SLEEP_READY) return 'winddown';
  return 'sleep';
}

function formatClock(iso) {
  return new Date(iso).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function dl(m) {
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

let state = runSettlement(load());

function statusText(today, screenOffDone, sleepReadyDone) {
  const m = minutesNow();
  const p = phase();
  const map = {
    day: '海面平静。今晚 22:20 放下屏幕，22:40 准备入眠。',
    approach: screenOffDone
      ? '屏幕已放下。在 22:40 前慢慢放松。'
      : `距离 22:20 还有约 ${Math.max(0, SCREEN_OFF - m)} 分钟。`,
    winddown: sleepReadyDone
      ? '今夜仪式已完成。安心休息。'
      : screenOffDone
        ? '退潮时刻。可做三次缓慢呼吸。'
        : '请先确认已放下屏幕。',
    sleep: sleepReadyDone ? '晚安。' : '已过 22:40，仍可轻轻记下，不必苛责。',
  };
  return map[p];
}

function recentWeek() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = dateKey(d);
    const rec = state.records[key];
    return {
      label: d.toLocaleDateString('zh-CN', { weekday: 'short' }),
      done: rec ? daySuccess(rec) : false,
      partial: Boolean(rec?.screenOffAt && !daySuccess(rec)),
      isToday: key === dateKey(),
    };
  });
}

function render() {
  const todayKey = dateKey();
  const today = state.records[todayKey] || emptyDay();
  const screenOffDone = Boolean(today.screenOffAt);
  const sleepReadyDone = Boolean(today.sleepReadyAt);
  const p = phase();
  const op = { day: 0.85, approach: 0.92, winddown: 0.97, sleep: 1 }[p];

  const tideBg = document.getElementById('tide-bg');
  if (tideBg) tideBg.style.opacity = op;
  $('#streak').textContent = state.streak;
  $('#longest').textContent = state.longestStreak;
  $('#energy-val').textContent = state.energy;
  const orb = $('#energy-orb');
  const lvl = Math.max(8, state.energy);
  orb.style.setProperty('--level', lvl + '%');
  orb.style.setProperty('--glow', 0.25 + (lvl / 100) * 0.45);
  $('#status').textContent = statusText(today, screenOffDone, sleepReadyDone);

  const btnOff = $('#btn-screen-off');
  const btnSleep = $('#btn-sleep-ready');
  btnOff.disabled = screenOffDone;
  btnOff.classList.toggle('done', screenOffDone);
  btnSleep.disabled = sleepReadyDone || !screenOffDone;
  btnSleep.classList.toggle('done', sleepReadyDone);

  $('#screen-off-extra').innerHTML = screenOffDone
    ? `<span class="ritual-time">${formatClock(today.screenOffAt)}</span>`
    : '<span class="ritual-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12l5 5 9-10" stroke-linecap="round"/></svg></span>';
  $('#sleep-extra').innerHTML = sleepReadyDone
    ? `<span class="ritual-time">${formatClock(today.sleepReadyAt)}</span>`
    : '<span class="ritual-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12l5 5 9-10" stroke-linecap="round"/></svg></span>';

  $('#week').innerHTML = recentWeek()
    .map(
      (d) =>
        `<div class="week-day ${d.done ? 'done' : ''} ${d.partial ? 'partial' : ''} ${d.isToday ? 'today' : ''}"><span class="week-dot"></span><span class="week-label">${d.label}</span></div>`,
    )
    .join('');

  $('#shields').innerHTML = [0, 1, 2]
    .map((i) => `<span class="freeze-shield ${i < state.freezeCount ? 'active' : ''}"></span>`)
    .join('');

  const canFreeze =
    state.freezeCount > 0 && state.lastManualFreezeDate !== todayKey && !today.manualFreeze;
  $('#btn-freeze').disabled = !canFreeze;
}

function markScreenOff() {
  const todayKey = dateKey();
  const at = new Date().toISOString();
  const rec = { ...(state.records[todayKey] || emptyDay()), screenOffAt: at };
  const records = { ...state.records, [todayKey]: rec };
  const streak = recomputeStreak(records);
  state = {
    ...state,
    records,
    streak,
    longestStreak: Math.max(state.longestStreak, streak),
    energy: clamp(state.energy + (onTimeScreen(new Date(at)) ? 14 : 5)),
  };
  state = maybeEarnFreeze(state, streak);
  save(state);
  render();
}

function markSleepReady() {
  const todayKey = dateKey();
  const at = new Date().toISOString();
  const base = state.records[todayKey] || emptyDay();
  const rec = { ...base, sleepReadyAt: at };
  state = {
    ...state,
    records: { ...state.records, [todayKey]: rec },
    energy: clamp(state.energy + (onTimeSleep(new Date(at)) ? 10 : 3)),
  };
  save(state);
  render();
}

function useFreeze() {
  const todayKey = dateKey();
  if (state.freezeCount <= 0 || state.lastManualFreezeDate === todayKey) return;
  state = {
    ...state,
    freezeCount: state.freezeCount - 1,
    lastManualFreezeDate: todayKey,
    records: {
      ...state.records,
      [todayKey]: { ...(state.records[todayKey] || emptyDay()), manualFreeze: true },
    },
    energy: clamp(state.energy + 6),
  };
  save(state);
  render();
}

function boot() {
  try {
    render();
    const btnOff = document.getElementById('btn-screen-off');
    const btnSleep = document.getElementById('btn-sleep-ready');
    const btnFreeze = document.getElementById('btn-freeze');
    if (!btnOff || !btnSleep || !btnFreeze) {
      console.error('tide-sleep: missing DOM nodes');
      return;
    }
    btnOff.addEventListener('click', markScreenOff);
    btnSleep.addEventListener('click', markSleepReady);
    btnFreeze.addEventListener('click', useFreeze);
    setInterval(() => {
      state = runSettlement(state);
      save(state);
      render();
    }, 30000);
  } catch (err) {
    console.error('tide-sleep boot error:', err);
    const status = document.getElementById('status');
    if (status) status.textContent = '加载出错，请刷新页面。详情见控制台。';
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
