import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Mail, Shield, User, ArrowLeft, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { authApi } from '../api/auth.api';
import { extractErrorMessage, setAccessToken } from '../api/client';

const CODE_EXPIRY_SECONDS = 120; // 2 minutes

// mode: 'login' | 'register' | 'verify' | 'forgot' | 'reset'
export default function LoginPage() {
  const { login, appConfig } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [showPw, setShowPw] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devResetToken, setDevResetToken] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Countdown timer state
  const [countdown, setCountdown] = useState(0);
  const [resending, setResending] = useState(false);
  const timerRef = useRef(null);

  const startTimer = useCallback((seconds = CODE_EXPIRY_SECONDS) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setCountdown(seconds);
    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const handleLogin = async (e) => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Invalid credentials');
      if (err?.response?.data?.code === 'EMAIL_NOT_VERIFIED') {
        setError('Please verify your email first.');
        setTimeout(() => { setMode('verify'); startTimer(); }, 1000);
      } else {
        setError(msg);
      }
    } finally { setSubmitting(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      await authApi.register(name.trim(), email.trim(), password);
      toast.success('Verification code sent to your email!');
      setMode('verify');
      startTimer();
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed'));
    } finally { setSubmitting(false); }
  };

  const handleVerify = async (e) => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      const data = await authApi.verifyEmail(email.trim(), code.trim());
      setAccessToken(data.accessToken);
      toast.success('Email verified! Signing you in...');
      window.location.href = data.user.role === 'ADMIN' ? '/admin' : '/dashboard';
    } catch (err) {
      setError(extractErrorMessage(err, 'Verification failed'));
    } finally { setSubmitting(false); }
  };

  const handleResend = async () => {
    if (!email.trim()) { toast.error('Enter your email first'); return; }
    setResending(true);
    try {
      await authApi.resendVerification(email.trim());
      toast.success('New code sent!');
      setCode('');
      setError('');
      startTimer();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not resend code'));
    } finally { setResending(false); }
  };

  const handleForgot = async (e) => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      toast.success('Reset request processed');
      if (res.data?.resetToken) {
        setDevResetToken(res.data.resetToken);
        setResetToken(res.data.resetToken);
      }
      setMode('reset');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed'));
    } finally { setSubmitting(false); }
  };

  const handleReset = async (e) => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      await authApi.resetPassword(resetToken.trim(), newPassword);
      toast.success('Password reset! Please sign in.');
      setMode('login'); setPassword(''); setNewPassword('');
    } catch (err) {
      setError(extractErrorMessage(err, 'Reset failed'));
    } finally { setSubmitting(false); }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-200 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {appConfig?.siteName || 'PassVault'}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Encrypted Password &amp; Platform Management
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          {/* LOGIN */}
          {mode === 'login' && (
            <>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Sign in to your vault</h2>
              <form onSubmit={handleLogin} className="mt-5 space-y-4">
                <Field label="Email" icon={<Mail className="h-4 w-4 text-slate-400" />}>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" className={inputCls} />
                </Field>
                <Field label="Password" icon={null}>
                  <PasswordInput value={password} onChange={setPassword} show={showPw} toggle={() => setShowPw(s => !s)} />
                </Field>
                <SubmitBtn loading={submitting} label="Sign In" />
              </form>
              <div className="mt-5 flex items-center justify-between text-sm">
                <button onClick={() => { setMode('register'); setError(''); }} className="text-indigo-600 hover:underline dark:text-indigo-400">
                  Create account
                </button>
                {appConfig?.allowPasswordReset && (
                  <button onClick={() => { setMode('forgot'); setError(''); }} className="text-slate-500 hover:underline dark:text-slate-400">
                    Forgot password?
                  </button>
                )}
              </div>
            </>
          )}

          {/* REGISTER */}
          {mode === 'register' && (
            <>
              <BackBtn onClick={() => { setMode('login'); setError(''); }} />
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Create your account</h2>
              <form onSubmit={handleRegister} className="mt-5 space-y-4">
                <Field label="Full Name" icon={<User className="h-4 w-4 text-slate-400" />}>
                  <input type="text" required minLength={2} value={name} onChange={e => setName(e.target.value)}
                    placeholder="Your name" className={inputCls} />
                </Field>
                <Field label="Email" icon={<Mail className="h-4 w-4 text-slate-400" />}>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" className={inputCls} />
                </Field>
                <Field label="Password" icon={null}>
                  <PasswordInput value={password} onChange={setPassword} show={showPw} toggle={() => setShowPw(s => !s)}
                    placeholder="Min 8 chars, upper, lower, digit, symbol" />
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Must be 8+ characters with uppercase, lowercase, number, and special character (e.g. <code>Pass@123</code>).
                  </p>
                </Field>
                <SubmitBtn loading={submitting} label="Create Account" />
              </form>
              <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
                Already have an account?{' '}
                <button onClick={() => { setMode('login'); setError(''); }} className="text-indigo-600 hover:underline dark:text-indigo-400">Sign in</button>
              </p>
            </>
          )}

          {/* VERIFY */}
          {mode === 'verify' && (
            <>
              <BackBtn onClick={() => { setMode('register'); setError(''); }} />
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Verify your email</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Enter the 6-digit code sent to <strong>{email || 'your email'}</strong>
              </p>

              {/* Countdown timer */}
              <div className="mt-3 flex items-center justify-center gap-2">
                <Clock className="h-4 w-4 text-slate-400" />
                {countdown > 0 ? (
                  <span className={`text-sm font-semibold ${countdown <= 30 ? 'text-red-600 dark:text-red-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                    Code expires in {formatTime(countdown)}
                  </span>
                ) : (
                  <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                    Code expired — please resend
                  </span>
                )}
              </div>

              {/* Timer progress bar */}
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ease-linear ${countdown <= 30 ? 'bg-red-500' : 'bg-indigo-600'}`}
                  style={{ width: `${(countdown / CODE_EXPIRY_SECONDS) * 100}%` }}
                />
              </div>

              <form onSubmit={handleVerify} className="mt-5 space-y-4">
                <Field label="Email" icon={<Mail className="h-4 w-4 text-slate-400" />}>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" className={inputCls} />
                </Field>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Verification Code</label>
                  <input type="text" required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456" maxLength={6}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-center text-2xl font-bold tracking-widest text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                </div>
                <SubmitBtn loading={submitting} label="Verify & Sign In" />
              </form>

              <div className="mt-3 text-center">
                <button
                  onClick={handleResend}
                  disabled={resending || (countdown > 90)}
                  className="text-sm text-slate-500 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-400"
                >
                  {resending ? 'Sending...' : countdown > 90
                    ? `Resend available in ${formatTime(countdown - 90)}`
                    : "Didn't receive a code? Resend"}
                </button>
              </div>
            </>
          )}

          {/* FORGOT */}
          {mode === 'forgot' && (
            <>
              <BackBtn onClick={() => { setMode('login'); setError(''); }} />
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Reset your password</h2>
              <form onSubmit={handleForgot} className="mt-5 space-y-4">
                <Field label="Email" icon={<Mail className="h-4 w-4 text-slate-400" />}>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" className={inputCls} />
                </Field>
                <SubmitBtn loading={submitting} label="Send Reset Link" />
              </form>
            </>
          )}

          {/* RESET */}
          {mode === 'reset' && (
            <>
              <BackBtn onClick={() => { setMode('login'); setError(''); }} />
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Set new password</h2>
              {devResetToken && (
                <div className="mt-3 rounded-lg bg-yellow-50 p-3 text-xs text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                  <strong>Dev token:</strong> {devResetToken}
                </div>
              )}
              <form onSubmit={handleReset} className="mt-5 space-y-4">
                <Field label="Reset Token" icon={<KeyRound className="h-4 w-4 text-slate-400" />}>
                  <input type="text" required value={resetToken} onChange={e => setResetToken(e.target.value)}
                    placeholder="Paste reset token" className={inputCls} />
                </Field>
                <Field label="New Password" icon={null}>
                  <PasswordInput value={newPassword} onChange={setNewPassword} show={showPw}
                    toggle={() => setShowPw(s => !s)} placeholder="Min 8 chars..." />
                </Field>
                <SubmitBtn loading={submitting} label="Reset Password" />
              </form>
            </>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-slate-400">
          AES-256-GCM Encryption • Argon2id Hashing • Zero-Knowledge Credentials
        </p>
      </div>
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500";

function Field({ label, icon, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className={icon ? 'relative' : ''}>
        {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">{icon}</span>}
        <div className={icon ? 'pl-10' : ''}>{children}</div>
      </div>
    </div>
  );
}

function PasswordInput({ value, onChange, show, toggle, placeholder = 'Your password' }) {
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} required value={value}
        onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className={inputCls + ' pr-10'} />
      <button type="button" onClick={toggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function SubmitBtn({ loading, label }) {
  return (
    <button type="submit" disabled={loading}
      className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50">
      {loading ? 'Please wait...' : label}
    </button>
  );
}

function BackBtn({ onClick }) {
  return (
    <button onClick={onClick} className="mb-4 flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
      <ArrowLeft className="h-4 w-4" /> Back
    </button>
  );
}
