import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: '#080c14', borderBottom: '1px solid #1e2a3a',
      padding: '0 24px', display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', position: 'sticky', top: 0, zIndex: 50,
      fontFamily: "'Sora', sans-serif", height: 65,
    }}>
      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none', fontSize: 20, fontWeight: 800, color: '#f1f5f9' }}>
        Skill<span style={{ color: '#3b82f6' }}>Swap</span> 🔄
      </Link>

      {/* Nav Links + Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {user ? (
          <>
            {/* Nav links */}
            {[
              { to: '/',        label: 'Browse'   },
              { to: '/swaps',   label: 'My Swaps' },
              { to: '/profile', label: 'Profile'  },
            ].map(link => (
              <Link key={link.to} to={link.to} style={{ color: '#475569', textDecoration: 'none', fontSize: 14, fontWeight: 500, padding: '6px 12px', borderRadius: 8, transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = '#f1f5f9'}
                onMouseLeave={e => e.target.style.color = '#475569'}
              >
                {link.label}
              </Link>
            ))}

            {/* Chat Button — separate highlighted box */}
            <Link to="/chat" style={{
              textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6,
              background: '#0d1423', border: '1px solid #2563eb44',
              color: '#60a5fa', padding: '7px 16px', borderRadius: 100,
              fontSize: 14, fontWeight: 600, transition: 'all 0.2s',
              marginLeft: 4,
            }}
              onMouseEnter={e => { e.currentTarget.style.background = '#1e3a5f'; e.currentTarget.style.borderColor = '#2563eb'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#0d1423'; e.currentTarget.style.borderColor = '#2563eb44'; }}
            >
              <span style={{ fontSize: 16 }}>💬</span>
              <span>Chat</span>
            </Link>



            {/* Avatar */}
              <NotificationBell /> 
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 14, marginLeft: 4 }}
              title={user.name}>
              {user?.name?.[0]?.toUpperCase()}
            </div>

            {/* Logout */}
            <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid #1e2a3a', color: '#475569', padding: '7px 16px', borderRadius: 100, fontSize: 13, cursor: 'pointer', fontFamily: "'Sora', sans-serif", transition: 'all 0.2s', marginLeft: 4 }}
              onMouseEnter={e => { e.target.style.borderColor = '#7f1d1d'; e.target.style.color = '#ef4444'; }}
              onMouseLeave={e => { e.target.style.borderColor = '#1e2a3a'; e.target.style.color = '#475569'; }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: '#475569', textDecoration: 'none', fontSize: 14, fontWeight: 500, padding: '6px 12px' }}>
              Login
            </Link>
            <Link to="/register" style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb)', color: '#fff', textDecoration: 'none', padding: '8px 20px', borderRadius: 100, fontSize: 14, fontWeight: 700 }}>
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;