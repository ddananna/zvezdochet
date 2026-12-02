import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { toFriendlyError } from './apiUtils';

const telescopesCol = (uid) => collection(db, 'users', uid, 'telescopes');

const serialize = (t) => ({
  name: t.name.trim(),
  type: t.type,
  mount: t.mount,
  aperture: Number(t.aperture),
  focalLength: Number(t.focalLength),
  notes: t.notes.trim(),
});

const fromDoc = (d) => {
  const data = d.data();
  return { id: d.id, ...data, createdAt: data.createdAt?.toDate?.() ?? new Date() };
};

export async function listTelescopes(uid) {
  try {
    const snap = await getDocs(query(telescopesCol(uid), orderBy('createdAt', 'desc')));
    return snap.docs.map(fromDoc);
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function createTelescope(uid, data) {
  try {
    const payload = serialize(data);
    const ref = await addDoc(telescopesCol(uid), { ...payload, createdAt: serverTimestamp() });
    return { id: ref.id, ...payload, createdAt: new Date() };
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function updateTelescope(uid, id, data) {
  try {
    const payload = serialize(data);
    await updateDoc(doc(telescopesCol(uid), id), { ...payload, updatedAt: serverTimestamp() });
    return payload;
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function deleteTelescope(uid, id) {
  try {
    await deleteDoc(doc(telescopesCol(uid), id));
  } catch (error) {
    throw toFriendlyError(error);
  }
}

// Производные характеристики инструмента
export const focalRatio = (t) => (t.focalLength / t.aperture).toFixed(1);
export const maxUsefulMagnification = (t) => Math.round(t.aperture * 2);
export const limitingMagnitude = (aperture) => Number((2.7 + 5 * Math.log10(aperture)).toFixed(1));
