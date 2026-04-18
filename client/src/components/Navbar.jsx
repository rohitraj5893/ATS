import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { HiMenuAlt2 } from 'react-icons/hi';
import { HiOutlineSun, HiOutlineMoon } from 'react-icons/hi';

export default function Navbar({ title, onMenuToggle }) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          className="navbar__menu-btn"
          onClick={onMenuToggle}
          aria-label="Toggle menu"
        >
          <HiMenuAlt2 />
        </button>
        <h1 className="navbar__title">{title}</h1>
      </div>

      <div className="navbar__actions">
        {/* Theme Toggle */}
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        >
          <span className="theme-toggle__track">
            <span className="theme-toggle__thumb">
              {theme === 'dark' ? <HiOutlineMoon /> : <HiOutlineSun />}
            </span>
          </span>
        </button>

        <div className="navbar__user">
          <div className="navbar__avatar">{initials}</div>
          <span className="navbar__user-name">{user?.name || 'User'}</span>
        </div>
      </div>
    </header>
  );
}
