import { TideBackground } from './components/TideBackground';
import { EnergyOrb } from './components/EnergyOrb';
import { WeekStrip } from './components/WeekStrip';
import { useSleepHabit } from './hooks/useSleepHabit';
import { SCREEN_OFF_MINUTES, SLEEP_READY_MINUTES } from './types';
import { deadlineLabel, formatClock } from './utils/date';

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function App() {
  const {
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
    canManualFreeze,
  } = useSleepHabit();

  const shields = [0, 1, 2].map((i) => i < state.freezeCount);

  return (
    <>
      <TideBackground phase={phase} />
      <main className="app">
        <header className="app-header">
          <div>
            <h1 className="app-title">潮汐 · 入眠</h1>
            <p className="app-subtitle">凌晨的海边</p>
          </div>
          <div className="streak-pill">
            <div className="streak-number">{state.streak}</div>
            <div className="streak-label">连续夜</div>
          </div>
        </header>

        <section className="energy-section" aria-label="月潮能量">
          <EnergyOrb energy={state.energy} />
          <span className="energy-label">月潮能量</span>
        </section>

        <p className="status-line">{status}</p>

        <section className="rituals" aria-label="今夜仪式">
          <button
            type="button"
            className={`ritual-card primary ${screenOffDone ? 'done' : ''}`}
            onClick={markScreenOff}
            disabled={screenOffDone}
          >
            <div className="ritual-info">
              <h3>放下屏幕</h3>
              <p>最迟 {deadlineLabel(SCREEN_OFF_MINUTES)} · 远离电子设备</p>
            </div>
            {screenOffDone && today.screenOffAt ? (
              <span className="ritual-time">{formatClock(new Date(today.screenOffAt))}</span>
            ) : (
              <span className="ritual-check" aria-hidden>
                <CheckIcon />
              </span>
            )}
          </button>

          <button
            type="button"
            className={`ritual-card ${sleepReadyDone ? 'done' : ''}`}
            onClick={markSleepReady}
            disabled={sleepReadyDone || !screenOffDone}
          >
            <div className="ritual-info">
              <h3>准备入眠</h3>
              <p>目标 {deadlineLabel(SLEEP_READY_MINUTES)} · 身心进入休息</p>
            </div>
            {sleepReadyDone && today.sleepReadyAt ? (
              <span className="ritual-time">{formatClock(new Date(today.sleepReadyAt))}</span>
            ) : (
              <span className="ritual-check" aria-hidden>
                <CheckIcon />
              </span>
            )}
          </button>
        </section>

        <WeekStrip days={recentWeek} />

        <section className="freeze-block" aria-label="冻结保护">
          <div className="freeze-row">
            <div className="freeze-info">
              <span className="freeze-title">冻结保护</span>
              <span className="freeze-desc">
                错过一夜时自动消耗，连续天数得以保留。每连续 7 夜可积攒 1 枚（最多 3 枚）。
              </span>
            </div>
            <div className="freeze-shields" aria-label={`${state.freezeCount} 枚可用`}>
              {shields.map((active, i) => (
                <span key={i} className={`freeze-shield ${active ? 'active' : ''}`} />
              ))}
            </div>
          </div>
          <button
            type="button"
            className="freeze-btn"
            disabled={!canManualFreeze}
            onClick={useManualFreeze}
          >
            今晚计划例外 · 主动使用 1 枚冻结
          </button>
        </section>

        <p className="footer-note">
          最长连续 {state.longestStreak} 夜 · 数据仅存于本机
        </p>
      </main>
    </>
  );
}
