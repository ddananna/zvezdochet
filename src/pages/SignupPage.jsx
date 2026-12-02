import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { TextInput } from '../components/ui/FormField';
import { validateSignup, passwordChecks, hasErrors } from '../services/validation';
import { Logo } from '../components/layout/Logo';

export default function SignupPage() {
  useDocumentTitle('Регистрация');
  const { signUp } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);

  const errors = useMemo(() => validateSignup(values), [values]);
  const checks = passwordChecks(values.password);
  const strength = checks.filter((c) => c.ok).length;

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
  const show = (key) => (touched[key] ? errors[key] : undefined);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirm: true });
    if (hasErrors(errors)) return;
    setBusy(true);
    setServerError(null);
    try {
      await signUp(values);
    } catch (err) {
      setServerError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth container">
      <form className="auth__card" onSubmit={handleSubmit} noValidate>
        <Logo size={44} />
        <h1>Новый наблюдатель</h1>
        <p className="muted">Аккаунт сохранит ваши телескопы, ночи наблюдений и избранное</p>
        <TextInput label="Имя" autoComplete="name" value={values.name} onChange={set('name')} onBlur={blur('name')} error={show('name')} />
        <TextInput label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} onBlur={blur('email')} error={show('email')} />
        <TextInput label="Пароль" type="password" autoComplete="new-password" value={values.password}
          onChange={set('password')} onBlur={blur('password')} error={show('password')} />
        <div className="strength" aria-live="polite">
          <div className={`strength__bar strength__bar--${strength}`}><span /><span /><span /></div>
          <ul>
            {checks.map((c) => <li key={c.id} className={c.ok ? 'is-ok' : ''}>{c.ok ? '✓' : '○'} {c.label}</li>)}
          </ul>
        </div>
        <TextInput label="Повторите пароль" type="password" autoComplete="new-password" value={values.confirm}
          onChange={set('confirm')} onBlur={blur('confirm')} error={show('confirm')} />
        {serverError && <p className="form-error" role="alert">{serverError}</p>}
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>{busy ? 'Создаём аккаунт…' : 'Зарегистрироваться'}</button>
        <p className="auth__switch">Уже есть аккаунт? <Link to="/login" state={location.state}>Войти</Link></p>
      </form>
    </div>
  );
}
