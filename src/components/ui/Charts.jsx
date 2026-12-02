import { memo } from 'react';

export const StatCard = memo(function StatCard({ label, value, suffix, hint, accent }) {
  return (
    <div className="stat-card" style={accent ? { '--accent-local': accent } : undefined}>
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{value}<small>{suffix}</small></strong>
      {hint && <span className="stat-card__hint">{hint}</span>}
    </div>
  );
});

export const BarList = memo(function BarList({ data, unit = '', onSelect, emptyText = 'Пока нет данных' }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.some((d) => d.value > 0)) return <p className="muted chart-empty">{emptyText}</p>;
  return (
    <ul className="bar-list">
      {data.map((d) => {
        const content = (
          <>
            <span className="bar-list__label">{d.label}</span>
            <span className="bar-list__track">
              <span className="bar-list__fill" style={{ width: `${(d.value / max) * 100}%`, background: d.color }} />
            </span>
            <span className="bar-list__value">{d.value}{unit}</span>
          </>
        );
        return (
          <li key={d.key}>
            {onSelect
              ? <button type="button" className="bar-list__row is-clickable" onClick={() => onSelect(d)}>{content}</button>
              : <div className="bar-list__row">{content}</div>}
          </li>
        );
      })}
    </ul>
  );
});

export const ColumnChart = memo(function ColumnChart({ data, emptyText = 'Пока нет данных' }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="muted chart-empty">{emptyText}</p>;
  return (
    <div className="columns">
      {data.map((d) => (
        <div key={d.key} className="columns__item">
          <span className="columns__value">{d.value}</span>
          <span className="columns__bar" style={{ height: `${Math.max(4, (d.value / max) * 100)}%` }} />
          <span className="columns__label">{d.label}</span>
        </div>
      ))}
    </div>
  );
});

export function ProgressRing({ value, size = 150, label }) {
  const r = 62;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 150 150">
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--violet)" />
          </linearGradient>
        </defs>
        <circle cx="75" cy="75" r={r} className="ring__track" />
        <circle cx="75" cy="75" r={r} className="ring__value" stroke="url(#ring-grad)"
          strokeDasharray={c} strokeDashoffset={c - (c * Math.min(100, value)) / 100} />
      </svg>
      <div className="ring__text"><strong>{value}%</strong><span>{label}</span></div>
    </div>
  );
}
