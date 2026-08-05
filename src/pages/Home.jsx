import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
};

const AnimatedSection = ({ children, className = '', delay = 0, style = {} }) => {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} className={className} style={{ ...style, opacity: inView ? 1 : 0, transform: inView ? 'translateY(0px)' : 'translateY(40px)', transition: `opacity 0.7s ease ${delay}s, transform 0.7s ease ${delay}s` }}>
      {children}
    </div>
  );
};

const CATEGORIES = ['All', 'Programming', 'Design', 'Music', 'Health', 'Language', 'Cooking', 'Photography', 'Finance', 'Writing', 'Sports', 'Other'];

const CATEGORY_ICONS = {
  Programming: '💻', Design: '🎨', Music: '🎵', Health: '🧘',
  Language: '🌍', Cooking: '🍳', Photography: '📷', Finance: '💰',
  Writing: '✍️', Sports: '⚽', Other: '✨', All: '🔮',
};

const TESTIMONIALS = [
  { name: 'Rahul M.',  skill: 'Python → Yoga',       text: 'Swapped my Python skills for yoga sessions. Best trade ever!',          avatar: 'R' },
  { name: 'Priya S.', skill: 'Design → Guitar',      text: 'Got guitar lessons in exchange for logo design. Zero money, 100% value.', avatar: 'P' },
  { name: 'Alex K.',  skill: 'Guitar → Photography', text: 'Taught guitar and learned photography. SkillSwap changed how I learn!',  avatar: 'A' },
  { name: 'Sara J.',  skill: 'Cooking → Web Dev',    text: 'Exchanged cooking classes for web development help. Amazing!',           avatar: 'S' },
];

const FEATURES = [
  { icon: '🔒', title: 'Zero Cost',        desc: 'No money exchanges hands. Pure skill-for-skill barter system.' },
  { icon: '🌐', title: 'Any Skill',        desc: 'From coding to cooking, music to meditation — all skills welcome.' },
  { icon: '⚡', title: 'Instant Match',    desc: 'Smart search connects you with the right swap partner fast.' },
  { icon: '🤝', title: 'Trusted Network', desc: 'Ratings and reviews keep our community safe and reliable.' },
  { icon: '📱', title: 'Easy to Use',      desc: 'Simple swap requests, clear status tracking, no confusion.' },
  { icon: '🚀', title: 'Grow Faster',      desc: 'Learn directly from practitioners, not textbooks.' },
];

