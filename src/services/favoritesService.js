import {
  collection, doc, getDocs, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { storage } from './storage';
import { toFriendlyError } from './apiUtils';

const GUEST_KEY = 'guest-favorites';
const favoritesCol = (uid) => collection(db, 'users', uid, 'favorites');

export const toFavorite = (o, note = '') => ({
  objectId: o.id,
  title: o.title,
  name: o.name || '',
  type: o.type,
  magnitude: o.magnitude,
  note,
});

// Гость: избранное только в этом браузере
export const guestFavorites = {
  list: () => storage.get(GUEST_KEY, []),
  save: (items) => storage.set(GUEST_KEY, items),
  clear: () => storage.remove(GUEST_KEY),
};

export async function listFavorites(uid) {
  try {
    const snap = await getDocs(favoritesCol(uid));
    return snap.docs
      .map((d) => ({ ...d.data(), addedAt: d.data().addedAt?.toDate?.()?.toISOString() ?? new Date().toISOString() }))
      .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function addFavorite(uid, fav) {
  try {
    await setDoc(doc(favoritesCol(uid), fav.objectId), { ...fav, addedAt: serverTimestamp() });
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function updateFavoriteNote(uid, objectId, note) {
  try {
    await updateDoc(doc(favoritesCol(uid), objectId), { note });
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function removeFavorite(uid, objectId) {
  try {
    await deleteDoc(doc(favoritesCol(uid), objectId));
  } catch (error) {
    throw toFriendlyError(error);
  }
}

// После входа переносим гостевое избранное в аккаунт
export async function mergeGuestFavorites(uid, guestItems, existingIds) {
  const fresh = guestItems.filter((f) => !existingIds.has(f.objectId));
  if (!fresh.length) return 0;
  const batch = writeBatch(db);
  fresh.forEach((f) => batch.set(doc(favoritesCol(uid), f.objectId), { ...f, addedAt: serverTimestamp() }));
  await batch.commit();
  return fresh.length;
}
