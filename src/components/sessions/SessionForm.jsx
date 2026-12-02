import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TextInput, SelectInput } from '../ui/FormField';
import { TargetPicker } from './TargetPicker';
import { ForecastList } from './ForecastList';
import { SEEING, BORTLE } from '../../services/models';
import { validateSession, hasErrors } from '../../services/validation';
import { forecastSession } from '../../services/observationEngine';
import { toTargetSnapshot } from '../../services/sessionService';
import { todayIso } from '../../utils/format';

export function SessionForm({ telescopes, initial, profile, onSubmit, onCancel, submitLabel = 'Запланировать' }) {
  const [values, setValues] = useState(() => ({
    title: initial?.title ?? 'Ночь под звёздами',
    date: initial?.date ?? todayIso(),
    site: initial?.site ?? profile.site ?? '',
    bortle: String(initial?.bortle ?? 4),
    seeing: String(initial?.seeing ?? 3),
    moon: String(initial?.moon ?? 20),
    latitude: initial?.latitude ?? profile.latitude,
    telescopeId: initial?.telescopeId ?? telescopes[0]?.id ?? '',
    targets: (initial?.targets ?? []).map(toTargetSnapshot),
  }));
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState(null);

  const errors = useMemo(() => validateSession(values), [values]);
  const telescope = telescopes.find((t) => t.id === values.telescopeId);

  // прогноз пересчитывается на лету при любом изменении условий
  const forecast = useMemo(() => (telescope ? forecastSession({
    ...values,
    bortle: Number(values.bortle),
    seeing: Number(values.seeing),
    moon: Number(values.moon),
    telescope,
  }) : []), [values, telescope]);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const show = (key) => (submitted ? errors[key] : undefined);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasErrors(errors)) return;
    setBusy(true);
    setServerError(null);
    try {
      await onSubmit(values, telescope);
    } catch (err) {
      setServerError(err.message);
      setBusy(false);
    }
  };

  if (!telescopes.length) {
    return (
      <div className="state state--empty">
        <div className="state__icon">⌖</div>
        <h3>Сначала добавьте инструмент</h3>
        <p>Прогноз видимости зависит от апертуры телескопа или бинокля.</p>
        <div className="state__actions"><Link to="/equipment" className="btn btn--primary">К оборудованию</Link></div>
      </div>
    );
  }

  const telescopeOptions = Object.fromEntries(telescopes.map((t) => [t.id, `${t.name} · ${t.aperture} мм`]));

  return (
    <form className="form session-form" onSubmit={handleSubmit} noValidate>
      <div className="session-form__grid">
        <div className="session-form__col">
          <TextInput label="Название" value={values.title} onChange={set('title')} error={show('title')} />
          <div className="form-row">
            <TextInput label="Дата" type="date" value={values.date} onChange={set('date')} error={show('date')} />
            <TextInput label="Место" value={values.site} onChange={set('site')} error={show('site')} />
          </div>
          <SelectInput label="Инструмент" options={telescopeOptions} value={values.telescopeId}
            onChange={set('telescopeId')} error={show('telescopeId')} />
          <div className="form-row">
            <SelectInput label="Атмосфера (seeing)" options={SEEING} value={values.seeing} onChange={set('seeing')} />
            <div className="field">
              <label className="field__label" htmlFor="moon">Луна: <b className="accent">{values.moon}%</b></label>
              <input id="moon" className="range" type="range" min="0" max="100" step="5" value={values.moon} onChange={set('moon')} />
            </div>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="bortle">
              Засветка по Бортлю: <b className="accent">{values.bortle}</b> — {BORTLE[values.bortle]}
            </label>
            <input id="bortle" className="range range--bortle" type="range" min="1" max="9" value={values.bortle} onChange={set('bortle')} />
          </div>
        </div>

        <div className="session-form__col">
          <span className="field__label">Цели на ночь ({values.targets.length}/15)</span>
          <TargetPicker
            selected={values.targets}
            error={show('targets')}
            onAdd={(o) => setValues((v) => ({ ...v, targets: [...v.targets, toTargetSnapshot(o)] }))}
            onRemove={(id) => setValues((v) => ({ ...v, targets: v.targets.filter((t) => t.id !== id) }))}
          />
        </div>
      </div>

      {forecast.length > 0 && (
        <section className="panel">
          <h3 className="panel__title">Прогноз видимости</h3>
          <ForecastList forecast={forecast} />
        </section>
      )}

      {serverError && <p className="form-error">{serverError}</p>}
      <div className="form-actions">
        {onCancel && <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={busy}>Отмена</button>}
        <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? 'Сохраняем…' : submitLabel}</button>
      </div>
    </form>
  );
}
