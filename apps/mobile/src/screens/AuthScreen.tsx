import React, { useState } from 'react';
import { ArrowRight, Brain, CheckCircle2, Dumbbell, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, User, Zap } from 'lucide-react';
import { apiRequest, setToken } from '../services/api';

interface Props {
  onAuthenticated: (needsOnboarding: boolean) => void;
}

export const AuthScreen: React.FC<Props> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'welcome' | 'signup' | 'signin'>('welcome');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@') || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string }>('/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password, displayName: name.trim() || 'Athlete', locale: 'en' }),
      });
      setToken(res.token);
      onAuthenticated(true);
    } catch (err: any) {
      setError(err.message || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string }>('/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      setToken(res.token);
      onAuthenticated(false);
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string }>('/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'hamza@athleos.ae', password: 'AthleOS123!' }),
      });
      setToken(res.token);
      onAuthenticated(false);
    } catch (err: any) {
      setError(err.message || 'Could not start demo');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'welcome') {
    return (
      <div
        className="animate-in"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '32px 22px 28px',
          minHeight: '100vh',
        }}
      >
        {/* Top Brand Emblem */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="pulse-lime"
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #D8FF3A 0%, #9EE600 100%)',
                color: '#070A0F',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 900,
                fontSize: 22,
                fontFamily: 'Space Grotesk',
              }}
            >
              A
            </div>
            <div>
              <div className="display-font" style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>
                AthleOS
              </div>
              <div style={{ fontSize: 11, color: 'var(--lime)', fontWeight: 700, letterSpacing: '0.08em', marginTop: 2 }}>
                24/7 AI ATHLETE OS
              </div>
            </div>
          </div>

          {/* Hero Copy */}
          <div style={{ marginTop: 36 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                fontWeight: 800,
                color: 'var(--lime)',
                background: 'rgba(200, 255, 0, 0.12)',
                border: '1px solid rgba(200, 255, 0, 0.3)',
                padding: '5px 11px',
                borderRadius: 999,
              }}
            >
              <Sparkles size={12} /> 100% AI · ZERO HUMAN PT FEES
            </span>
            <h1 style={{ fontSize: 34, lineHeight: 1.08, margin: '16px 0 12px', fontWeight: 800 }}>
              Your 24/7 AI Trainer, Nutritionist &amp; Recovery Brain.
            </h1>
            <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-secondary)', margin: 0 }}>
              Replace AED 2,500/month personal trainers with an adaptive AI coach that programs trusted workouts, adjusts your macros, and responds to your sleep &amp; HRV in real time.
            </p>
          </div>

          {/* Feature Proof Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
            {[
              { Icon: Dumbbell, color: '#C8FF00', title: 'Trusted Science Programs', desc: 'PHUL, PPL, 5/3/1 & 5×5 with offline set logging & PR tracking' },
              { Icon: Brain, color: '#00D4FF', title: 'Action-Taking AI Coach', desc: 'Swaps busy machines, shortens sessions & adapts plans with your approval' },
              { Icon: ShieldCheck, color: '#10B981', title: 'Closed-Loop Nutrition & Recovery', desc: 'Macro-matched Cook vs. Order meals + HealthKit readiness scaling' },
            ].map(({ Icon, color, title, desc }) => (
              <div
                key={title}
                className="card"
                style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, borderRadius: 16 }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: `${color}1A`,
                    border: `1px solid ${color}40`,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={18} color={color} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800 }}>{title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTAs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 26 }}>
          {error && <div style={{ color: 'var(--coral)', fontSize: 12, textAlign: 'center' }}>{error}</div>}
          <button
            className="btn btn-lime"
            style={{ width: '100%', padding: '15px 18px', fontSize: 15 }}
            onClick={() => {
              setError('');
              setMode('signup');
            }}
          >
            Create Free Account <ArrowRight size={16} />
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              className="btn btn-ghost"
              style={{ padding: '13px 12px' }}
              onClick={() => {
                setError('');
                setMode('signin');
              }}
            >
              Sign In
            </button>
            <button className="btn btn-blue" style={{ padding: '13px 12px' }} disabled={loading} onClick={handleDemo}>
              <Zap size={14} /> {loading ? 'Loading...' : 'Live Demo'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isSignUp = mode === 'signup';

  return (
    <div className="animate-in" style={{ padding: '28px 22px', display: 'flex', flexDirection: 'column', gap: 18, minHeight: '100vh' }}>
      <button
        className="btn btn-ghost"
        style={{ alignSelf: 'flex-start', padding: '7px 12px', fontSize: 12 }}
        onClick={() => setMode('welcome')}
      >
        ← Back
      </button>

      <div>
        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--lime)', letterSpacing: '0.08em' }}>
          {isSignUp ? 'STEP 1 OF 2 · CREATE ACCOUNT' : 'WELCOME BACK'}
        </div>
        <h1 style={{ fontSize: 28, margin: '6px 0 6px', fontWeight: 800 }}>
          {isSignUp ? 'Start Your AI Coaching' : 'Sign In to AthleOS'}
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
          {isSignUp
            ? 'Create your account, then complete your 60-second athlete onboarding.'
            : 'Enter your credentials or launch the pre-seeded investor demo account.'}
        </p>
      </div>

      <form onSubmit={isSignUp ? handleSignUp : handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {isSignUp && (
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
              Full Name
            </label>
            <div style={{ position: 'relative' }}>
              <User size={15} color="#64748B" style={{ position: 'absolute', left: 13, top: 14 }} />
              <input
                className="input"
                style={{ paddingLeft: 38 }}
                placeholder="e.g. Hamza Al Mansouri"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
            Email Address
          </label>
          <div style={{ position: 'relative' }}>
            <Mail size={15} color="#64748B" style={{ position: 'absolute', left: 13, top: 14 }} />
            <input
              className="input"
              type="email"
              style={{ paddingLeft: 38 }}
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
            Password
          </label>
          <div style={{ position: 'relative' }}>
            <Lock size={15} color="#64748B" style={{ position: 'absolute', left: 13, top: 14 }} />
            <input
              className="input"
              type={showPw ? 'text' : 'password'}
              style={{ paddingLeft: 38, paddingRight: 40 }}
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              style={{
                position: 'absolute',
                right: 10,
                top: 10,
                background: 'none',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
              }}
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {error && (
          <div style={{ fontSize: 12, color: '#FF758F', background: 'rgba(255,77,109,0.12)', padding: 10, borderRadius: 10 }}>
            {error}
          </div>
        )}

        <button className="btn btn-lime" type="submit" disabled={loading} style={{ padding: '14px', fontSize: 15, marginTop: 4 }}>
          {loading ? 'Authenticating...' : isSignUp ? 'Continue to Onboarding' : 'Sign In'} <ArrowRight size={16} />
        </button>
      </form>

      <div className="card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--blue)' }}>Demo Athlete Credentials</div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>hamza@athleos.ae · AthleOS123!</div>
        </div>
        <button className="btn btn-blue" style={{ padding: '8px 12px', fontSize: 12 }} onClick={handleDemo}>
          <CheckCircle2 size={13} /> 1-Tap Login
        </button>
      </div>

      <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
        {isSignUp ? 'Already have an account? ' : "Don't have an account yet? "}
        <button
          onClick={() => {
            setError('');
            setMode(isSignUp ? 'signin' : 'signup');
          }}
          style={{ background: 'none', border: 'none', color: 'var(--lime)', fontWeight: 800, cursor: 'pointer' }}
        >
          {isSignUp ? 'Sign In' : 'Create Account'}
        </button>
      </div>
    </div>
  );
};
