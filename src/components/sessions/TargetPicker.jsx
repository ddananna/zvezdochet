import { useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { getObjects } from '../../services/catalogApi';
import { Spinner } from '../ui/Feedback';
import { formatMagnitude } from '../../utils/format';

export function TargetPicker({ selected, onAdd, onRemove, error }) {
  const [text, setText] = useState('');
  const q = useDebounce(text.trim(), 350);
  const { data, loading, error: loadError } = useFetch(
    (signal) => getObjects({ q, size: 12, sort: 'magnitude' }, { signal }),
    `picker:${q}`,
  );
  const selectedIds = new Set(selected.map((t) => t.id));

  return (
    <div className={`picker ${error ? 'picker--error' : ''}`}>
      <div className="picker__selected">
        {selected.length === 0 && <span className="muted">Цели не выбраны</span>}
        {selected.map((t) => (
          <span key={t.id} className="target-chip">
            <b>{t.title}</b> {t.name}
            <button type="button" onClick={() => onRemove(t.id)} aria-label={`Убрать ${t.title}`}>✕</button>
          </span>
        ))}
      </div>
      <input className="input" type="search" placeholder="Найти объект: M42, Орион, галактика…"
        value={text} onChange={(e) => setText(e.target.value)} aria-label="Поиск целей" />
      <div className="picker__results">
        {loading && !data && <Spinner label="Ищем…" />}
        {loadError && <p className="form-error">{loadError.message}</p>}
        {data?.items.length === 0 && <p className="muted">Ничего не найдено</p>}
        {data?.items.map((o) => (
          <button key={o.id} type="button" className="picker__item" disabled={selectedIds.has(o.id)} onClick={() => onAdd(o)}>
            <b>{o.title}</b>
            <span>{o.name || o.typeLabel}</span>
            <span className="muted">{formatMagnitude(o.magnitude)}</span>
            <span className="picker__add">{selectedIds.has(o.id) ? '✓' : '+'}</span>
          </button>
        ))}
      </div>
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}
