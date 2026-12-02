import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebase';
import { createUserProfile } from './userService';
import { ApiError } from './apiUtils';

const AUTH_ERRORS = {
  'auth/email-already-in-use': 'Этот email уже зарегистрирован',
  'auth/invalid-email': 'Некорректный email',
  'auth/weak-password': 'Слишком простой пароль',
  'auth/invalid-credential': 'Неверный email или пароль',
  'auth/wrong-password': 'Неверный email или пароль',
  'auth/user-not-found': 'Пользователь не найден',
  'auth/too-many-requests': 'Слишком много попыток. Попробуйте позже',
  'auth/network-request-failed': 'Нет соединения с сервером',
};

const toAuthError = (error) => new ApiError(AUTH_ERRORS[error.code] || 'Не удалось выполнить вход', error.code);

const ensureConfigured = () => {
  if (!isFirebaseConfigured) throw new ApiError('Firebase не настроен: заполните .env (см. README)', 'config');
};

const mapUser = (u) => (u ? {
  uid: u.uid,
  email: u.email,
  displayName: u.displayName || u.email?.split('@')[0] || 'Наблюдатель',
  createdAt: u.metadata?.creationTime,
} : null);

export function subscribeToAuth(callback) {
  if (!isFirebaseConfigured) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (u) => callback(mapUser(u)));
}

export async function signUp({ name, email, password }) {
  ensureConfigured();
  try {
    await setPersistence(auth, browserLocalPersistence);
    const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(user, { displayName: name.trim() });
    await createUserProfile(user.uid, { displayName: name.trim(), email: user.email });
    return mapUser({ ...user, displayName: name.trim() });
  } catch (error) {
    throw toAuthError(error);
  }
}

export async function signIn({ email, password }) {
  ensureConfigured();
  try {
    await setPersistence(auth, browserLocalPersistence);
    const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
    return mapUser(user);
  } catch (error) {
    throw toAuthError(error);
  }
}

export const signOut = () => fbSignOut(auth);

export async function renameCurrentUser(displayName) {
  if (auth.currentUser) await updateProfile(auth.currentUser, { displayName });
}
