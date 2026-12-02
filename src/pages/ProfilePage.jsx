import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useToast } from '../context/ToastContext';
import { useFavorites } from '../hooks/useFavorites';
import { useSessions } from '../hooks/useSessions';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { validateProfile, hasErrors } from '../services/validation';
import { summarizeResults } from '../services/observationEngine';
import { OBJECT_TYPES, PAGE_SIZES } from '../services/models';
import { formatDate, initials } from '../utils/format';
import { TextInput } from '../components/ui/FormField';
import { EmptyState, Spinner } from '../components/ui/Feedback';

function FavoriteRow({ fav, onSave, onRemove }) {
  const [note, setNote] = useState(fav.note ?? '');
  const dirty = note !== (fav.note ?? '');
  return (
    <li className="fav-row">
      <span className="fav-row__dot" style={{ background: OBJECT_TYPES[fav.type]?.color }} />
      <Link to={`/catalog/${fav.objectId}`} className="fav-row__name"><b>{fav.title}</b> {fav.name}</Link>
      <input className="input input--sm" placeholder="Заметка: окуляр, лучшее время…" value={note} maxLength={120}
        onChange={(e) => setNote(e.target.value)} aria-label={`Заметка к ${fav.title}`} />
      <div className="fav-row__actions">
        {dirty && <button type="button" className="btn btn--primary btn--sm" onClick={() => onSave(fav.objectId, note.trim())}>Сохранить</button>}
        <button type="button" className="icon-btn" onClick={() => onRemove(fav)} aria-label="Убрать из избранного">✕</button>
      </div>
    </li>
  );
}

export default function ProfilePage() {
  useDocumentTitle('Профиль');
  const { user, profile, saveProfile, signOut } = useAuth();
  const { redMode, toggleRedMode, pageSize, setPreference } = usePreferences();
  const toast = useToast();
  const { favorites, loading: favLoading, updateNote, toggleFavorite, count } = useFavorites();
  const { sessions } = useSessions();

  const [form, setForm] = useState({ displayName: user.displayName, site: profile.site, latitude: String(profile.latitude) });
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const errors = useMemo(() => validateProfile(form), [form]);

  const recent = sessions.slice(0, 4);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (hasErrors(errors)) return;
    setSaving(true);
    try {
      await saveProfile(form);
      toast.success('Профиль обновлён');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  // объект для toggleFavorite из записи избранного
  const removeFav = (fav) => toggleFavorite({ id: fav.objectId, title: fav.title, name: fav.name, type: fav.type, magnitude: fav.magnitude });

  return (
    <div className="profile">
      <section className="profile__card panel">
        <span className="avatar avatar--xl">{initials(user.displayName)}</span>
        <div className="profile__who">
          <h1>{user.displayName}</h1>
          <p className="muted">{user.email}</p>
          <p className="muted small">С нами с {formatDate(profile.createdAt ?? user.createdAt)}</p>
        </div>
        <dl className="profile__counters">
          <div><dt>Ночей</dt><dd>{sessions.length}</dd></div>
          <div><dt>Избранное</dt><dd>{count}</dd></div>
        </dl>
        <button type="button" className="btn btn--ghost" onClick={signOut}>Выйти</button>
      </section>

      <div className="grid grid--2">
        <form className="panel form" onSubmit={handleSave} noValidate>
          <h3 className="panel__title">Данные наблюдателя</h3>
          <TextInput label="Имя" value={form.displayName} onChange={set('displayName')} error={touched ? errors.displayName : undefined} />
          <div className="form-row">
            <TextInput label="Место наблюдений" value={form.site} onChange={set('site')} />
            <TextInput label="Широта, °" type="number" step="0.01" value={form.latitude} onChange={set('latitude')}
              error={touched ? errors.latitude : undefined} hint="Влияет на высоту объектов" />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? 'Сохраняем…' : 'Сохранить'}</button>
          </div>
        </form>

        <section className="panel">
          <h3 className="panel__title">Настройки интерфейса</h3>
          <label className="switch">
            <input type="checkbox" checked={redMode} onChange={toggleRedMode} />
            <span className="switch__track"><span className="switch__thumb" /></span>
            Красный ночной режим
          </label>
          <label className="field">
            <span className="field__label">Объектов на странице каталога</span>
            <select className="input select" value={pageSize} onChange={(e) => setPreference('pageSize', Number(e.target.value))}>
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <h3 className="panel__title">Недавняя активность</h3>
          {recent.length === 0 ? <p className="muted">Пока нет ночей наблюдений.</p> : (
            <ul className="recent">
              {recent.map((s) => {
                const sum = summarizeResults(s.results);
                return (
                  <li key={s.id}>
                    <Link to={`/sessions/${s.id}`} className="recent__row">
                      <span><b>{s.title}</b><small>{formatDate(s.date)}</small></span>
                      <span className="recent__score">{s.status === 'completed' ? `${sum.seen}/${sum.total}` : 'план'}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <h3 className="panel__title">Избранные объекты</h3>
        {favLoading && <Spinner label="Загружаем избранное…" />}
        {!favLoading && favorites.length === 0 && (
          <EmptyState icon="☆" title="Избранное пусто" text="Отмечайте объекты звёздочкой в каталоге."
            action={<Link to="/catalog" className="btn btn--primary btn--sm">В каталог</Link>} />
        )}
        <ul className="fav-list">
          {favorites.map((f) => <FavoriteRow key={f.objectId} fav={f} onSave={updateNote} onRemove={removeFav} />)}
        </ul>
      </section>
    </div>
  );
}
