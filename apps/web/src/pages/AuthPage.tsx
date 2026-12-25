import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Flame, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { apiRequest, type User } from '../lib/api';
import SafeImage from '../components/SafeImage';

const tokenKey = 'ember_saffron_token';
const userKey = 'ember_saffron_user';

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isSignup = location.pathname === '/sign-up';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setError('');
    setPassword('');
  }, [location.pathname]);

  useEffect(() => {
    const token = localStorage.getItem(tokenKey);
    if (!token) return;
    apiRequest<User>('/auth/me', {}, token).then((user) => {
      localStorage.setItem(userKey, JSON.stringify(user));
      navigate(user.role === 'admin' || user.role === 'staff' ? '/admin' : '/account', { replace: true });
    }).catch(() => {
      localStorage.removeItem(tokenKey);
      localStorage.removeItem(userKey);
    });
  }, [navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = isSignup ? { name: name.trim(), email: email.trim(), phone: phone.trim(), password } : { email: email.trim(), password };
      const data = await apiRequest<{ token: string; user: User }>(`/auth/${isSignup ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      localStorage.setItem(tokenKey, data.token);
      localStorage.setItem(userKey, JSON.stringify(data.user));
      navigate(data.user.role === 'admin' || data.user.role === 'staff' ? '/admin' : '/account', { replace: true });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'We could not complete your request. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link to="/" className="auth-brand" aria-label="Craveza home">
          <span className="auth-brand-mark"><Flame size={23} /></span>
          <span><strong>craveza</strong><small>A LITTLE BOLD IN EVERY BITE</small></span>
        </Link>
        <div className="auth-content">
          <span className="auth-kicker">A SEAT AT OUR TABLE</span>
          <h1>{isSignup ? <>Join the <em>table.</em></> : <>Welcome <em>back.</em></>}</h1>
          <p>{isSignup ? 'Create your Craveza account to keep your favourites close and follow every order.' : 'Sign in to pick up where you left off and keep an eye on your orders.'}</p>
          <form className="auth-form" onSubmit={submit}>
            {isSignup && <label><span><UserRound size={16}/> Full name</span><input autoComplete="name" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" /></label>}
            <label><span><Mail size={16}/> Email address</span><input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
            {isSignup && <label><span><UserRound size={16}/> Phone number <small>Optional</small></span><input autoComplete="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="0712 345 678" /></label>}
            <label><span><LockKeyhole size={16}/> Password</span><input autoComplete={isSignup ? 'new-password' : 'current-password'} type="password" required minLength={isSignup ? 8 : 1} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'} /></label>
            {error && <div className="auth-error" role="alert">{error}</div>}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'} <ArrowRight size={18}/></button>
          </form>
          <div className="auth-switch">
            {isSignup ? 'Already have an account?' : 'New around here?'}{' '}
            <Link to={isSignup ? '/sign-in' : '/sign-up'}>{isSignup ? 'Sign in' : 'Create an account'}</Link>
          </div>
          <Link to="/" className="auth-back"><ArrowLeft size={16}/> Back to home</Link>
        </div>
        <div className="auth-footnote">Fresh food. Honest flavour. Nairobi, Kenya.</div>
      </section>
      <aside className="auth-visual">
        <SafeImage src="https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1500&q=90" alt="Craveza signature burger served fresh" />
        <div className="auth-visual-overlay" />
        <div className="auth-visual-copy"><span>GOOD FOOD, GOOD COMPANY</span><h2>Make room<br/>for <em>something</em><br/>delicious.</h2><p>Made fresh. Packed with flavour. Delivered with care.</p></div>
      </aside>
    </main>
  );
}
