import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { TextInput } from '../components/ui/FormField';
import { validateLogin, hasErrors } from '../services/validation';
import { Logo } from '../components/layout/Logo';

export default function LoginPage() {
  useDocumentTitle('Вход');
  const { signIn } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    setBusy(true);
    setServerError(null);
    try {
      await signIn(values);
      // редирект выполнит GuestOnlyRoute
    } catch (err) {
      setServerError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth container">
      <form className="auth__card" onSubmit={handleSubmit} noValidate>
        <Logo size={44} />
        <h1>С возвращением</h1>
        <p className="muted">
          {location.state?.from ? 'Войдите, чтобы открыть эту страницу' : 'Войдите, чтобы продолжить наблюдения'}
        </p>
        <TextInput label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
        <TextInput label="Пароль" type="password" autoComplete="current-password" value={values.password} onChange={set('password')} error={errors.password} />
        {serverError && <p className="form-error" role="alert">{serverError}</p>}
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>{busy ? 'Входим…' : 'Войти'}</button>
        <p className="auth__switch">Нет аккаунта? <Link to="/signup" state={location.state}>Зарегистрируйтесь</Link></p>
      </form>
    </div>
  );
}
