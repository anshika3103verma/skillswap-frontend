import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const socket = io(import.meta.env.VITE_API_URL.replace('/api', ''));

const AVATAR_COLORS = ['#1d4ed8', '#0891b2', '#dc2626', '#16a34a', '#7c3aed', '#ea580c'];

const getColor = (name) => {
  if (!name) return AVATAR_COLORS[0];
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
};

export default function Chat() {
  const { user } = useAuth();
  const [users,       setUsers]       = useState([]);
  const [activeUser,  setActiveUser]  = useState(null);
  const [messages,    setMessages]    = useState([]);
  const [input,       setInput]       = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typing,      setTyping]      = useState(false);
  const [search,      setSearch]      = useState('');
  const [unread,      setUnread]      = useState({});

  const messagesEndRef   = useRef(null);
  const typingTimeoutRef = useRef(null);
  const inputRef         = useRef(null);

  useEffect(() => {
    fetchUsers();
    socket.emit('user_join', user._id);

    socket.on('online_users', (u) => setOnlineUsers(u));

    socket.on('receive_message', (msg) => {
      setMessages(prev => {
        const exists = prev.some(m =>
          m.senderId === msg.senderId &&
          m.message  === msg.message  &&
          Math.abs(new Date(m.timestamp) - new Date(msg.timestamp)) < 1000
        );
        if (exists) return prev;
        return [...prev, msg];
      });
      setActiveUser(current => {
        if (!current || current._id !== msg.senderId) {
          setUnread(prev => ({ ...prev, [msg.senderId]: (prev[msg.senderId] || 0) + 1 }));
        }
        return current;
      });
    });

    socket.on('user_typing',      () => setTyping(true));
    socket.on('user_stop_typing', () => setTyping(false));

    return () => {
      socket.off('online_users');
      socket.off('receive_message');
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
   // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (activeUser) {
      fetchHistory(activeUser._id);
      setUnread(prev => ({ ...prev, [activeUser._id]: 0 }));
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUser]);

  const fetchUsers = async () => {
    try {
      const { data } = await API.get('/messages/users');
      setUsers(data);
    } catch (err) { console.error(err); }
  };

  const fetchHistory = async (userId) => {
    try {
      const { data } = await API.get(`/messages/history/${userId}`);
      setMessages(data.map(m => ({
        senderId:   m.sender._id,
        senderName: m.sender.name,
        message:    m.message,
        timestamp:  m.createdAt,
      })));
    } catch (err) { console.error(err); }
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeUser) return;
    const msg = input.trim();
    setInput('');
    try {
      await API.post('/messages/send', { receiverId: activeUser._id, message: msg });
    } catch (err) { console.error(err); }
    socket.emit('private_message', {
      senderId:   user._id,
      senderName: user.name,
      receiverId: activeUser._id,
      message:    msg,
    });
    socket.emit('stop_typing', { senderId: user._id, receiverId: activeUser._id });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    if (!activeUser) return;
    socket.emit('typing', { senderId: user._id, receiverId: activeUser._id, senderName: user.name });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { senderId: user._id, receiverId: activeUser._id });
    }, 1500);
  };

  const formatTime = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const formatDate = (ts) => {
    const d         = new Date(ts);
    const today     = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString())     return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString();
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const groupedMessages = messages.reduce((acc, msg) => {
    const date = formatDate(msg.timestamp);
    if (!acc[date]) acc[date] = [];
    acc[date].push(msg);
    return acc;
  }, {});

  return (
    <div style={{ background: '#080c14', height: 'calc(100vh - 65px)', display: 'flex', fontFamily: "'Sora', sans-serif", overflow: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e2a3a; border-radius: 10px; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
        .msg-bubble     { animation: fadeIn 0.25s ease; }
        .user-row:hover { background: #0d1423 !important; }
        .send-btn:hover { transform: scale(1.08); }
        .online-dot     { animation: pulse 2s infinite; }
      `}</style>

      {/* ── SIDEBAR ── */}
      <div style={{ width: 300, borderRight: '1px solid #1e2a3a', display: 'flex', flexDirection: 'column', background: '#080c14', flexShrink: 0 }}>

        <div style={{ padding: '20px 16px 14px', borderBottom: '1px solid #1e2a3a' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', marginBottom: 14 }}>💬 Messages</h2>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#334155', fontSize: 13 }}>🔍</span>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search people..."
              style={{ width: '100%', background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 100, padding: '8px 14px 8px 34px', color: '#e2e8f0', fontSize: 13, outline: 'none', fontFamily: "'Sora', sans-serif" }}
            />
          </div>
        </div>

        <div style={{ padding: '8px 16px', borderBottom: '1px solid #0f172a' }}>
          <span style={{ fontSize: 11, color: '#334155', letterSpacing: 1 }}>{onlineUsers.length} ONLINE</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filteredUsers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px', color: '#334155', fontSize: 13 }}>No users found</div>
          ) : filteredUsers.map(u => {
            const isOnline = onlineUsers.includes(u._id);
            const isActive = activeUser?._id === u._id;
            const cnt      = unread[u._id] || 0;
            return (
              <div key={u._id} className="user-row" onClick={() => setActiveUser(u)}
                style={{ padding: '12px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, background: isActive ? '#0d1423' : 'transparent', transition: 'background 0.2s', borderLeft: isActive ? '2px solid #2563eb' : '2px solid transparent' }}
              >
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: `linear-gradient(135deg, ${getColor(u.name)}, ${getColor(u.name)}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 700, color: '#fff' }}>
                    {u.name[0].toUpperCase()}
                  </div>
                  {isOnline && <div className="online-dot" style={{ position: 'absolute', bottom: 1, right: 1, width: 10, height: 10, borderRadius: '50%', background: '#22c55e', border: '2px solid #080c14' }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, color: '#f1f5f9', fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</span>
                    {cnt > 0 && <span style={{ background: '#2563eb', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{cnt}</span>}
                  </div>
                  <div style={{ fontSize: 12, color: isOnline ? '#22c55e' : '#334155', marginTop: 2 }}>
                    {isOnline ? '● Online' : '○ Offline'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── CHAT AREA ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {!activeUser ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 64 }}>💬</div>
            <h3 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9' }}>Your Messages</h3>
            <p style={{ fontSize: 14, color: '#334155', textAlign: 'center', maxWidth: 280 }}>
              Select someone from the list to start a real-time conversation
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #1e2a3a', display: 'flex', alignItems: 'center', gap: 12, background: '#080c14' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: `linear-gradient(135deg, ${getColor(activeUser.name)}, ${getColor(activeUser.name)}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff' }}>
                  {activeUser.name[0].toUpperCase()}
                </div>
                {onlineUsers.includes(activeUser._id) && <div style={{ position: 'absolute', bottom: 1, right: 1, width: 10, height: 10, borderRadius: '50%', background: '#22c55e', border: '2px solid #080c14' }} />}
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 15 }}>{activeUser.name}</div>
                <div style={{ fontSize: 12, color: typing ? '#3b82f6' : onlineUsers.includes(activeUser._id) ? '#22c55e' : '#334155' }}>
                  {typing ? 'typing...' : onlineUsers.includes(activeUser._id) ? 'Online' : 'Offline'}
                </div>
              </div>
            </div>

            {/* Messages area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column' }}>
              {Object.keys(groupedMessages).length === 0 ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10, color: '#334155' }}>
                  <div style={{ fontSize: 40 }}>👋</div>
                  <p style={{ fontSize: 14 }}>Say hi to {activeUser.name}!</p>
                </div>
              ) : (
                Object.entries(groupedMessages).map(([date, msgs]) => (
                  <div key={date}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0 10px' }}>
                      <div style={{ flex: 1, height: 1, background: '#1e2a3a' }} />
                      <span style={{ fontSize: 11, color: '#334155', letterSpacing: 1 }}>{date}</span>
                      <div style={{ flex: 1, height: 1, background: '#1e2a3a' }} />
                    </div>
                    {msgs.map((msg, i) => {
                      const isMine     = msg.senderId === user._id;
                      const showAvatar = !isMine && (i === 0 || msgs[i - 1]?.senderId !== msg.senderId);
                      return (
                        <div key={i} className="msg-bubble" style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 6, marginBottom: 3 }}>
                          {!isMine && (
                            <div style={{ width: 26, height: 26, borderRadius: '50%', background: showAvatar ? `linear-gradient(135deg, ${getColor(msg.senderName)}, ${getColor(msg.senderName)}88)` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                              {showAvatar ? msg.senderName?.[0]?.toUpperCase() : ''}
                            </div>
                          )}
                          <div style={{ maxWidth: '65%' }}>
                            {showAvatar && !isMine && <div style={{ fontSize: 11, color: '#475569', marginBottom: 3, marginLeft: 4 }}>{msg.senderName}</div>}
                            <div style={{ padding: '9px 14px', background: isMine ? 'linear-gradient(135deg, #1d4ed8, #2563eb)' : '#0d1423', color: isMine ? '#fff' : '#e2e8f0', borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px', fontSize: 14, lineHeight: 1.5, border: isMine ? 'none' : '1px solid #1e2a3a', boxShadow: isMine ? '0 4px 12px #1d4ed844' : 'none', wordBreak: 'break-word' }}>
                              {msg.message}
                            </div>
                            <div style={{ fontSize: 10, color: '#334155', marginTop: 2, textAlign: isMine ? 'right' : 'left', paddingLeft: 4, paddingRight: 4 }}>
                              {formatTime(msg.timestamp)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}

              {typing && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                  <div style={{ width: 26, height: 26, borderRadius: '50%', background: `linear-gradient(135deg, ${getColor(activeUser.name)}, ${getColor(activeUser.name)}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff' }}>
                    {activeUser.name[0].toUpperCase()}
                  </div>
                  <div style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: '18px 18px 18px 4px', padding: '10px 16px', display: 'flex', gap: 4 }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#3b82f6', animation: `bounce 1s ease ${i * 0.2}s infinite` }} />)}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid #1e2a3a', display: 'flex', gap: 10, alignItems: 'center', background: '#080c14' }}>
              <div style={{ flex: 1, background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 24, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  ref={inputRef} value={input} onChange={handleTyping} onKeyDown={handleKeyDown}
                  placeholder={`Message ${activeUser.name}...`}
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#e2e8f0', fontSize: 14, fontFamily: "'Sora', sans-serif" }}
                />
                <span style={{ fontSize: 18, cursor: 'pointer' }}>😊</span>
              </div>
              <button className="send-btn" onClick={sendMessage} disabled={!input.trim()}
                style={{ width: 44, height: 44, borderRadius: '50%', background: input.trim() ? '#2563eb' : '#1e2a3a', border: 'none', cursor: input.trim() ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, transition: 'all 0.2s', flexShrink: 0 }}
              >
                ➤
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
