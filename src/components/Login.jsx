import { useState } from 'react';
import { USERS, PASSWORD } from '../users.js';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const user = USERS.find((u) => u.email === email.trim().toLowerCase());
    if (!user || password !== PASSWORD) {
      setError('Email or password is incorrect.');
      return;
    }
    onLogin(user);
  };

  const fill = (value) => {
    setEmail(value);
    setPassword(PASSWORD);
    setError('');
  };

  return (
    <div className="login">
      <form className="card login-card" onSubmit={submit}>
        <h1>Crystal People</h1>
        <p className="muted">Monthly performance check-ins.</p>
        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="msg error">{error}</p>}
        <button className="btn" type="submit">Sign in</button>
        <div className="demo">
          <p className="muted">Demo accounts (password: {PASSWORD})</p>
          <button type="button" className="link" onClick={() => fill('manager@crystal.com')}>Fill manager</button>
          <button type="button" className="link" onClick={() => fill('aarav@crystal.com')}>Fill employee</button>
        </div>
      </form>
    </div>
  );
}
