import { useState, useEffect } from 'react';
import API from '../api/axios';

const STATUS_COLORS = {
  pending:   { bg: '#2d2005', border: '#854d0e', color: '#fbbf24' },
  accepted:  { bg: '#052e16', border: '#166534', color: '#22c55e' },
  rejected:  { bg: '#2d1515', border: '#7f1d1d', color: '#ef4444' },
  completed: { bg: '#0f1729', border: '#1e3a5f', color: '#60a5fa' },
};

const SwapDashboard = () => {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [tab,      setTab]      = useState('incoming');
  const [loading,  setLoading]  = useState(false);

  useEffect(() => { fetchSwaps(); }, []);

  const fetchSwaps = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/swaps/me');
      setIncoming(data.incoming || []);
      setOutgoing(data.outgoing || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleStatus = async (id, status) => {
    try {
      await API.patch(`/swaps/${id}`, { status });
      fetchSwaps();
    } catch (err) { console.error(err); }
  };

  const handleComplete = async (id) => {
    try {
      await API.patch(`/swaps/${id}/complete`);
      fetchSwaps();
    } catch (err) { console.error(err); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this swap request?')) return;
    try {
      await API.delete(`/swaps/${id}`);
      fetchSwaps();
    } catch (err) { console.error(err); }
  };

  const SwapCard = ({ swap, type }) => {
    const s = STATUS_COLORS[swap.status] || STATUS_COLORS.pending;
    return (
      <div style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16, padding: 24, marginBottom: 16, transition: 'border-color 0.3s' }}
        onMouseEnter={e => e.currentTarget.style.borderColor = '#3b82f644'}
        onMouseLeave={e => e.currentTarget.style.borderColor = '#1e2a3a'}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>
              {type === 'incoming' ? swap.requester?.name?.[0] : swap.receiver?.name?.[0]}
            </div>
            <div>
              <div style={{ fontWeight: 600, color: '#f1f5f9', fontSize: 15 }}>
                {type === 'incoming' ? swap.requester?.name : swap.receiver?.name}
              </div>
              <div style={{ fontSize: 12, color: '#475569' }}>
                {type === 'incoming' ? swap.requester?.email : swap.receiver?.email}
              </div>
            </div>
          </div>
          <span style={{ fontSize: 12, padding: '4px 14px', borderRadius: 100, background: s.bg, border: `1px solid ${s.border}`, color: s.color, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
            {swap.status}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center', marginBottom: 16 }}>
          <div style={{ background: '#080c14', border: '1px solid #1e2a3a', borderRadius: 10, padding: '12px 16px' }}>
            <div style={{ fontSize: 11, color: '#475569', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>Offering</div>
            <div style={{ fontWeight: 600, color: '#f1f5f9' }}>{swap.offeredSkill?.title}</div>
            <div style={{ fontSize: 12, color: '#3b82f6' }}>{swap.offeredSkill?.category}</div>
          </div>
          <div style={{ fontSize: 20, color: '#3b82f6', textAlign: 'center' }}>⇄</div>
          <div style={{ background: '#080c14', border: '1px solid #1e2a3a', borderRadius: 10, padding: '12px 16px' }}>
            <div style={{ fontSize: 11, color: '#475569', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>Wanting</div>
            <div style={{ fontWeight: 600, color: '#f1f5f9' }}>{swap.wantedSkill?.title}</div>
            <div style={{ fontSize: 12, color: '#3b82f6' }}>{swap.wantedSkill?.category}</div>
          </div>
        </div>

        {swap.message && (
          <div style={{ background: '#080c14', border: '1px solid #1e2a3a', borderRadius: 10, padding: '12px 16px', marginBottom: 16, fontSize: 14, color: '#64748b', fontStyle: 'italic' }}>
            💬 "{swap.message}"
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {type === 'incoming' && swap.status === 'pending' && (
            <>
              <button onClick={() => handleStatus(swap._id, 'accepted')} style={{ background: '#14532d', border: '1px solid #166534', color: '#22c55e', padding: '8px 20px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Sora', sans-serif" }}>
                ✓ Accept
              </button>
              <button onClick={() => handleStatus(swap._id, 'rejected')} style={{ background: '#2d1515', border: '1px solid #7f1d1d', color: '#ef4444', padding: '8px 20px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Sora', sans-serif" }}>
                ✗ Reject
              </button>
            </>
          )}
          {swap.status === 'accepted' && (
            <button onClick={() => handleComplete(swap._id)} style={{ background: '#0f1729', border: '1px solid #1e3a5f', color: '#60a5fa', padding: '8px 20px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Sora', sans-serif" }}>
              ✦ Mark Completed
            </button>
          )}
          {type === 'outgoing' && swap.status === 'pending' && (
            <button onClick={() => handleCancel(swap._id)} style={{ background: 'transparent', border: '1px solid #1e2a3a', color: '#475569', padding: '8px 20px', borderRadius: 100, fontSize: 13, cursor: 'pointer', fontFamily: "'Sora', sans-serif" }}>
              Cancel Request
            </button>
          )}
        </div>
      </div>
    );
  };

  const list = tab === 'incoming' ? incoming : outgoing;

  return (
    <div style={{ background: '#080c14', minHeight: '100vh', padding: '40px 24px', fontFamily: "'Sora', sans-serif" }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 12, color: '#3b82f6', letterSpacing: 3, textTransform: 'uppercase', fontFamily: "'Space Mono', monospace", marginBottom: 8 }}>DASHBOARD</p>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#f1f5f9' }}>My Swaps</h1>
        </div>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Incoming', val: incoming.length, color: '#3b82f6' },
            { label: 'Outgoing', val: outgoing.length, color: '#a78bfa' },
            { label: 'Accepted', val: [...incoming, ...outgoing].filter(s => s.status === 'accepted').length, color: '#22c55e' },
            { label: 'Completed', val: [...incoming, ...outgoing].filter(s => s.status === 'completed').length, color: '#60a5fa' },
          ].map(card => (
            <div key={card.label} style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 12, padding: '20px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: card.color, fontFamily: "'Space Mono', monospace" }}>{card.val}</div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 4, textTransform: 'uppercase', letterSpacing: 1 }}>{card.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 100, padding: 4, marginBottom: 32, width: 'fit-content' }}>
          {['incoming', 'outgoing'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '8px 24px', borderRadius: 100, border: 'none', cursor: 'pointer',
              background: tab === t ? '#2563eb' : 'transparent',
              color: tab === t ? '#fff' : '#475569',
              fontWeight: 600, fontSize: 14, fontFamily: "'Sora', sans-serif",
              transition: 'all 0.2s', textTransform: 'capitalize',
            }}>
              {t} {t === 'incoming' ? `(${incoming.length})` : `(${outgoing.length})`}
            </button>
          ))}
        </div>

        {/* Swap List */}
        {loading ? (
          <div style={{ textAlign: 'center', color: '#334155', padding: '60px 0' }}>Loading swaps...</div>
        ) : list.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#334155', padding: '60px 0', background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16 }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🔄</div>
            <p>No {tab} swap requests yet.</p>
          </div>
        ) : (
          list.map(swap => <SwapCard key={swap._id} swap={swap} type={tab} />)
        )}
      </div>
    </div>
  );
};

export default SwapDashboard;