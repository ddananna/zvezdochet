import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../services/storage';

const PreferencesContext = createContext(null);

const DEFAULTS = { redMode: false, pageSize: 12 };

// Настройки интерфейса доступны и гостям — хранятся локально
export function PreferencesProvider({ children }) {
  const [prefs, setPrefs] = useState(() => ({ ...DEFAULTS, ...storage.get('preferences', {}) }));

  useEffect(() => {
    storage.set('preferences', prefs);
    document.documentElement.classList.toggle('red-mode', prefs.redMode);
  }, [prefs]);

  const setPreference = useCallback((key, value) => setPrefs((p) => ({ ...p, [key]: value })), []);
  const toggleRedMode = useCallback(() => setPrefs((p) => ({ ...p, redMode: !p.redMode })), []);

  const value = useMemo(() => ({ ...prefs, setPreference, toggleRedMode }), [prefs, setPreference, toggleRedMode]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences вне PreferencesProvider');
  return ctx;
}
