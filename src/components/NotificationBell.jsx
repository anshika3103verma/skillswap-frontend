import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const socket = io(import.meta.env.VITE_API_URL);

export default function NotificationBell() {
  const {} = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [open,          setOpen]          = useState(false);
  const dropdownRef = useRef(null);

  const unread = notifications.filter(n => !n.read).length;

  useEffect(() => {
    fetchNotifications();
    socket.on('new_notification', (notif) => {
      setNotifications(prev => [notif, ...prev]);
    });
    return () => socket.off('new_notification');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const fetchNotifications = async () => {
    try { const { data } = await API.get('/notifications'); setNotifications(data); }
    catch (err) { console.error(err); }
  };

  const markAllRead = async () => {
    try {
      await API.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) { console.error(err); }
  };

  const clearAll = async () => {
    try { await API.delete('/notifications/clear'); setNotifications([]); }
    catch (err) { console.error(err); }
  };

  const TYPE_ICONS = {
    swap_request:   '🔄',
    swap_accepted:  '✅',
    swap_rejected:  '❌',
    swap_completed: '🎉',
    new_review:     '⭐',
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>
      {/* Bell button */}
      <button onClick={() => { setOpen(!open); if (!open) markAllRead(); }}
        style={{ position: 'relative', background: 'transparent', border: '1px solid #1e2a3a', borderRadius: '50%', width: 36, height: 36, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, transition: 'border-color 0.2s' }}
        onMouseEnter={e => e.currentTarget.style.borderColor = '#3b82f6'}
        onMouseLeave={e => e.currentTarget.style.borderColor = '#1e2a3a'}
      >
        🔔
        {unread > 0 && (
          <span style={{ position: 'absolute', top: -4, right: -4, background: '#ef4444', color: '#fff', borderRadius: '50%', width: 16, height: 16, fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #080c14' }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{ position: 'absolute', top: 44, right: 0, width: 320, background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16, boxShadow: '0 20px 60px #00000066', zIndex: 100, overflow: 'hidden', fontFamily: "'Sora',sans-serif" }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #1e2a3a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 14 }}>Notifications</span>
            <div style={{ display: 'flex', gap: 8 }}>
              {notifications.length > 0 && (
                <button onClick={clearAll} style={{ fontSize: 11, color: '#475569', background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'Sora',sans-serif" }}>Clear all</button>
              )}
            </div>
          </div>
          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 16px', color: '#334155', fontSize: 13 }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🔔</div>
                No notifications yet
              </div>
            ) : (
              notifications.map(n => (
                <div key={n._id} style={{ padding: '12px 16px', borderBottom: '1px solid #0f172a', background: n.read ? 'transparent' : '#0f1d2e', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{TYPE_ICONS[n.type] || '🔔'}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 13, color: '#e2e8f0', marginBottom: 2, lineHeight: 1.5 }}>{n.message}</p>
                    <p style={{ fontSize: 11, color: '#334155' }}>{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  {!n.read && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#3b82f6', flexShrink: 0, marginTop: 4 }} />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}