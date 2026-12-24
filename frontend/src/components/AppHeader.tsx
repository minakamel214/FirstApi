import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { Wordmark } from './Wordmark';

export function AppHeader() {
  const { email, logout } = useAuth();

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Wordmark />
        <div className="app-header__actions">
          {email && <span className="app-header__user" title={email}>{email}</span>}
          <ThemeToggle />
          <button type="button" className="btn btn--text" onClick={logout}>
            خروج
          </button>
        </div>
      </div>
    </header>
  );
}
