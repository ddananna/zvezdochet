import { useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from './useFetch';
import * as sessionService from '../services/sessionService';
import { simulateSession, summarizeResults } from '../services/observationEngine';

// Бизнес-логика «ночей наблюдений»: план → проведение → результаты
export function useSessions() {
  const { user } = useAuth();
  const toast = useToast();
  const uid = user?.uid;

  const { data, loading, error, reload, setData } = useFetch(
    () => sessionService.listSessions(uid),
    `sessions:${uid}`,
    { enabled: Boolean(uid) },
  );
  const sessions = useMemo(() => data ?? [], [data]);

  const plan = useCallback(async (values, telescope) => {
    const created = await sessionService.createSession(uid, values, telescope);
    setData((list) => [created, ...(list ?? [])]);
    toast.success('Ночь наблюдений запланирована');
    return created;
  }, [uid, setData, toast]);

  const remove = useCallback(async (session) => {
    await sessionService.deleteSession(uid, session.id);
    setData((list) => (list ?? []).filter((s) => s.id !== session.id));
    toast.success('Сеанс удалён');
  }, [uid, setData, toast]);

  return { sessions, loading, error, reload, plan, remove };
}

export function useSession(sessionId) {
  const { user } = useAuth();
  const toast = useToast();
  const uid = user?.uid;

  const { data: session, loading, error, reload, setData } = useFetch(
    () => sessionService.getSession(uid, sessionId),
    `session:${uid}:${sessionId}`,
    { enabled: Boolean(uid) },
  );

  const run = useCallback(async () => {
    const outcome = simulateSession(session);
    const saved = await sessionService.saveSessionResults(uid, session.id, outcome);
    setData((s) => ({ ...s, ...saved }));
    const summary = summarizeResults(outcome.results);
    toast.success(`Наблюдение завершено: найдено ${summary.seen} из ${summary.total}`);
    return summary;
  }, [uid, session, setData, toast]);

  const updatePlan = useCallback(async (values, telescope) => {
    const patch = await sessionService.updateSessionPlan(uid, session.id, values, telescope);
    setData((s) => ({ ...s, ...patch }));
    toast.success('План обновлён');
  }, [uid, session, setData, toast]);

  const remove = useCallback(async () => {
    await sessionService.deleteSession(uid, session.id);
    toast.success('Сеанс удалён');
  }, [uid, session, toast]);

  return { session, loading, error, reload, run, updatePlan, remove };
}
