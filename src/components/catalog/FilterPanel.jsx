import { memo } from 'react';
import { OBJECT_TYPES, SEASONS, DIFFICULTIES, CONSTELLATIONS } from '../../services/models';

const sortedConstellations = Object.entries(CONSTELLATIONS).sort(([, a], [, b]) => a.localeCompare(b, 'ru'));

function ChipGroup({ label, options, value, onChange, colors }) {
  return (
    <fieldset className="filter-group">
      <legend>{label}</legend>
      <div className="chips">
        {Object.entries(options).map(([key, text]) => (
          <button key={key} type="button" className={`chip ${value === key ? 'is-active' : ''}`}
            style={colors ? { '--chip': colors[key] } : undefined}
            aria-pressed={value === key}
            onClick={() => onChange(value === key ? '' : key)}>
            {colors && <span className="chip__dot" />}
            {typeof text === 'string' ? text : text.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const typeColors = Object.fromEntries(Object.entries(OBJECT_TYPES).map(([k, v]) => [k, v.color]));

export const FilterPanel = memo(function FilterPanel({ params, onChange, onReset, activeCount, meta }) {
  const maxMag = params.maxMag || '11';
  return (
    <aside className="filters">
      <div className="filters__head">
        <h2>Фильтры {activeCount > 0 && <span className="count-badge">{activeCount}</span>}</h2>
        {activeCount > 0 && <button type="button" className="link-btn" onClick={onReset}>Сбросить</button>}
      </div>

      <ChipGroup label="Тип объекта" options={OBJECT_TYPES} value={params.type} colors={typeColors}
        onChange={(type) => onChange({ type })} />

      <ChipGroup label="Сезон видимости" options={SEASONS} value={params.season}
        onChange={(season) => onChange({ season })} />

      <ChipGroup label="Сложность" options={DIFFICULTIES} value={params.difficulty}
        onChange={(difficulty) => onChange({ difficulty })} />

      <fieldset className="filter-group">
        <legend>Созвездие</legend>
        <select className="input select" value={params.con} onChange={(e) => onChange({ con: e.target.value })}>
          <option value="">Все созвездия</option>
          {sortedConstellations.map(([code, name]) => (
            <option key={code} value={code}>{name}{meta?.byConstellation?.[code] ? ` · ${meta.byConstellation[code]}` : ''}</option>
          ))}
        </select>
      </fieldset>

      <fieldset className="filter-group">
        <legend>Блеск не слабее <b className="accent">{Number(maxMag).toFixed(1)}ᵐ</b></legend>
        <input type="range" className="range" min="2" max="11" step="0.5" value={maxMag}
          onChange={(e) => onChange({ maxMag: e.target.value === '11' ? '' : e.target.value })} />
        <div className="range__scale"><span>ярче</span><span>все</span></div>
      </fieldset>

      <label className="switch">
        <input type="checkbox" checked={params.nakedEye === 'true'}
          onChange={(e) => onChange({ nakedEye: e.target.checked ? 'true' : '' })} />
        <span className="switch__track"><span className="switch__thumb" /></span>
        Видны невооружённым глазом{meta ? ` (${meta.nakedEye})` : ''}
      </label>
    </aside>
  );
});
