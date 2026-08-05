import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const StarRating = ({ value, onChange, readonly = false }) => (
  <div style={{ display: 'flex', gap: 4 }}>
    {[1,2,3,4,5].map(star => (
      <span key={star} onClick={() => !readonly && onChange && onChange(star)}
        style={{ fontSize: readonly ? 16 : 28, cursor: readonly ? 'default' : 'pointer', color: star <= value ? '#fbbf24' : '#1e2a3a', transition: 'color 0.15s' }}>
        ★
      </span>
    ))}
  </div>
);

export default function Reviews() {
  const { userId } = useParams();
  const { user }   = useAuth();
  const [data,       setData]       = useState({ reviews: [], average: 0, total: 0 });
  const [mySwaps,    setMySwaps]    = useState([]);
  const [rating,     setRating]     = useState(5);
  const [comment,    setComment]    = useState('');
  const [swapId,     setSwapId]     = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg,        setMsg]        = useState('');

  useEffect(() => { fetchReviews(); fetchMySwaps(); }, [userId]);

  const fetchReviews = async () => {
    try { const { data } = await API.get(`/reviews/user/${userId}`); setData(data); }
    catch (err) { console.error(err); }
  };

  const fetchMySwaps = async () => {
    try {
      const { data } = await API.get('/swaps/me');
      const completed = [...(data.incoming || []), ...(data.outgoing || [])]
        .filter(s => s.status === 'completed' &&
          (s.requester._id === userId || s.receiver._id === userId));
      setMySwaps(completed);
      if (completed.length > 0) setSwapId(completed[0]._id);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!swapId) return;
    setSubmitting(true);
    try {
      await API.post('/reviews', { swapId, rating, comment });
      setMsg('Review submitted!');
      setComment(''); setRating(5);
      fetchReviews();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to submit');
    } finally { setSubmitting(false); }
  };

  return (
    <div style={{ background: '#080c14', minHeight: '100vh', padding: '40px 24px', fontFamily: "'Sora', sans-serif" }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <p style={{ fontSize: 12, color: '#3b82f6', letterSpacing: 3, textTransform: 'uppercase', fontFamily: "'Space Mono',monospace", marginBottom: 8 }}>REVIEWS</p>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f1f5f9', marginBottom: 32 }}>User Reviews</h1>

        {/* Rating summary */}
        <div style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16, padding: 28, marginBottom: 28, display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 52, fontWeight: 800, color: '#fbbf24', fontFamily: "'Space Mono',monospace", lineHeight: 1 }}>{data.average || '—'}</div>
            <StarRating value={Math.round(data.average)} readonly />
            <div style={{ fontSize: 12, color: '#475569', marginTop: 6 }}>{data.total} reviews</div>
          </div>
          <div style={{ flex: 1, height: 1, background: '#1e2a3a' }} />
          <div style={{ fontSize: 14, color: '#475569', maxWidth: 200 }}>
            {data.total === 0 ? 'No reviews yet. Be the first!' : `Based on ${data.total} completed swap${data.total > 1 ? 's' : ''}`}
          </div>
        </div>

        {/* Leave a review */}
        {user && user._id !== userId && mySwaps.length > 0 && (
          <div style={{ background: '#0d1423', border: '1px solid #1e3a5f', borderRadius: 16, padding: 28, marginBottom: 28 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', marginBottom: 20 }}>Leave a Review</h3>
            {msg && <div style={{ background: '#052e16', border: '1px solid #22c55e', color: '#22c55e', padding: '10px 16px', borderRadius: 8, marginBottom: 16, fontSize: 13 }}>{msg}</div>}
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Your Rating</label>
                <StarRating value={rating} onChange={setRating} />
              </div>
              {mySwaps.length > 1 && (
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Select Swap</label>
                  <select value={swapId} onChange={e => setSwapId(e.target.value)}
                    style={{ width: '100%', background: '#080c14', border: '1px solid #1e2a3a', borderRadius: 10, padding: '11px 16px', color: '#e2e8f0', fontSize: 14, outline: 'none', fontFamily: "'Sora',sans-serif" }}>
                    {mySwaps.map(s => <option key={s._id} value={s._id}>{s.offeredSkill?.title} ⇄ {s.wantedSkill?.title}</option>)}
                  </select>
                </div>
              )}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 8, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Comment (optional)</label>
                <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3}
                  placeholder="Share your experience with this swap..."
                  style={{ width: '100%', background: '#080c14', border: '1px solid #1e2a3a', borderRadius: 10, padding: '11px 16px', color: '#e2e8f0', fontSize: 14, outline: 'none', resize: 'vertical', fontFamily: "'Sora',sans-serif" }}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = '#1e2a3a'} />
              </div>
              <button type="submit" disabled={submitting} style={{ background: 'linear-gradient(135deg,#1d4ed8,#2563eb)', color: '#fff', padding: '11px 28px', borderRadius: 100, fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer', fontFamily: "'Sora',sans-serif", opacity: submitting ? 0.7 : 1 }}>
                {submitting ? 'Submitting...' : 'Submit Review ⭐'}
              </button>
            </form>
          </div>
        )}

        {/* Reviews list */}
        {data.reviews.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 16 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>⭐</div>
            <p style={{ color: '#334155', fontSize: 14 }}>No reviews yet</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {data.reviews.map(review => (
              <div key={review._id} style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 14, padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 }}>
                      {review.reviewer?.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: '#f1f5f9', fontSize: 14 }}>{review.reviewer?.name}</div>
                      <div style={{ fontSize: 11, color: '#334155' }}>{new Date(review.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <StarRating value={review.rating} readonly />
                </div>
                {review.comment && <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7, fontStyle: 'italic' }}>"{review.comment}"</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}