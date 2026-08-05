import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';

const RequestSwap = () => {
  const { skillId } = useParams();
  const navigate    = useNavigate();
  const [wantedSkill,  setWantedSkill]  = useState(null);
  const [mySkills,     setMySkills]     = useState([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [message,      setMessage]      = useState('');
  const [loading,      setLoading]      = useState(false);
  const [pageLoading,  setPageLoading]  = useState(true);
  const [success,      setSuccess]      = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [skillRes, mySkillsRes] = await Promise.all([
          API.get(`/skills/${skillId}`),
          API.get('/skills/user/my'),
        ]);
        setWantedSkill(skillRes.data);
        setMySkills(mySkillsRes.data);
      } catch (err) { console.error(err); }
      finally { setPageLoading(false); }
    };
    fetchData();
  }, [skillId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSkill) return alert('Please select a skill to offer');
    setLoading(true);
    try {
      await API.post('/swaps', {
        receiverId:    wantedSkill.owner._id,
        offeredSkillId: selectedSkill,
        wantedSkillId:  skillId,
        message,
      });
      setSuccess(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send swap request');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) return (
    <div style={{ background: '#080c14', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#334155', fontFamily: "'Sora', sans-serif" }}>
      Loading...
    </div>
  );

  if (success) return (
    <div style={{ background: '#080c14', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Sora', sans-serif" }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <div style={{ fontSize: 64, marginBottom: 24 }}>🎉</div>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 12 }}>Swap Request Sent!</h2>
        <p style={{ color: '#475569', marginBottom: 32 }}>Your request has been sent to {wantedSkill?.owner?.name}. You'll be notified when they respond.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button onClick={() => navigate('/swaps')} style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb)', color: '#fff', padding: '12px 28px', borderRadius: 100, border: 'none', fontWeight: 700, cursor: 'pointer', fontFamily: "'Sora', sans-serif" }}>
            View My Swaps
          </button>
          <button onClick={() => navigate('/')} style={{ background: 'transparent', border: '1px solid #1e2a3a', color: '#64748b', padding: '12px 28px', borderRadius: 100, fontWeight: 600, cursor: 'pointer', fontFamily: "'Sora', sans-serif" }}>
            Browse More
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ background: '#080c14', minHeight: '100vh', padding: '40px 24px', fontFamily: "'Sora', sans-serif" }}>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 14, marginBottom: 32, fontFamily: "'Sora', sans-serif', display: 'flex', alignItems: 'center', gap: 6" }}>
          ← Back
        </button>

        <div style={{ marginBottom: 32 }}>
          <p style={{ fontSize: 12, color: '#3b82f6', letterSpacing: 3, textTransform: 'uppercase', fontFamily: "'Space Mono', monospace", marginBottom: 8 }}>NEW REQUEST</p>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f1f5f9' }}>Request a Swap</h1>
        </div>

        {/* Wanted Skill Card */}
        {wantedSkill && (
          <div style={{ background: '#0d1423', border: '1px solid #1e3a5f', borderRadius: 16, padding: 24, marginBottom: 32 }}>
            <p style={{ fontSize: 11, color: '#3b82f6', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>You want to learn</p>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginBottom: 6 }}>{wantedSkill.title}</h3>
            <p style={{ fontSize: 14, color: '#475569', marginBottom: 12 }}>{wantedSkill.description}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 12 }}>
                {wantedSkill.owner?.name?.[0]}
              </div>
              <span style={{ fontSize: 13, color: '#64748b' }}>Offered by {wantedSkill.owner?.name}</span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16, padding: 28, marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#64748b', marginBottom: 12, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>
              Select a Skill to Offer
            </label>
            {mySkills.length === 0 ? (
              <div style={{ color: '#475569', fontSize: 14, padding: '20px', textAlign: 'center', background: '#080c14', borderRadius: 10, border: '1px solid #1e2a3a' }}>
                You have no listed skills yet.{' '}
                <span onClick={() => navigate('/')} style={{ color: '#3b82f6', cursor: 'pointer' }}>Add a skill first!</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {mySkills.map(skill => (
                  <div key={skill._id} onClick={() => setSelectedSkill(skill._id)} style={{
                    background: selectedSkill === skill._id ? '#0f1e3d' : '#080c14',
                    border: `1px solid ${selectedSkill === skill._id ? '#2563eb' : '#1e2a3a'}`,
                    borderRadius: 10, padding: '14px 18px', cursor: 'pointer', transition: 'all 0.2s',
                  }}>
                    <div style={{ fontWeight: 600, color: '#f1f5f9' }}>{skill.title}</div>
                    <div style={{ fontSize: 12, color: '#3b82f6', marginTop: 2 }}>{skill.category}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16, padding: 28, marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#64748b', marginBottom: 12, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>
              Message (optional)
            </label>
            <textarea
              value={message} onChange={e => setMessage(e.target.value)}
              placeholder={`Hi ${wantedSkill?.owner?.name}! I'd love to swap skills with you...`}
              rows={4}
              style={{ width: '100%', background: '#080c14', border: '1px solid #1e2a3a', borderRadius: 10, padding: '12px 16px', color: '#e2e8f0', fontSize: 15, outline: 'none', resize: 'vertical', fontFamily: "'Sora', sans-serif" }}
              onFocus={e => e.target.style.borderColor = '#3b82f6'}
              onBlur={e => e.target.style.borderColor = '#1e2a3a'}
            />
          </div>

          <button type="submit" disabled={loading || mySkills.length === 0} style={{
            width: '100%', background: 'linear-gradient(135deg, #1d4ed8, #2563eb)', color: '#fff',
            padding: '14px', borderRadius: 100, fontWeight: 700, fontSize: 16, border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer', fontFamily: "'Sora', sans-serif",
            opacity: loading ? 0.7 : 1, transition: 'all 0.3s',
          }}>
            {loading ? 'Sending Request...' : 'Send Swap Request 🔄'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RequestSwap;