export default function Home() {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [skills,        setSkills]        = useState([]);
  const [search,        setSearch]        = useState('');
  const [category,      setCategory]      = useState('');
  const [loading,       setLoading]       = useState(false);
  const [heroVisible,   setHeroVisible]   = useState(false);
  const [count,         setCount]         = useState({ skills: 0, swappers: 0, swaps: 0 });
  const [statsRef,      statsInView]      = useInView(0.3);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [showAddSkill,  setShowAddSkill]  = useState(false);
  const [newSkill,      setNewSkill]      = useState({ title: '', description: '', category: 'Programming', tags: '' });
  const [addingSkill,   setAddingSkill]   = useState(false);
  const [searchInput,   setSearchInput]   = useState('');

  useEffect(() => {
    setTimeout(() => setHeroVisible(true), 100);
    fetchSkills();
  }, []);

  useEffect(() => {
    if (!statsInView) return;
    const targets  = { skills: 500, swappers: 1200, swaps: 300 };
    const duration = 1800;
    const steps    = 60;
    let step       = 0;
    const timer    = setInterval(() => {
      step++;
      const ease = 1 - Math.pow(1 - step / steps, 3);
      setCount({ skills: Math.floor(ease * targets.skills), swappers: Math.floor(ease * targets.swappers), swaps: Math.floor(ease * targets.swaps) });
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [statsInView]);

  useEffect(() => {
    const t = setInterval(() => setTestimonialIdx(i => (i + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { fetchSkills(); }, [category]);

  const fetchSkills = async (searchTerm = search) => {
    setLoading(true);
    try {
      let url = '/skills?limit=50&';
      if (searchTerm)                      url += `search=${encodeURIComponent(searchTerm)}&`;
      if (category && category !== 'All')  url += `category=${encodeURIComponent(category)}`;
      const { data } = await API.get(url);
      setSkills(data.skills || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    fetchSkills(searchInput);
  };

  const handleCategoryClick = (cat) => {
    const val = cat === 'All' ? '' : cat;
    setCategory(val);
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/register'); return; }
    setAddingSkill(true);
    try {
      await API.post('/skills', {
        title:       newSkill.title,
        description: newSkill.description,
        category:    newSkill.category,
        tags:        newSkill.tags.split(',').map(t => t.trim()).filter(Boolean),
      });
      setNewSkill({ title: '', description: '', category: 'Programming', tags: '' });
      setShowAddSkill(false);
      fetchSkills();
    } catch (err) { console.error(err); }
    finally { setAddingSkill(false); }
  };

  const inputStyle = {
    width: '100%', background: '#080c14', border: '1px solid #1e2a3a',
    borderRadius: 10, padding: '11px 16px', color: '#e2e8f0',
    fontSize: 14, outline: 'none', fontFamily: "'Sora', sans-serif",
  };

  return (
    <div style={{ background: '#080c14', minHeight: '100vh', color: '#e8eaf0', fontFamily: "'Sora', sans-serif", overflowX: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; }
        ::selection { background: #2563eb44; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #080c14; }
        ::-webkit-scrollbar-thumb { background: #2563eb; border-radius: 10px; }
        @keyframes float         { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }
        @keyframes blink         { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes card-in       { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes gradient-shift{ 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @keyframes marquee       { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        @keyframes bounce        { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
        @keyframes fadeIn        { from{opacity:0} to{opacity:1} }
        @keyframes slideUp       { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
        .hero-title { background: linear-gradient(135deg,#fff 0%,#93c5fd 40%,#3b82f6 70%,#1d4ed8 100%); background-size:200% 200%; -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; animation:gradient-shift 5s ease infinite; }
        .glow-btn { position:relative; overflow:hidden; background:linear-gradient(135deg,#1d4ed8,#2563eb,#3b82f6); border:none; cursor:pointer; transition:all 0.3s; }
        .glow-btn:hover { transform:translateY(-2px); box-shadow:0 0 30px #2563eb66; }
        .skill-card { background:linear-gradient(135deg,#0d1423 0%,#111827 100%); border:1px solid #1e2a3a; border-radius:16px; padding:24px; transition:all 0.35s; cursor:pointer; position:relative; overflow:hidden; animation:card-in 0.5s ease both; }
        .skill-card::before { content:''; position:absolute; top:0;left:0;right:0; height:2px; background:linear-gradient(90deg,transparent,#3b82f6,transparent); opacity:0; transition:opacity 0.3s; }
        .skill-card:hover { border-color:#3b82f688; transform:translateY(-6px); box-shadow:0 20px 60px #2563eb22; }
        .skill-card:hover::before { opacity:1; }
        .feature-card { background:#0d1423; border:1px solid #1e2a3a; border-radius:16px; padding:28px; transition:all 0.3s; }
        .feature-card:hover { border-color:#3b82f655; transform:translateY(-4px); }
        .marquee-track { display:flex; animation:marquee 22s linear infinite; width:max-content; }
        .marquee-track:hover { animation-play-state:paused; }
        .grid-bg { background-image:linear-gradient(#1e2a3a22 1px,transparent 1px),linear-gradient(90deg,#1e2a3a22 1px,transparent 1px); background-size:60px 60px; }
        .orb { position:absolute; border-radius:50%; filter:blur(80px); pointer-events:none; }
        .modal-overlay { position:fixed; inset:0; background:#00000088; z-index:100; display:flex; align-items:center; justify-content:center; animation:fadeIn 0.2s ease; backdrop-filter:blur(4px); }
        .modal-box { background:#0d1423; border:1px solid #1e2a3a; border-radius:20px; padding:36px; width:100%; max-width:520px; animation:slideUp 0.3s ease; max-height:90vh; overflow-y:auto; }
        .fab { position:fixed; bottom:32px; right:32px; width:56px; height:56px; border-radius:50%; background:linear-gradient(135deg,#1d4ed8,#2563eb); border:none; color:#fff; font-size:24px; cursor:pointer; z-index:50; display:flex; align-items:center; justify-content:center; box-shadow:0 8px 32px #2563eb55; transition:all 0.3s; }
        .fab:hover { transform:scale(1.1) translateY(-2px); box-shadow:0 12px 40px #2563eb77; }
        .cat-btn { transition:all 0.2s; }
        .cat-btn:hover { border-color:#3b82f644 !important; color:#94a3b8 !important; }
      `}</style>

      {/* ── HERO ── */}
      <section className="grid-bg" style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 24px' }}>
        <div className="orb" style={{ width: 500, height: 500, background: '#1d4ed822', top: -100, left: -100 }} />
        <div className="orb" style={{ width: 400, height: 400, background: '#7c3aed15', bottom: -80, right: -80 }} />

        <div style={{ maxWidth: 800, textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#1e2a3a', border: '1px solid #2563eb44', borderRadius: 100, padding: '6px 18px', marginBottom: 28, opacity: heroVisible ? 1 : 0, transform: heroVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.6s ease 0.1s' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22d3ee', display: 'inline-block', animation: 'blink 1.5s infinite' }} />
            <span style={{ fontSize: 13, color: '#93c5fd', fontFamily: "'Space Mono',monospace", letterSpacing: 1 }}>SKILL BARTER PLATFORM</span>
          </div>

          <h1 className="hero-title" style={{ fontSize: 'clamp(3rem,8vw,5.5rem)', fontWeight: 800, lineHeight: 1.08, marginBottom: 24, opacity: heroVisible ? 1 : 0, transform: heroVisible ? 'translateY(0)' : 'translateY(30px)', transition: 'all 0.7s ease 0.2s' }}>
            Trade Skills.<br />No Money.<br />Pure Value.
          </h1>

          <p style={{ fontSize: 'clamp(1rem,2vw,1.25rem)', color: '#94a3b8', lineHeight: 1.8, maxWidth: 560, margin: '0 auto 40px', opacity: heroVisible ? 1 : 0, transition: 'all 0.7s ease 0.35s' }}>
            SkillSwap is the barter economy for human knowledge. Offer what you know, get what you need — completely free, forever.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', opacity: heroVisible ? 1 : 0, transition: 'all 0.7s ease 0.5s' }}>
            <button className="glow-btn" onClick={() => navigate(user ? '/profile' : '/register')} style={{ color: '#fff', padding: '14px 36px', borderRadius: 100, fontSize: 16, fontWeight: 700, fontFamily: "'Sora',sans-serif" }}>
              {user ? 'List Your Skill →' : 'Start Swapping Free →'}
            </button>
            <button onClick={() => document.getElementById('skills-section').scrollIntoView({ behavior: 'smooth' })} style={{ background: 'transparent', border: '1px solid #1e2a3a', color: '#94a3b8', padding: '14px 32px', borderRadius: 100, fontSize: 16, fontWeight: 600, cursor: 'pointer', transition: 'all 0.3s', fontFamily: "'Sora',sans-serif" }}
              onMouseEnter={e => { e.target.style.borderColor = '#3b82f6'; e.target.style.color = '#fff'; }}
              onMouseLeave={e => { e.target.style.borderColor = '#1e2a3a'; e.target.style.color = '#94a3b8'; }}
            >
              Browse Skills ↓
            </button>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 48, opacity: heroVisible ? 1 : 0, transition: 'opacity 0.7s ease 0.7s' }}>
            {['Python 🐍', 'Guitar 🎸', 'Yoga 🧘', 'Design 🎨', 'Spanish 🌍', 'Photography 📷', 'Cooking 🍳', 'Finance 💰'].map((s, i) => (
              <span key={s} style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 100, padding: '6px 16px', fontSize: 13, color: '#64748b', animation: `float ${3 + i * 0.4}s ease-in-out infinite`, animationDelay: `${i * 0.3}s` }}>{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div style={{ borderTop: '1px solid #1e2a3a', borderBottom: '1px solid #1e2a3a', padding: '16px 0', overflow: 'hidden', background: '#0a0f1a' }}>
        <div className="marquee-track">
          {[...Array(2)].map((_, j) =>
            ['Teach What You Know', '✦', 'Learn What You Want', '✦', 'No Money Needed', '✦', 'Zero Fees Forever', '✦', 'Skill For Skill', '✦', 'Grow Together', '✦'].map((t, i) => (
              <span key={`${j}-${i}`} style={{ marginRight: 48, whiteSpace: 'nowrap', fontSize: 13, fontWeight: 600, color: t === '✦' ? '#2563eb' : '#334155', letterSpacing: 2, textTransform: 'uppercase', fontFamily: "'Space Mono',monospace" }}>{t}</span>
            ))
          )}
        </div>
      </div>

      {/* ── STATS ── */}
      <section ref={statsRef} style={{ padding: '80px 24px', background: '#0a0f1a' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 32, textAlign: 'center' }}>
          {[{ val: `${count.skills}+`, label: 'Skills Listed', icon: '🧠' }, { val: `${count.swappers}+`, label: 'Active Swappers', icon: '👥' }, { val: `${count.swaps}+`, label: 'Swaps Completed', icon: '🤝' }].map(s => (
            <AnimatedSection key={s.label}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 48, fontWeight: 800, color: '#3b82f6', fontFamily: "'Space Mono',monospace", lineHeight: 1 }}>{s.val}</div>
              <div style={{ fontSize: 14, color: '#475569', marginTop: 8, letterSpacing: 1, textTransform: 'uppercase' }}>{s.label}</div>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '100px 24px', position: 'relative' }} className="grid-bg">
        <div className="orb" style={{ width: 400, height: 400, background: '#2563eb0d', top: '30%', left: '50%', transform: 'translateX(-50%)' }} />
        <div style={{ maxWidth: 1000, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <AnimatedSection style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ fontSize: 12, color: '#3b82f6', letterSpacing: 3, textTransform: 'uppercase', fontFamily: "'Space Mono',monospace", marginBottom: 16 }}>HOW IT WORKS</p>
            <h2 style={{ fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 800, color: '#f1f5f9' }}>Three steps to your first swap</h2>
          </AnimatedSection>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24 }}>
            {[
              { n: '01', icon: '🧠', title: 'List Your Skill',  desc: 'Create your profile. Add the skills you can teach — coding, design, cooking, languages and more.' },
              { n: '02', icon: '🔍', title: 'Find Your Match',  desc: 'Browse hundreds of available skills. Filter by category or search for exactly what you want to learn.' },
              { n: '03', icon: '🚀', title: 'Swap & Grow',      desc: 'Send a swap request. Once accepted, connect and start your knowledge exchange for free!' },
            ].map((step, i) => (
              <AnimatedSection key={step.n} delay={i * 0.15}>
                <div className="feature-card" style={{ position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 20, right: 20, fontSize: 48, fontWeight: 900, color: '#1e2a3a', fontFamily: "'Space Mono',monospace", lineHeight: 1 }}>{step.n}</div>
                  <div style={{ fontSize: 40, marginBottom: 16 }}>{step.icon}</div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginBottom: 12 }}>{step.title}</h3>
                  <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.8 }}>{step.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── SKILLS SECTION ── */}
      <section id="skills-section" style={{ padding: '100px 24px', background: '#080c14' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <AnimatedSection style={{ textAlign: 'center', marginBottom: 48 }}>
            <p style={{ fontSize: 12, color: '#3b82f6', letterSpacing: 3, textTransform: 'uppercase', fontFamily: "'Space Mono',monospace", marginBottom: 16 }}>EXPLORE</p>
            <h2 style={{ fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 800, color: '#f1f5f9', marginBottom: 16 }}>Available Skills</h2>
            <p style={{ color: '#475569', fontSize: 16 }}>Browse real skills from real people ready to swap right now</p>
          </AnimatedSection>

          {/* Search */}
          <AnimatedSection delay={0.1}>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, maxWidth: 600, margin: '0 auto 32px' }}>
              <input
                value={searchInput} onChange={e => setSearchInput(e.target.value)}
                placeholder="Search any skill — cooking, guitar, python, yoga..."
                style={{ flex: 1, background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 100, padding: '13px 24px', color: '#e2e8f0', fontSize: 15, outline: 'none', fontFamily: "'Sora',sans-serif" }}
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = '#1e2a3a'}
              />
              <button type="submit" className="glow-btn" style={{ padding: '13px 28px', borderRadius: 100, color: '#fff', fontWeight: 700, fontSize: 15, fontFamily: "'Sora',sans-serif" }}>Search</button>
            </form>
          </AnimatedSection>

          {/* Category Pills — more categories */}
          <AnimatedSection delay={0.2}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 48 }}>
              {CATEGORIES.map(cat => {
                const active = category === (cat === 'All' ? '' : cat);
                return (
                  <button key={cat} className="cat-btn" onClick={() => handleCategoryClick(cat)} style={{ padding: '8px 18px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: active ? '1px solid #3b82f6' : '1px solid #1e2a3a', background: active ? '#1d4ed8' : '#0d1423', color: active ? '#fff' : '#475569', fontFamily: "'Sora',sans-serif" }}>
                    {CATEGORY_ICONS[cat]} {cat}
                  </button>
                );
              })}
            </div>
          </AnimatedSection>

          {/* Skills Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', color: '#334155', padding: '80px 0', fontSize: 18 }}>Loading skills...</div>
          ) : skills.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 24px' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
              <h3 style={{ fontSize: 22, fontWeight: 700, color: '#f1f5f9', marginBottom: 10 }}>
                No skills found{search ? ` for "${search}"` : ''}
              </h3>
              <p style={{ color: '#475569', fontSize: 15, marginBottom: 28, maxWidth: 400, margin: '0 auto 28px' }}>
                Be the first to list this skill! Others are waiting to learn it and can offer something amazing in return.
              </p>
              {user ? (
                <button onClick={() => setShowAddSkill(true)} className="glow-btn" style={{ color: '#fff', padding: '13px 32px', borderRadius: 100, fontSize: 16, fontWeight: 700, fontFamily: "'Sora',sans-serif" }}>
                  + List This Skill Now
                </button>
              ) : (
                <button onClick={() => navigate('/register')} className="glow-btn" style={{ color: '#fff', padding: '13px 32px', borderRadius: 100, fontSize: 16, fontWeight: 700, fontFamily: "'Sora',sans-serif" }}>
                  Join & List This Skill
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 24 }}>
              {skills.map((skill, i) => (
                <div key={skill._id} className="skill-card" style={{ animationDelay: `${i * 0.07}s` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', flex: 1, paddingRight: 12 }}>{skill.title}</h3>
                    <span style={{ fontSize: 11, background: '#1e3a5f', color: '#60a5fa', padding: '4px 12px', borderRadius: 100, whiteSpace: 'nowrap', fontWeight: 600 }}>
                      {CATEGORY_ICONS[skill.category] || '✨'} {skill.category}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.7, marginBottom: 16, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{skill.description}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                    {skill.tags?.map(tag => (
                      <span key={tag} style={{ fontSize: 11, background: '#111827', color: '#334155', padding: '3px 10px', borderRadius: 100, border: '1px solid #1e2a3a' }}>#{tag}</span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>
                        {skill.owner?.name?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontSize: 13, color: '#475569' }}>{skill.owner?.name}</span>
                    </div>
                    {user && user._id !== skill.owner?._id ? (
                      <button className="glow-btn" onClick={() => navigate(`/swap/${skill._id}`)} style={{ color: '#fff', padding: '7px 18px', borderRadius: 100, fontSize: 13, fontWeight: 700, fontFamily: "'Sora',sans-serif" }}>
                        Request Swap
                      </button>
                    ) : !user ? (
                      <button onClick={() => navigate('/register')} style={{ border: '1px solid #1e3a5f', background: 'transparent', color: '#60a5fa', padding: '7px 18px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Sora',sans-serif" }}>
                        Join to Swap
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding: '100px 24px', background: '#0a0f1a' }} className="grid-bg">
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <AnimatedSection style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ fontSize: 12, color: '#3b82f6', letterSpacing: 3, textTransform: 'uppercase', fontFamily: "'Space Mono',monospace", marginBottom: 16 }}>WHY SKILLSWAP</p>
            <h2 style={{ fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 800, color: '#f1f5f9' }}>Built for real knowledge exchange</h2>
          </AnimatedSection>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 20 }}>
            {FEATURES.map((f, i) => (
              <AnimatedSection key={f.title} delay={i * 0.1}>
                <div className="feature-card">
                  <div style={{ fontSize: 32, marginBottom: 16 }}>{f.icon}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', marginBottom: 10 }}>{f.title}</h3>
                  <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.8 }}>{f.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding: '100px 24px', background: '#080c14' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <AnimatedSection>
            <p style={{ fontSize: 12, color: '#3b82f6', letterSpacing: 3, textTransform: 'uppercase', fontFamily: "'Space Mono',monospace", marginBottom: 16 }}>COMMUNITY LOVE</p>
            <h2 style={{ fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 800, color: '#f1f5f9', marginBottom: 48 }}>What swappers say</h2>
          </AnimatedSection>
          <AnimatedSection delay={0.2}>
            <div style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 20, padding: 32, minHeight: 200, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontSize: 40, color: '#1d4ed8', marginBottom: 20, fontFamily: "'Space Mono',monospace" }}>"</div>
              <p style={{ fontSize: 18, color: '#cbd5e1', lineHeight: 1.8, marginBottom: 28, fontStyle: 'italic' }}>{TESTIMONIALS[testimonialIdx].text}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>
                  {TESTIMONIALS[testimonialIdx].avatar}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 15 }}>{TESTIMONIALS[testimonialIdx].name}</div>
                  <div style={{ fontSize: 12, color: '#3b82f6', fontFamily: "'Space Mono',monospace" }}>{TESTIMONIALS[testimonialIdx].skill}</div>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
              {TESTIMONIALS.map((_, i) => (
                <button key={i} onClick={() => setTestimonialIdx(i)} style={{ width: i === testimonialIdx ? 24 : 8, height: 8, borderRadius: 100, background: i === testimonialIdx ? '#3b82f6' : '#1e2a3a', border: 'none', cursor: 'pointer', transition: 'all 0.3s' }} />
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '100px 24px', position: 'relative', overflow: 'hidden', background: '#0a0f1a', borderTop: '1px solid #1e2a3a' }}>
        <div className="orb" style={{ width: 600, height: 600, background: '#1d4ed81a', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <AnimatedSection>
            <div style={{ fontSize: 64, marginBottom: 24 }}>🔄</div>
            <h2 style={{ fontSize: 'clamp(2rem,6vw,4rem)', fontWeight: 800, marginBottom: 20, background: 'linear-gradient(135deg,#fff,#93c5fd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Your first swap is waiting.
            </h2>
            <p style={{ color: '#475569', fontSize: 18, lineHeight: 1.8, marginBottom: 40 }}>
              Join hundreds of people already exchanging skills every day. It's free, it's fair, and it might just change how you learn forever.
            </p>
            <button className="glow-btn" onClick={() => navigate('/register')} style={{ color: '#fff', padding: '18px 48px', borderRadius: 100, fontSize: 18, fontWeight: 700, fontFamily: "'Sora',sans-serif" }}>
              Create Free Account →
            </button>
            <p style={{ marginTop: 16, color: '#334155', fontSize: 13 }}>No credit card. No fees. No catch.</p>
          </AnimatedSection>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#080c14', borderTop: '1px solid #0f172a', padding: '40px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>Skill<span style={{ color: '#3b82f6' }}>Swap</span> 🔄</div>
            <div style={{ fontSize: 13, color: '#334155' }}>Swap skills, not money.</div>
          </div>
          <div style={{ display: 'flex', gap: 32 }}>
            {['Browse', 'Register', 'Login'].map(link => (
              <button key={link} onClick={() => navigate(`/${link.toLowerCase() === 'browse' ? '' : link.toLowerCase()}`)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 14, fontFamily: "'Sora',sans-serif", transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = '#94a3b8'}
                onMouseLeave={e => e.target.style.color = '#475569'}
              >{link}</button>
            ))}
          </div>
          <div style={{ fontSize: 12, color: '#1e2a3a', fontFamily: "'Space Mono',monospace" }}>© 2026 SkillSwap</div>
        </div>
      </footer>

      {/* ── FLOATING ADD SKILL BUTTON ── */}
      {user && (
        <button className="fab" onClick={() => setShowAddSkill(true)} title="Add a new skill">
          +
        </button>
      )}

      {/* ── ADD SKILL MODAL ── */}
      {showAddSkill && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowAddSkill(false); }}>
          <div className="modal-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>List a New Skill</h2>
                <p style={{ fontSize: 13, color: '#475569' }}>Share what you can teach with the community</p>
              </div>
              <button onClick={() => setShowAddSkill(false)} style={{ background: '#1e2a3a', border: 'none', color: '#64748b', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            </div>

            <form onSubmit={handleAddSkill}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Skill Title *</label>
                <input value={newSkill.title} onChange={e => setNewSkill({...newSkill, title: e.target.value})} required placeholder="e.g. Python Programming, Guitar Lessons, Yoga Classes..."
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'} onBlur={e => e.target.style.borderColor = '#1e2a3a'} />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Category *</label>
                <select value={newSkill.category} onChange={e => setNewSkill({...newSkill, category: e.target.value})}
                  style={{ ...inputStyle, cursor: 'pointer' }}>
                  {CATEGORIES.filter(c => c !== 'All').map(cat => (
                    <option key={cat} value={cat}>{CATEGORY_ICONS[cat]} {cat}</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Description *</label>
                <textarea value={newSkill.description} onChange={e => setNewSkill({...newSkill, description: e.target.value})} required rows={3}
                  placeholder="Describe what you can teach, your experience level, and what the learner can expect..."
                  style={{ ...inputStyle, resize: 'vertical' }}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'} onBlur={e => e.target.style.borderColor = '#1e2a3a'} />
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Tags (comma separated)</label>
                <input value={newSkill.tags} onChange={e => setNewSkill({...newSkill, tags: e.target.value})}
                  placeholder="e.g. beginner, advanced, online, weekend..."
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'} onBlur={e => e.target.style.borderColor = '#1e2a3a'} />
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit" disabled={addingSkill} className="glow-btn" style={{ flex: 1, color: '#fff', padding: '13px', borderRadius: 100, fontWeight: 700, fontSize: 15, fontFamily: "'Sora',sans-serif", opacity: addingSkill ? 0.7 : 1 }}>
                  {addingSkill ? 'Listing...' : 'List My Skill 🚀'}
                </button>
                <button type="button" onClick={() => setShowAddSkill(false)} style={{ background: '#1e2a3a', border: 'none', color: '#64748b', padding: '13px 20px', borderRadius: 100, cursor: 'pointer', fontSize: 15, fontFamily: "'Sora',sans-serif" }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
