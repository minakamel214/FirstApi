import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { friendlyError } from '../lib/format';

export function RegisterPage() {
  const { register, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('أدخل البريد الإلكتروني وكلمة المرور');
      return;
    }
    try {
      setSubmitting(true);
      await register(email.trim(), password);
      await login(email.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(friendlyError(err, 'auth'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-panel__head">
        <h1 className="auth-panel__title">ابدأ دفترًا جديدًا</h1>
        <p className="auth-panel__sub">حساب واحد، ومساحة خاصة بمهامك وحدك.</p>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="form__error" role="alert">
            {error}
          </div>
        )}

        <div className="field">
          <label className="field__label" htmlFor="register-email">
            البريد الإلكتروني
          </label>
          <input
            id="register-email"
            className="field__control"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="register-password">
            كلمة المرور
          </label>
          <input
            id="register-password"
            className="field__control"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span className="field__hint">
            ٦ أحرف على الأقل، وتحتوي على حرف كبير وصغير ورقم ورمز خاص.
          </span>
        </div>

        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'جارٍ الإنشاء…' : 'إنشاء الحساب'}
          </button>
        </div>
      </form>

      <p className="auth-panel__aside">
        لديك حساب بالفعل؟ <Link to="/login">سجّل الدخول</Link>
      </p>
    </AuthLayout>
  );
}
