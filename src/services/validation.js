import { TELESCOPE_TYPES, MOUNTS } from './models';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const passwordChecks = (password = '') => [
  { id: 'length', label: 'Минимум 8 символов', ok: password.length >= 8 },
  { id: 'digit', label: 'Хотя бы одна цифра', ok: /\d/.test(password) },
  { id: 'special', label: 'Хотя бы один спецсимвол', ok: /[^A-Za-zА-Яа-яЁё0-9\s]/.test(password) },
];

export function validateLogin({ email, password }) {
  const errors = {};
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Введите корректный email';
  if (!password) errors.password = 'Введите пароль';
  return errors;
}

export function validateSignup({ name, email, password, confirm }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Имя — минимум 2 символа';
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Введите корректный email';
  const failed = passwordChecks(password).find((c) => !c.ok);
  if (failed) errors.password = `Пароль: ${failed.label.toLowerCase()}`;
  if (!confirm) errors.confirm = 'Повторите пароль';
  else if (confirm !== password) errors.confirm = 'Пароли не совпадают';
  return errors;
}

export function validateTelescope(t) {
  const errors = {};
  const aperture = Number(t.aperture);
  const focal = Number(t.focalLength);
  if (t.name.trim().length < 2) errors.name = 'Название — минимум 2 символа';
  if (t.name.trim().length > 40) errors.name = 'Не длиннее 40 символов';
  if (!TELESCOPE_TYPES[t.type]) errors.type = 'Выберите тип';
  if (!MOUNTS[t.mount]) errors.mount = 'Выберите монтировку';
  if (!Number.isFinite(aperture) || aperture < 20 || aperture > 1000) errors.aperture = 'Апертура — от 20 до 1000 мм';
  if (!Number.isFinite(focal) || focal < 100 || focal > 5000) errors.focalLength = 'Фокус — от 100 до 5000 мм';
  if (t.notes.length > 300) errors.notes = 'Не длиннее 300 символов';
  return errors;
}

export function validateSession(s) {
  const errors = {};
  if (s.title.trim().length < 3) errors.title = 'Название — минимум 3 символа';
  if (!s.date) errors.date = 'Укажите дату';
  if (!s.site.trim()) errors.site = 'Укажите место';
  if (!s.telescopeId) errors.telescopeId = 'Выберите инструмент';
  if (!s.targets.length) errors.targets = 'Добавьте хотя бы одну цель';
  if (s.targets.length > 15) errors.targets = 'Не больше 15 целей за ночь';
  return errors;
}

export function validateProfile(p) {
  const errors = {};
  const lat = Number(p.latitude);
  if (p.displayName.trim().length < 2) errors.displayName = 'Имя — минимум 2 символа';
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) errors.latitude = 'Широта — от −90 до 90';
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
