import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';
import { getUserProfile, updateUserProfile } from '../services/userService';
import { DEFAULT_LATITUDE } from '../services/models';

const AuthContext = createContext(null);

const EMPTY_PROFILE = { site: 'Алматы', latitude: DEFAULT_LATITUDE, createdAt: null };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => authService.subscribeToAuth(async (nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      try {
        setProfile({ ...EMPTY_PROFILE, ...(await getUserProfile(nextUser.uid)) });
      } catch {
        setProfile(EMPTY_PROFILE);
      }
    } else {
      setProfile(EMPTY_PROFILE);
    }
    setInitializing(false);
  }), []);

  const signIn = useCallback(async (credentials) => {
    const u = await authService.signIn(credentials);
    setUser(u);
    return u;
  }, []);

  const signUp = useCallback(async (data) => {
    const u = await authService.signUp(data);
    setUser(u);
    return u;
  }, []);

  const signOut = useCallback(() => authService.signOut(), []);

  const saveProfile = useCallback(async ({ displayName, site, latitude }) => {
    if (!user) return;
    const patch = { displayName: displayName.trim(), site: site.trim(), latitude: Number(latitude) };
    await updateUserProfile(user.uid, patch);
    await authService.renameCurrentUser(patch.displayName);
    setUser((u) => ({ ...u, displayName: patch.displayName }));
    setProfile((p) => ({ ...p, ...patch }));
  }, [user]);

  const value = useMemo(() => ({
    user,
    profile,
    initializing,
    isAuthenticated: Boolean(user),
    signIn,
    signUp,
    signOut,
    saveProfile,
  }), [user, profile, initializing, signIn, signUp, signOut, saveProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth вне AuthProvider');
  return ctx;
}
