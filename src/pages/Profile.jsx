import { useState, useEffect, useRef } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AVATAR_COLORS = [
  ['#1d4ed8', '#7c3aed'],
  ['#0891b2', '#0d9488'],
  ['#dc2626', '#ea580c'],
  ['#16a34a', '#0891b2'],
  ['#7c3aed', '#db2777'],
  ['#ea580c', '#ca8a04'],
];

const SKILL_BADGES = {
  Programming: { icon: '💻', color: '#3b82f6', bg: '#1e3a5f' },
  Design:      { icon: '🎨', color: '#a78bfa', bg: '#2d1b69' },
  Music:       { icon: '🎵', color: '#34d399', bg: '#064e3b' },
  Health:      { icon: '🧘', color: '#fb923c', bg: '#431407' },
  Language:    { icon: '🌍', color: '#60a5fa', bg: '#1e3a5f' },
  Other:       { icon: '✨', color: '#fbbf24', bg: '#451a03' },
};

export default function Profile() {
  const { user, login, token } = useAuth();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({ name: '', bio: '', skillsOffered: '', skillsWanted: '' });
  const [skills,       setSkills]       = useState([]);
  const [saving,       setSaving]       = useState(false);
  const [msg,          setMsg]          = useState({ text: '', type: '' });
  const [avatarColor,  setAvatarColor]  = useState(0);
  const [avatarImg,    setAvatarImg]    = useState(null);
  const [activeTab,    setActiveTab]    = useState('profile');
  const [visible,      setVisible]      = useState(false);
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [addingSkill,  setAddingSkill]  = useState(false);
  const [newSkill,     setNewSkill]     = useState({ title: '', description: '', category: 'Programming', tags: '' });

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
    fetchProfile();
    fetchMySkills();
    const saved = localStorage.getItem('avatarColor');
    const savedImg = localStorage.getItem('avatarImg');
    if (saved) setAvatarColor(Number(saved));
    if (savedImg) setAvatarImg(savedImg);
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await API.get('/auth/me');
      setFormData({
        name:          data.name              || '',
        bio:           data.bio               || '',
        skillsOffered: data.skillsOffered?.join(', ') || '',
        skillsWanted:  data.skillsWanted?.join(', ')  || '',
      });
    } catch (err) { console.error(err); }
  };

  const fetchMySkills = async () => {
    try {
      const { data } = await API.get('/skills/user/my');
      setSkills(data);
    } catch (err) { console.error(err); }
  };

  const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.put('/auth/profile', {
        name:          formData.name,
        bio:           formData.bio,
        skillsOffered: formData.skillsOffered.split(',').map(s => s.trim()).filter(Boolean),
        skillsWanted:  formData.skillsWanted.split(',').map(s => s.trim()).filter(Boolean),
      });
      login({ _id: data._id, name: data.name, email: data.email }, token);
      setMsg({ text: 'Profile updated successfully!', type: 'success' });
      setTimeout(() => setMsg({ text: '', type: '' }), 3000);
    } catch {
      setMsg({ text: 'Failed to update profile', type: 'error' });
    } finally { setSaving(false); }
  };

  const handleAvatarColor = (idx) => {
    setAvatarColor(idx);
    localStorage.setItem('avatarColor', idx);
  };

  const handleAvatarImg = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setAvatarImg(ev.target.result);
      localStorage.setItem('avatarImg', ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const removeAvatarImg = () => {
    setAvatarImg(null);
    localStorage.removeItem('avatarImg');
  };

  const handleDeleteSkill = async id => {
    if (!window.confirm('Delete this skill?')) return;
    try {
      await API.delete(`/skills/${id}`);
      setSkills(skills.filter(s => s._id !== id));
    } catch (err) { console.error(err); }
  };

  const handleAddSkill = async e => {
    e.preventDefault();
    try {
      const { data } = await API.post('/skills', {
        title:       newSkill.title,
        description: newSkill.description,
        category:    newSkill.category,
        tags:        newSkill.tags.split(',').map(t => t.trim()).filter(Boolean),
      });
      setSkills([data, ...skills]);
      setNewSkill({ title: '', description: '', category: 'Programming', tags: '' });
      setAddingSkill(false);
    } catch (err) { console.error(err); }
  };

  const [grad1, grad2] = AVATAR_COLORS[avatarColor];
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  const inputStyle = {
    width: '100%', background: '#080c14', border: '1px solid #1e2a3a',
    borderRadius: 10, padding: '12px 16px', color: '#e2e8f0',
    fontSize: 15, outline: 'none', fontFamily: "'Sora', sans-serif",
    transition: 'border-color 0.2s',
  };

  return (
    <div style={{ background: '#080c14', minHeight: '100vh', fontFamily: "'Sora', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=Space+Mono:wght@400;700&display=swap');
        @keyframes fadeUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes slideIn { from{opacity:0;transform:translateX(-20px)} to{opacity:1;transform:translateX(0)} }
        .fade-up { animation: fadeUp 0.6s ease both; }
        .skill-card-hover:hover { border-color: #3b82f644 !important; transform: translateY(-3px); }
        .tab-btn:hover { color: #94a3b8 !important; }
        .color-btn:hover { transform: scale(1.15); }
        .action-btn:hover { opacity: 0.85; transform: translateY(-1px); }
      `}</style>

      {/* Hero Banner */}
      <div style={{
        background: `linear-gradient(135deg, #0a0f1a 0%, #0d1a2e 50%, #0a0f1a 100%)`,
        borderBottom: '1px solid #1e2a3a', padding: '48px 24px 0', position: 'relative', overflow: 'hidden',
      }}>
        {/* Glow orbs */}
        <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle, ${grad1}22, transparent)`, top: -100, left: '30%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, ${grad2}18, transparent)`, bottom: -50, right: '20%', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          {/* Avatar + Info Row */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 28, flexWrap: 'wrap', marginBottom: 32,
            opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.7s ease',
          }}>
            {/* Avatar */}
            <div style={{ position: 'relative' }}>
              <div style={{
                width: 100, height: 100, borderRadius: '50%',
                background: avatarImg ? 'transparent' : `linear-gradient(135deg, ${grad1}, ${grad2})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 36, fontWeight: 800, color: '#fff',
                border: `3px solid ${grad1}66`,
                boxShadow: `0 0 30px ${grad1}44`,
                animation: 'pulse 3s ease-in-out infinite',
                overflow: 'hidden', cursor: 'pointer', flexShrink: 0,
              }} onClick={() => fileInputRef.current?.click()}>
                {avatarImg
                  ? <img src={avatarImg} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : initials
                }
              </div>
              {/* Camera overlay */}
              <div onClick={() => fileInputRef.current?.click()} style={{
                position: 'absolute', bottom: 2, right: 2, width: 28, height: 28,
                background: '#1d4ed8', borderRadius: '50%', display: 'flex',
                alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                fontSize: 14, border: '2px solid #080c14',
              }}>📷</div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarImg} style={{ display: 'none' }} />
            </div>

            {/* Name & info */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>{user?.name}</h1>
              <p style={{ fontSize: 14, color: '#475569', marginBottom: 10 }}>{user?.email}</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, background: '#1e3a5f', color: '#60a5fa', padding: '3px 12px', borderRadius: 100, fontWeight: 600 }}>
                  🧠 {skills.length} Skills Listed
                </span>
                <span style={{ fontSize: 12, background: '#1a1a2e', color: '#a78bfa', padding: '3px 12px', borderRadius: 100, fontWeight: 600 }}>
                  ✦ Active Member
                </span>
              </div>
            </div>

            {/* Avatar color picker */}
            {!avatarImg && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                <span style={{ fontSize: 11, color: '#334155', letterSpacing: 1, textTransform: 'uppercase' }}>Avatar Color</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {AVATAR_COLORS.map((colors, i) => (
                    <div key={i} className="color-btn" onClick={() => handleAvatarColor(i)} style={{
                      width: 22, height: 22, borderRadius: '50%',
                      background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
                      cursor: 'pointer', transition: 'transform 0.2s',
                      border: avatarColor === i ? '2px solid #fff' : '2px solid transparent',
                    }} />
                  ))}
                </div>
                {avatarImg && <button onClick={removeAvatarImg} style={{ fontSize: 11, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>Remove photo</button>}
              </div>
            )}
            {avatarImg && (
              <button onClick={removeAvatarImg} style={{ fontSize: 12, color: '#ef4444', background: 'transparent', border: '1px solid #7f1d1d', padding: '6px 14px', borderRadius: 100, cursor: 'pointer', fontFamily: "'Sora', sans-serif" }}>
                Remove Photo
              </button>
            )}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #1e2a3a' }}>
            {['profile', 'skills', 'settings'].map(tab => (
              <button key={tab} className="tab-btn" onClick={() => setActiveTab(tab)} style={{
                padding: '12px 24px', background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 14, fontWeight: 600, fontFamily: "'Sora', sans-serif",
                color: activeTab === tab ? '#f1f5f9' : '#334155',
                borderBottom: activeTab === tab ? `2px solid ${grad1}` : '2px solid transparent',
                transition: 'all 0.2s', textTransform: 'capitalize',
              }}>{tab}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>

        {/* Message */}
        {msg.text && (
          <div className="fade-up" style={{
            background: msg.type === 'success' ? '#052e16' : '#2d1515',
            border: `1px solid ${msg.type === 'success' ? '#22c55e' : '#ef4444'}`,
            color: msg.type === 'success' ? '#22c55e' : '#ef4444',
            padding: '12px 20px', borderRadius: 10, marginBottom: 24, fontSize: 14,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            {msg.type === 'success' ? '✓' : '✗'} {msg.text}
          </div>
        )}

        {/* ── PROFILE TAB ── */}
        {activeTab === 'profile' && (
          <div className="fade-up">
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                {/* Name */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 8, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>Display Name</label>
                  <input name="name" value={formData.name} onChange={handleChange} placeholder="Your full name" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = grad1}
                    onBlur={e => e.target.style.borderColor = '#1e2a3a'}
                  />
                </div>

                {/* Bio */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 8, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>Bio</label>
                  <textarea name="bio" value={formData.bio} onChange={handleChange} rows={3}
                    placeholder="Tell the community about yourself, your experience and what you're passionate about..."
                    style={{ ...inputStyle, resize: 'vertical' }}
                    onFocus={e => e.target.style.borderColor = grad1}
                    onBlur={e => e.target.style.borderColor = '#1e2a3a'}
                  />
                </div>

                {/* Skills Offered */}
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 8, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>
                    🧠 Skills I Can Offer
                  </label>
                  <input name="skillsOffered" value={formData.skillsOffered} onChange={handleChange}
                    placeholder="Python, Guitar, Yoga, Design..."
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = grad1}
                    onBlur={e => e.target.style.borderColor = '#1e2a3a'}
                  />
                  <p style={{ fontSize: 11, color: '#334155', marginTop: 6 }}>Separate with commas</p>
                </div>

                {/* Skills Wanted */}
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 8, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>
                    🎯 Skills I Want to Learn
                  </label>
                  <input name="skillsWanted" value={formData.skillsWanted} onChange={handleChange}
                    placeholder="Spanish, Photography, Cooking..."
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = grad1}
                    onBlur={e => e.target.style.borderColor = '#1e2a3a'}
                  />
                  <p style={{ fontSize: 11, color: '#334155', marginTop: 6 }}>Separate with commas</p>
                </div>
              </div>

              {/* Skill tag previews */}
              {formData.skillsOffered && (
                <div style={{ marginBottom: 24 }}>
                  <p style={{ fontSize: 11, color: '#334155', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Preview</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {formData.skillsOffered.split(',').map(s => s.trim()).filter(Boolean).map(s => (
                      <span key={s} style={{ fontSize: 12, background: '#1e3a5f', color: '#60a5fa', padding: '4px 14px', borderRadius: 100, border: '1px solid #2563eb44' }}>{s}</span>
                    ))}
                  </div>
                </div>
              )}

              <button type="submit" disabled={saving} className="action-btn" style={{
                background: `linear-gradient(135deg, ${grad1}, ${grad2})`,
                color: '#fff', padding: '13px 36px', borderRadius: 100,
                fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer',
                fontFamily: "'Sora', sans-serif", opacity: saving ? 0.7 : 1,
                transition: 'all 0.2s', boxShadow: `0 8px 24px ${grad1}44`,
              }}>
                {saving ? '⟳ Saving...' : '✓ Save Profile'}
              </button>
            </form>
          </div>
        )}

        {/* ── SKILLS TAB ── */}
        {activeTab === 'skills' && (
          <div className="fade-up">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>My Listed Skills</h2>
                <p style={{ fontSize: 14, color: '#334155' }}>{skills.length} skills available for swap</p>
              </div>
              <button onClick={() => setAddingSkill(!addingSkill)} className="action-btn" style={{
                background: addingSkill ? '#1e2a3a' : `linear-gradient(135deg, ${grad1}, ${grad2})`,
                color: '#fff', padding: '10px 22px', borderRadius: 100,
                fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer',
                fontFamily: "'Sora', sans-serif", transition: 'all 0.2s',
              }}>
                {addingSkill ? '✕ Cancel' : '+ Add Skill'}
              </button>
            </div>

            {/* Add Skill Form */}
            {addingSkill && (
              <div className="fade-up" style={{ background: '#0d1423', border: `1px solid ${grad1}44`, borderRadius: 16, padding: 28, marginBottom: 28 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', marginBottom: 20 }}>Add New Skill</h3>
                <form onSubmit={handleAddSkill}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Title *</label>
                      <input value={newSkill.title} onChange={e => setNewSkill({...newSkill, title: e.target.value})} required placeholder="e.g. Python Programming" style={inputStyle}
                        onFocus={e => e.target.style.borderColor = grad1} onBlur={e => e.target.style.borderColor = '#1e2a3a'} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Category *</label>
                      <select value={newSkill.category} onChange={e => setNewSkill({...newSkill, category: e.target.value})} style={{ ...inputStyle, cursor: 'pointer' }}>
                        {Object.keys(SKILL_BADGES).map(cat => <option key={cat} value={cat}>{SKILL_BADGES[cat].icon} {cat}</option>)}
                      </select>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Description *</label>
                      <textarea value={newSkill.description} onChange={e => setNewSkill({...newSkill, description: e.target.value})} required rows={2}
                        placeholder="Describe what you can teach..." style={{ ...inputStyle, resize: 'vertical' }}
                        onFocus={e => e.target.style.borderColor = grad1} onBlur={e => e.target.style.borderColor = '#1e2a3a'} />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: 11, color: '#475569', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Tags (comma separated)</label>
                      <input value={newSkill.tags} onChange={e => setNewSkill({...newSkill, tags: e.target.value})} placeholder="e.g. python, beginner, data" style={inputStyle}
                        onFocus={e => e.target.style.borderColor = grad1} onBlur={e => e.target.style.borderColor = '#1e2a3a'} />
                    </div>
                  </div>
                  <button type="submit" style={{ background: `linear-gradient(135deg, ${grad1}, ${grad2})`, color: '#fff', padding: '10px 28px', borderRadius: 100, fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer', fontFamily: "'Sora', sans-serif" }}>
                    Add Skill →
                  </button>
                </form>
              </div>
            )}

            {/* Skills Grid */}
            {skills.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 24px', background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16 }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🧠</div>
                <p style={{ color: '#334155', fontSize: 16, marginBottom: 8 }}>No skills listed yet</p>
                <p style={{ color: '#1e2a3a', fontSize: 14 }}>Click "Add Skill" to list your first skill</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                {skills.map((skill, i) => {
                  const badge = SKILL_BADGES[skill.category] || SKILL_BADGES.Other;
                  return (
                    <div key={skill._id} className="skill-card-hover"
                      onMouseEnter={() => setHoveredSkill(skill._id)}
                      onMouseLeave={() => setHoveredSkill(null)}
                      style={{
                        background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 14,
                        padding: 20, transition: 'all 0.3s', position: 'relative', overflow: 'hidden',
                        animation: `fadeUp 0.5s ease ${i * 0.08}s both`,
                      }}
                    >
                      {/* Top glow on hover */}
                      <div style={{
                        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                        background: `linear-gradient(90deg, transparent, ${badge.color}, transparent)`,
                        opacity: hoveredSkill === skill._id ? 1 : 0, transition: 'opacity 0.3s',
                      }} />

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                        <span style={{ fontSize: 22 }}>{badge.icon}</span>
                        <span style={{ fontSize: 11, background: badge.bg, color: badge.color, padding: '3px 10px', borderRadius: 100, fontWeight: 600 }}>
                          {skill.category}
                        </span>
                      </div>

                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 6 }}>{skill.title}</h3>
                      <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, marginBottom: 12,
                        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {skill.description}
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 14 }}>
                        {skill.tags?.map(tag => (
                          <span key={tag} style={{ fontSize: 10, background: '#111827', color: '#334155', padding: '2px 8px', borderRadius: 100, border: '1px solid #1e2a3a' }}>#{tag}</span>
                        ))}
                      </div>

                      <button onClick={() => handleDeleteSkill(skill._id)} style={{
                        background: 'transparent', border: '1px solid #7f1d1d44',
                        color: '#ef444488', padding: '5px 14px', borderRadius: 100,
                        fontSize: 12, cursor: 'pointer', fontFamily: "'Sora', sans-serif",
                        transition: 'all 0.2s', width: '100%',
                      }}
                        onMouseEnter={e => { e.target.style.background = '#7f1d1d'; e.target.style.color = '#fff'; e.target.style.borderColor = '#7f1d1d'; }}
                        onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = '#ef444488'; e.target.style.borderColor = '#7f1d1d44'; }}
                      >
                        Delete Skill
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── SETTINGS TAB ── */}
        {activeTab === 'settings' && (
          <div className="fade-up">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Account Info Card */}
              <div style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16, padding: 28 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', marginBottom: 20 }}>Account Information</h3>
                {[
                  { label: 'Name',       value: user?.name,  icon: '👤' },
                  { label: 'Email',      value: user?.email, icon: '📧' },
                  { label: 'Member Since', value: 'March 2026', icon: '📅' },
                  { label: 'Skills Listed', value: `${skills.length} skills`, icon: '🧠' },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #1e2a3a11' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 18 }}>{item.icon}</span>
                      <span style={{ fontSize: 14, color: '#475569' }}>{item.label}</span>
                    </div>
                    <span style={{ fontSize: 14, color: '#f1f5f9', fontWeight: 600 }}>{item.value}</span>
                  </div>
                ))}
              </div>

              {/* Avatar Customization */}
              <div style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16, padding: 28 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', marginBottom: 6 }}>Avatar Customization</h3>
                <p style={{ fontSize: 13, color: '#334155', marginBottom: 20 }}>Choose a color theme for your avatar</p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
                  {AVATAR_COLORS.map((colors, i) => (
                    <div key={i} onClick={() => handleAvatarColor(i)} style={{
                      width: 52, height: 52, borderRadius: '50%',
                      background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
                      cursor: 'pointer', transition: 'all 0.2s',
                      border: avatarColor === i ? '3px solid #fff' : '3px solid transparent',
                      boxShadow: avatarColor === i ? `0 0 20px ${colors[0]}66` : 'none',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 800, fontSize: 16,
                    }}>
                      {avatarColor === i ? '✓' : ''}
                    </div>
                  ))}
                </div>
                <button onClick={() => fileInputRef.current?.click()} style={{
                  background: '#1e2a3a', color: '#94a3b8', padding: '10px 22px',
                  borderRadius: 100, fontWeight: 600, fontSize: 14, border: '1px solid #2d3748',
                  cursor: 'pointer', fontFamily: "'Sora', sans-serif",
                }}>
                  📷 Upload Photo
                </button>
              </div>

              {/* Danger Zone */}
              <div style={{ background: '#0d1015', border: '1px solid #7f1d1d44', borderRadius: 16, padding: 28 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#ef4444', marginBottom: 6 }}>Danger Zone</h3>
                <p style={{ fontSize: 13, color: '#475569', marginBottom: 20 }}>These actions are irreversible. Please be careful.</p>
                <button style={{
                  background: 'transparent', border: '1px solid #7f1d1d', color: '#ef4444',
                  padding: '10px 22px', borderRadius: 100, fontSize: 14, fontWeight: 600,
                  cursor: 'pointer', fontFamily: "'Sora', sans-serif",
                }}
                  onMouseEnter={e => e.target.style.background = '#7f1d1d22'}
                  onMouseLeave={e => e.target.style.background = 'transparent'}
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
