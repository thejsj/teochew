import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from './AuthContext';

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

type Tab = 'signin' | 'signup';

export function Login() {
  const [tab, setTab] = useState<Tab>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();
  const [, navigate] = useLocation();

  const handleGoogleSignIn = async () => {
    setError(null);
    await signInWithGoogle();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    if (tab === 'signin') {
      const { error } = await signInWithEmail(email, password);
      if (error) {
        setError(error);
      } else {
        navigate('/');
      }
    } else {
      const { error } = await signUpWithEmail(email, password);
      if (error) {
        setError(error);
      } else {
        setMessage('Check your email to confirm your account.');
      }
    }

    setSubmitting(false);
  };

  const tabClass = (t: Tab) =>
    t === tab
      ? 'pb-2 border-b-2 border-rose-600 text-rose-600 font-medium'
      : 'pb-2 text-zinc-400 hover:text-zinc-600';

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <div className="w-full max-w-md border-2 border-zinc-200 rounded-md bg-white p-8">
        <a href="/" className="block mb-6">
          <h1 className="text-2xl text-rose-600">圆肚</h1>
        </a>

        <div className="flex gap-6 mb-6 border-b border-zinc-200">
          <button className={tabClass('signin')} onClick={() => { setTab('signin'); setError(null); setMessage(null); }}>
            Sign in
          </button>
          <button className={tabClass('signup')} onClick={() => { setTab('signup'); setError(null); setMessage(null); }}>
            Sign up
          </button>
        </div>

        <button
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center border-2 border-zinc-200 rounded p-2 text-zinc-700 hover:bg-zinc-50 mb-4"
        >
          <GoogleIcon />
          Continue with Google
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 border-t border-zinc-200" />
          <span className="text-zinc-400 text-sm">or</span>
          <div className="flex-1 border-t border-zinc-200" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            className="border-2 border-zinc-200 rounded p-2 w-full outline-none focus:border-zinc-400"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            className="border-2 border-zinc-200 rounded p-2 w-full outline-none focus:border-zinc-400"
          />

          {error && <p className="text-red-600 text-sm">{error}</p>}
          {message && <p className="text-green-600 text-sm">{message}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="bg-rose-600 text-white rounded p-2 w-full hover:bg-rose-700 disabled:opacity-50 mt-1"
          >
            {submitting ? '...' : tab === 'signin' ? 'Sign in' : 'Sign up'}
          </button>
        </form>
      </div>
    </div>
  );
}
