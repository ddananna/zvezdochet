import { useMemo } from 'react';
import { useFavoritesContext } from '../context/FavoritesContext';
import { OBJECT_TYPES } from '../services/models';

// Бизнес-логика избранного: переключение, заметки, группировка по типам
export function useFavorites() {
  const ctx = useFavoritesContext();

  const grouped = useMemo(() => Object.keys(OBJECT_TYPES)
    .map((type) => ({ type, items: ctx.favorites.filter((f) => f.type === type) }))
    .filter((g) => g.items.length), [ctx.favorites]);

  return { ...ctx, grouped, count: ctx.favorites.length };
}
