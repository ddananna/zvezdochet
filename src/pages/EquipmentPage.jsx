import { useState } from 'react';
import { useTelescopes } from '../hooks/useTelescopes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { TELESCOPE_TYPES, MOUNTS } from '../services/models';
import { focalRatio, limitingMagnitude, maxUsefulMagnification } from '../services/telescopeService';
import { TelescopeForm } from '../components/equipment/TelescopeForm';
import { Modal, ConfirmDialog } from '../components/ui/Modal';
import { CardSkeleton, EmptyState, ErrorState } from '../components/ui/Feedback';

export default function EquipmentPage() {
  useDocumentTitle('Оборудование');
  const toast = useToast();
  const { telescopes, loading, error, reload, create, update, remove } = useTelescopes();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const closeForm = () => setEditing(null);
  const handleSubmit = async (values) => {
    if (editing === 'new') await create(values);
    else await update(editing.id, values);
    closeForm();
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await remove(deleting);
      setDeleting(null);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <header className="page-header page-header--row">
        <div>
          <h1>Оборудование</h1>
          <p className="muted">Апертура определяет, какие объекты вам доступны</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>+ Добавить инструмент</button>
      </header>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!error && loading && <div className="grid grid--cards"><CardSkeleton count={3} /></div>}
      {!error && !loading && telescopes.length === 0 && (
        <EmptyState icon="⌖" title="Инструментов пока нет"
          text="Добавьте телескоп или бинокль — даже 50-мм бинокль покажет десятки объектов Мессье."
          action={<button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>Добавить первый</button>} />
      )}

      <div className="grid grid--cards">
        {!loading && telescopes.map((t) => (
          <article key={t.id} className="card scope-card">
            <div className="scope-card__head">
              <span className="scope-card__icon" aria-hidden="true">{t.type === 'binoculars' ? '∞' : '⌖'}</span>
              <div>
                <h3>{t.name}</h3>
                <p className="muted">{TELESCOPE_TYPES[t.type]} · {MOUNTS[t.mount]}</p>
              </div>
            </div>
            <dl className="scope-card__specs">
              <div><dt>Апертура</dt><dd>{t.aperture} мм</dd></div>
              <div><dt>Фокус</dt><dd>{t.focalLength} мм</dd></div>
              <div><dt>Светосила</dt><dd>f/{focalRatio(t)}</dd></div>
              <div><dt>Проницание</dt><dd>{limitingMagnitude(t.aperture)}ᵐ</dd></div>
              <div><dt>Макс. увеличение</dt><dd>{maxUsefulMagnification(t)}×</dd></div>
            </dl>
            {t.notes && <p className="scope-card__notes">{t.notes}</p>}
            <div className="scope-card__actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(t)}>Изменить</button>
              <button type="button" className="btn btn--danger-ghost btn--sm" onClick={() => setDeleting(t)}>Удалить</button>
            </div>
          </article>
        ))}
      </div>

      <Modal open={Boolean(editing)} title={editing === 'new' ? 'Новый инструмент' : 'Редактирование'} onClose={closeForm}>
        {editing && <TelescopeForm initial={editing === 'new' ? null : editing} onSubmit={handleSubmit} onCancel={closeForm} />}
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} title="Удалить инструмент?" busy={busy}
        text={`«${deleting?.name}» будет удалён. Прошлые ночи наблюдений сохранятся.`}
        onConfirm={confirmDelete} onClose={() => setDeleting(null)} />
    </div>
  );
}
