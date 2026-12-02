import {
  collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { ApiError, toFriendlyError } from './apiUtils';

const sessionsCol = (uid) => collection(db, 'users', uid, 'sessions');

const fromDoc = (d) => {
  const data = d.data();
  return {
    id: d.id,
    ...data,
    results: data.results ?? [],
    createdAt: data.createdAt?.toDate?.() ?? new Date(),
    completedAt: data.completedAt?.toDate?.() ?? null,
  };
};

// В сеанс сохраняем «снимок» целей и инструмента — план не ломается при их изменении
export const toTargetSnapshot = (o) => ({
  id: o.id,
  title: o.title,
  name: o.name,
  type: o.type,
  magnitude: o.magnitude,
  sizeArcmin: o.sizeArcmin,
  decDeg: o.decDeg,
});

const serialize = (s, telescope) => ({
  title: s.title.trim(),
  date: s.date,
  site: s.site.trim(),
  bortle: Number(s.bortle),
  seeing: Number(s.seeing),
  moon: Number(s.moon),
  latitude: Number(s.latitude),
  telescopeId: s.telescopeId,
  telescope: { name: telescope.name, aperture: telescope.aperture, type: telescope.type },
  targets: s.targets.map(toTargetSnapshot),
});

export async function listSessions(uid) {
  try {
    const snap = await getDocs(query(sessionsCol(uid), orderBy('date', 'desc')));
    return snap.docs.map(fromDoc);
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function getSession(uid, id) {
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) throw new ApiError('Некорректный идентификатор сеанса', 400);
  try {
    const snap = await getDoc(doc(sessionsCol(uid), id));
    if (!snap.exists()) throw new ApiError('Сеанс не найден', 404);
    return fromDoc(snap);
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function createSession(uid, data, telescope) {
  try {
    const payload = { ...serialize(data, telescope), status: 'planned', results: [], durationMin: 0 };
    const ref = await addDoc(sessionsCol(uid), { ...payload, createdAt: serverTimestamp() });
    return { id: ref.id, ...payload, createdAt: new Date(), completedAt: null };
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function updateSessionPlan(uid, id, data, telescope) {
  try {
    const payload = serialize(data, telescope);
    await updateDoc(doc(sessionsCol(uid), id), { ...payload, updatedAt: serverTimestamp() });
    return payload;
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function saveSessionResults(uid, id, { results, durationMin }) {
  try {
    const patch = { status: 'completed', results, durationMin, completedAt: serverTimestamp() };
    await updateDoc(doc(sessionsCol(uid), id), patch);
    return { ...patch, completedAt: new Date() };
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function deleteSession(uid, id) {
  try {
    await deleteDoc(doc(sessionsCol(uid), id));
  } catch (error) {
    throw toFriendlyError(error);
  }
}
