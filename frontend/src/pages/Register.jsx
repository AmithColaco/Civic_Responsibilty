import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import AppNav from '../components/common/AppNav';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const Register = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const update = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.password.length < 6) {
      setErrorMsg('Please use a password with at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setErrorMsg('The two passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
          role: 'citizen',
          department: null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not create your account. Please try again.');
      }

      showToast('Account created! Please log in.', 'success');
      navigate('/login');
    } catch (err) {
      setErrorMsg(err.message || 'No connection. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const toggleBtn = (
    <button
      type="button"
      onClick={() => setShowPassword((v) => !v)}
      style={{
        position: 'absolute',
        right: '8px',
        minHeight: '40px',
        padding: '6px 12px',
        background: 'var(--bg-subtle)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        color: 'var(--text-main)',
        fontSize: '15px',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        cursor: 'pointer',
      }}
    >
      {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
      <span>{showPassword ? 'Hide' : 'Show'}</span>
    </button>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppNav />

      <main className="page-container fade-in" style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
        <div className="laptop-split-auth" style={{ width: '100%' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--accent)' }}>{t.cityTag}</p>
            <h1>{t.signupBtn}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Takes less than a minute. Once signed up, you can report problems with a photo and
              follow progress until they are fixed.
            </p>
          </div>

          <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {errorMsg && (
              <div
                role="alert"
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--danger-light)',
                  color: 'var(--danger)',
                  border: '1px solid #fca5a5',
                  fontWeight: 600,
                }}
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Input
                label="Full name"
                name="name"
                required
                autoComplete="name"
                placeholder="Your name"
                value={form.name}
                onChange={update('name')}
              />

              <Input
                label="Email address"
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={update('email')}
              />

              <Input
                label="Phone number (optional)"
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={update('phone')}
              />

              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                hint="Use at least 6 characters"
                placeholder="Create a password"
                value={form.password}
                onChange={update('password')}
                rightButton={toggleBtn}
              />

              <Input
                label="Confirm password"
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                required
                placeholder="Type your password again"
                value={form.confirmPassword}
                onChange={update('confirmPassword')}
              />

              <Button type="submit" fullWidth disabled={loading}>
                <UserPlus size={20} aria-hidden="true" />
                <span>{loading ? 'Creating account…' : t.signupBtn}</span>
              </Button>
            </form>

            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ fontWeight: 700 }}>
                {t.loginBtn}
              </Link>
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Register;
