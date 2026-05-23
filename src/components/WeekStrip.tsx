interface Day {
  key: string;
  label: string;
  done: boolean;
  partial: boolean;
  isToday: boolean;
}

export function WeekStrip({ days }: { days: Day[] }) {
  return (
    <div className="week-strip" role="list" aria-label="近七日">
      {days.map((d) => (
        <div
          key={d.key}
          role="listitem"
          className={[
            'week-day',
            d.done ? 'done' : '',
            d.partial ? 'partial' : '',
            d.isToday ? 'today' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <span className="week-dot" />
          <span className="week-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
