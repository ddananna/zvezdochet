import { AuthProvider } from './AuthContext';
import { ToastProvider } from './ToastContext';
import { PreferencesProvider } from './PreferencesContext';
import { FavoritesProvider } from './FavoritesContext';

export function AppProviders({ children }) {
  return (
    <PreferencesProvider>
      <ToastProvider>
        <AuthProvider>
          <FavoritesProvider>{children}</FavoritesProvider>
        </AuthProvider>
      </ToastProvider>
    </PreferencesProvider>
  );
}
