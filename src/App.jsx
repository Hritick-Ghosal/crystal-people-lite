import { useState } from 'react';
import { USERS } from './users.js';
import { configured } from './supabase.js';
import Login from './components/Login.jsx';
import Manager from './components/Manager.jsx';
import Employee from './components/Employee.jsx';

const KEY = 'crystal-user';

function loadUser() {
  try {
    return USERS.find((u) => u.id === sessionStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(loadUser);

  const login = (u) => {
    try { sessionStorage.setItem(KEY, u.id); } catch { /* storage unavailable */ }
    setUser(u);
  };
  const logout = () => {
    try { sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ }
    setUser(null);
  };

  if (!user) return <Login onLogin={login} />;

  return (
    <>
      <header className="bar">
        <strong className="brand">Crystal People</strong>
        <div className="who">
          <span>{user.name} ({user.role})</span>
          <button className="link" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main className="page">
        {!configured && (
          <p className="notice warn">
            Supabase keys are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart.
          </p>
        )}
        {user.role === 'manager' ? <Manager /> : <Employee user={user} />}
      </main>
    </>
  );
}
