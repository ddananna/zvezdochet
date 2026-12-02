import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePreferences } from '../context/PreferencesContext';

const FILTER_KEYS = ['type', 'season', 'con', 'difficulty', 'maxMag', 'nakedEye'];

// Состояние каталога живёт в URL: переживает перезагрузку и кнопки «назад/вперёд»
export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { pageSize: preferredSize } = usePreferences();

  const defaults = useMemo(() => ({
    q: '', type: '', season: '', con: '', difficulty: '', maxMag: '', nakedEye: '',
    sort: 'messier', order: 'asc', page: '1', size: String(preferredSize),
  }), [preferredSize]);

  const params = useMemo(() => {
    const result = {};
    Object.keys(defaults).forEach((k) => { result[k] = searchParams.get(k) ?? defaults[k]; });
    return result;
  }, [searchParams, defaults]);

  const update = useCallback((patch, { replace = false } = {}) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(patch).forEach(([k, v]) => {
        const value = v === null || v === undefined ? '' : String(v);
        if (value === '' || value === defaults[k]) next.delete(k);
        else next.set(k, value);
      });
      if (!('page' in patch)) next.delete('page');
      return next;
    }, { replace });
  }, [setSearchParams, defaults]);

  const resetFilters = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams();
      ['sort', 'order', 'size'].forEach((k) => prev.get(k) && next.set(k, prev.get(k)));
      return next;
    });
  }, [setSearchParams]);

  const activeFilters = FILTER_KEYS.filter((k) => params[k]).length + (params.q ? 1 : 0);

  return { params, update, resetFilters, activeFilters };
}
