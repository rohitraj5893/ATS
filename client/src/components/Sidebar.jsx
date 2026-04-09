import { NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineViewGrid, HiOutlineUpload, HiOutlineChartBar, HiOutlineBriefcase, HiOutlineLogout, HiX } from 'react-icons/hi';
import { RiAiGenerate2 } from 'react-icons/ri';

const navItems = [
  { to: '/dashboard', icon: HiOutlineViewGrid, label: 'Dashboard' },
  { to: '/upload', icon: HiOutlineUpload, label: 'Upload Resume' },
  { to: '/analyses', icon: HiOutlineChartBar, label: 'Analyses' },
  { to: '/jobs', icon: HiOutlineBriefcase, label: 'Job Board' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className={`app-layout__sidebar ${isOpen ? 'app-layout__sidebar--open' : ''}`}>
      <div className="sidebar__logo">
        <Link to="/" className="sidebar__logo-link">
          <div className="sidebar__logo-icon">
            <RiAiGenerate2 />
          </div>
          <span className="sidebar__logo-text">ATS Analyzer</span>
        </Link>
        {/* Close button for mobile */}
        <button className="sidebar__close-btn" onClick={onClose} aria-label="Close menu">
          <HiX />
        </button>
      </div>

      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <item.icon className="sidebar__link-icon" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__bottom">
        <button className="sidebar__link" onClick={handleLogout} style={{ width: '100%' }}>
          <HiOutlineLogout className="sidebar__link-icon" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
