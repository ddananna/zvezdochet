import { useCallback, useEffect, useRef, useState } from 'react';
import { isAbortError } from '../services/apiUtils';

/**
 * Загрузка данных с состояниями loading / error / data.
 * key — строка-ключ запроса: пока он не меняется, повторного запроса нет.
 */
export function useFetch(fetcher, key, { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const [reloadToken, setReloadToken] = useState(0);
  const requestIdRef = useRef(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    if (!enabled) {
      setState((s) => ({ ...s, loading: false }));
      return undefined;
    }
    const requestId = ++requestIdRef.current;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    fetcherRef.current(controller.signal)
      .then((data) => {
        // устаревший ответ не перезапишет более новый
        if (requestId === requestIdRef.current) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (isAbortError(error) || requestId !== requestIdRef.current) return;
        setState((s) => ({ data: s.data, loading: false, error }));
      });

    return () => controller.abort();
  }, [key, enabled, reloadToken]);

  const reload = useCallback(() => setReloadToken((t) => t + 1), []);
  const setData = useCallback((updater) => setState((s) => ({
    ...s,
    data: typeof updater === 'function' ? updater(s.data) : updater,
  })), []);

  return { ...state, reload, setData };
}
