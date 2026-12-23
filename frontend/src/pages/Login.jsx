import { useState } from 'react';
import { api, errorMessage } from '../api/client';

export default function Login({ onSignIn }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const values = Object.fromEntries(new FormData(event.target));
      onSignIn((await api.post('/auth/login', values)).data.token);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-semibold">Sign in to Equipment Tracker</h1>
        <label className="block text-sm">Username<input name="username" className="input mt-1" required /></label>
        <label className="block text-sm">Password<input name="password" type="password" className="input mt-1" required /></label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}
