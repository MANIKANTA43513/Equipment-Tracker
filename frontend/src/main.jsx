import { StrictMode, useCallback, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { session } from './api/client';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import './index.css';

function App() {
  const [token, setToken] = useState(session.get);
  const signIn = (value) => {
    session.set(value);
    setToken(value);
  };
  const signOut = useCallback(() => {
    session.clear();
    setToken(null);
  }, []);
  return token ? <Dashboard token={token} onSignOut={signOut} /> : <Login onSignIn={signIn} />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
