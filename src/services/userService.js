import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { DEFAULT_LATITUDE } from './models';
import { toFriendlyError } from './apiUtils';

const userRef = (uid) => doc(db, 'users', uid);

export async function createUserProfile(uid, { displayName, email }) {
  await setDoc(userRef(uid), {
    displayName,
    email,
    site: 'Алматы',
    latitude: DEFAULT_LATITUDE,
    createdAt: serverTimestamp(),
  }, { merge: true });
}

export async function getUserProfile(uid) {
  try {
    const snap = await getDoc(userRef(uid));
    const data = snap.exists() ? snap.data() : {};
    return {
      site: data.site ?? 'Алматы',
      latitude: data.latitude ?? DEFAULT_LATITUDE,
      displayName: data.displayName ?? '',
      createdAt: data.createdAt?.toDate?.() ?? null,
    };
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function updateUserProfile(uid, patch) {
  try {
    await setDoc(userRef(uid), { ...patch, updatedAt: serverTimestamp() }, { merge: true });
  } catch (error) {
    throw toFriendlyError(error);
  }
}
