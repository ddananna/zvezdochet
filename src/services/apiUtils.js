export class ApiError extends Error {
  constructor(message, code = 'unknown') {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

export const isAbortError = (error) => error?.name === 'AbortError';

export function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    }, { once: true });
  });
}

export const randomLatency = (min = 250, max = 850) => Math.round(min + Math.random() * (max - min));

export function toFriendlyError(error) {
  if (!error) return null;
  if (error instanceof ApiError) return error;
  if (error.code === 'unavailable' || !navigator.onLine) return new ApiError('Нет подключения к сети', 'offline');
  if (error.code === 'permission-denied') return new ApiError('Недостаточно прав для этого действия', 'forbidden');
  return new ApiError(error.message || 'Что-то пошло не так', error.code || 'unknown');
}
