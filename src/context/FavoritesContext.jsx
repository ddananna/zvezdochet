import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import * as favoritesService from '../services/favoritesService';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState(() => favoritesService.guestFavorites.list());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Смена пользователя: гость → локальные, аккаунт → Firestore (+ перенос гостевых)
  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setItems(favoritesService.guestFavorites.list());
      return undefined;
    }
    setLoading(true);
    setError(null);
    (async () => {
      try {
        let remote = await favoritesService.listFavorites(user.uid);
        const guest = favoritesService.guestFavorites.list();
        const merged = await favoritesService.mergeGuestFavorites(user.uid, guest, new Set(remote.map((f) => f.objectId)));
        if (merged) {
          remote = await favoritesService.listFavorites(user.uid);
          toast.info(`Гостевое избранное перенесено в аккаунт: ${merged}`);
        }
        favoritesService.guestFavorites.clear();
        if (!cancelled) setItems(remote);
      } catch (e) {
        if (!cancelled) setError(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user, toast]);

  const persistGuest = useCallback((next) => {
    favoritesService.guestFavorites.save(next);
    return next;
  }, []);

  const ids = useMemo(() => new Set(items.map((f) => f.objectId)), [items]);
  const isFavorite = useCallback((objectId) => ids.has(objectId), [ids]);

  const toggleFavorite = useCallback(async (object) => {
    const exists = ids.has(object.id);
    const prev = items;
    const fav = { ...favoritesService.toFavorite(object), addedAt: new Date().toISOString() };
    const next = exists ? items.filter((f) => f.objectId !== object.id) : [fav, ...items];
    setItems(user ? next : persistGuest(next));
    try {
      if (user) {
        if (exists) await favoritesService.removeFavorite(user.uid, object.id);
        else await favoritesService.addFavorite(user.uid, favoritesService.toFavorite(object));
      }
      toast.success(exists ? `${object.title} убран из избранного` : `${object.title} в избранном`);
    } catch (e) {
      setItems(prev);
      toast.error(e.message);
    }
  }, [ids, items, user, persistGuest, toast]);

  const updateNote = useCallback(async (objectId, note) => {
    const prev = items;
    const next = items.map((f) => (f.objectId === objectId ? { ...f, note } : f));
    setItems(user ? next : persistGuest(next));
    try {
      if (user) await favoritesService.updateFavoriteNote(user.uid, objectId, note);
      toast.success('Заметка сохранена');
    } catch (e) {
      setItems(prev);
      toast.error(e.message);
    }
  }, [items, user, persistGuest, toast]);

  const value = useMemo(() => ({
    favorites: items, loading, error, isFavorite, toggleFavorite, updateNote, isGuest: !user,
  }), [items, loading, error, isFavorite, toggleFavorite, updateNote, user]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavoritesContext() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites вне FavoritesProvider');
  return ctx;
}
