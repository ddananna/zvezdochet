import { useMemo, useState } from 'react';
import { TextInput, SelectInput, TextArea } from '../ui/FormField';
import { TELESCOPE_TYPES, MOUNTS } from '../../services/models';
import { validateTelescope, hasErrors } from '../../services/validation';
import { limitingMagnitude } from '../../services/telescopeService';

const EMPTY = { name: '', type: 'reflector', mount: 'dob', aperture: '150', focalLength: '1200', notes: '' };

export function TelescopeForm({ initial, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => (initial
    ? { ...EMPTY, ...initial, aperture: String(initial.aperture), focalLength: String(initial.focalLength) }
    : EMPTY));
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const errors = useMemo(() => validateTelescope(values), [values]);
  const preview = useMemo(() => {
    const a = Number(values.aperture);
    const f = Number(values.focalLength);
    if (errors.aperture || errors.focalLength) return null;
    return { limit: limitingMagnitude(a), ratio: (f / a).toFixed(1), maxZoom: a * 2 };
  }, [values.aperture, values.focalLength, errors]);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
  const show = (key) => (touched[key] ? errors[key] : undefined);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(Object.fromEntries(Object.keys(values).map((k) => [k, true])));
    if (hasErrors(errors)) return;
    setSubmitting(true);
    setServerError(null);
    try {
      await onSubmit(values);
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <TextInput label="Название" placeholder="Например, Добсон 8″" value={values.name}
        onChange={set('name')} onBlur={blur('name')} error={show('name')} autoFocus />
      <div className="form-row">
        <SelectInput label="Тип" options={TELESCOPE_TYPES} value={values.type} onChange={set('type')} error={show('type')} />
        <SelectInput label="Монтировка" options={MOUNTS} value={values.mount} onChange={set('mount')} error={show('mount')} />
      </div>
      <div className="form-row">
        <TextInput label="Апертура, мм" type="number" inputMode="numeric" value={values.aperture}
          onChange={set('aperture')} onBlur={blur('aperture')} error={show('aperture')} />
        <TextInput label="Фокусное расстояние, мм" type="number" inputMode="numeric" value={values.focalLength}
          onChange={set('focalLength')} onBlur={blur('focalLength')} error={show('focalLength')} />
      </div>
      {preview && (
        <div className="preview-strip">
          <div><span>Проницание</span><b>{preview.limit}ᵐ</b></div>
          <div><span>Светосила</span><b>f/{preview.ratio}</b></div>
          <div><span>Макс. увеличение</span><b>{preview.maxZoom}×</b></div>
        </div>
      )}
      <TextArea label="Заметки" rows={3} placeholder="Окуляры, фильтры, особенности…" value={values.notes}
        onChange={set('notes')} onBlur={blur('notes')} error={show('notes')} hint={`${values.notes.length}/300`} />
      {serverError && <p className="form-error">{serverError}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>Отмена</button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Сохраняем…' : initial ? 'Сохранить' : 'Добавить инструмент'}
        </button>
      </div>
    </form>
  );
}
