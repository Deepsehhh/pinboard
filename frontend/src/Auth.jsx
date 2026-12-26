import { useState } from 'react';
import { api } from './api';

export default function Auth({ onDone }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onDone(await api(isNew ? '/signup' : '/login', Object.fromEntries(new FormData(e.target))));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="box" onSubmit={submit}>
      <h2>{isNew ? 'Create your account' : 'Log in to post'}</h2>
      {isNew && <input name="username" placeholder="Username" maxLength="20" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength="6" required />
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button type="button" className="link" onClick={() => setIsNew(!isNew)}>
          {isNew ? 'I have an account' : 'New here? Sign up'}
        </button>
        <button disabled={busy}>{isNew ? 'Sign up' : 'Log in'}</button>
      </div>
    </form>
  );
}
