import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await API.post('/auth/register', formData);
      login({ _id: data._id, name: data.name, email: data.email }, data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ background: '#080c14', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: "'Sora', sans-serif" }}>
      <div style={{ background: '#0d1423', border: '1px solid #1e2a3a', borderRadius: 20, padding: 40, width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🔄</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>Create Account</h2>
          <p style={{ fontSize: 14, color: '#475569' }}>Join SkillSwap and start trading skills</p>
        </div>

        {error && (
          <div style={{ background: '#2d1515', border: '1px solid #7f1d1d', color: '#ef4444', padding: '12px 16px', borderRadius: 10, marginBottom: 20, fontSize: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {[
            { label: 'Full Name', name: 'name',     type: 'text',     placeholder: 'Your full name' },
            { label: 'Email',     name: 'email',    type: 'email',    placeholder: 'you@example.com' },
            { label: 'Password',  name: 'password', type: 'password', placeholder: 'Min 6 characters' },
          ].map(field => (
            <div key={field.name} style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 12, color: '#64748b', marginBottom: 8, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>{field.label}</label>
              <input
                type={field.type} name={field.name} value={formData[field.name]}
                onChange={handleChange} required placeholder={field.placeholder}
                style={{ width: '100%', background: '#080c14', border: '1px solid #1e2a3a', borderRadius: 10, padding: '12px 16px', color: '#e2e8f0', fontSize: 15, outline: 'none', fontFamily: "'Sora', sans-serif" }}
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = '#1e2a3a'}
              />
            </div>
          ))}
          <button type="submit" disabled={loading} style={{ width: '100%', background: 'linear-gradient(135deg, #1d4ed8, #2563eb)', color: '#fff', padding: '13px', borderRadius: 100, fontWeight: 700, fontSize: 16, border: 'none', cursor: 'pointer', marginTop: 8, fontFamily: "'Sora', sans-serif", opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 14, color: '#475569', marginTop: 24 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;