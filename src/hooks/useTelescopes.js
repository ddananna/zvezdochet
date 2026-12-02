import { useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from './useFetch';
import * as telescopeService from '../services/telescopeService';

export function useTelescopes() {
  const { user } = useAuth();
  const toast = useToast();
  const uid = user?.uid;

  const { data, loading, error, reload, setData } = useFetch(
    () => telescopeService.listTelescopes(uid),
    `telescopes:${uid}`,
    { enabled: Boolean(uid) },
  );

  const create = useCallback(async (values) => {
    const created = await telescopeService.createTelescope(uid, values);
    setData((list) => [created, ...(list ?? [])]);
    toast.success(`«${created.name}» добавлен`);
    return created;
  }, [uid, setData, toast]);

  const update = useCallback(async (id, values) => {
    const patch = await telescopeService.updateTelescope(uid, id, values);
    setData((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    toast.success('Изменения сохранены');
  }, [uid, setData, toast]);

  const remove = useCallback(async (telescope) => {
    await telescopeService.deleteTelescope(uid, telescope.id);
    setData((list) => list.filter((t) => t.id !== telescope.id));
    toast.success(`«${telescope.name}» удалён`);
  }, [uid, setData, toast]);

  return { telescopes: data ?? [], loading, error, reload, create, update, remove };
}
