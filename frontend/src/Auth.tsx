import React, { useState } from 'react';
import { motion } from 'framer-motion';

const Auth = ({ onLogin }: { onLogin: () => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const endpoint = isLogin ? '/auth/login' : '/auth/register';
    const body = isLogin ? { email, password } : { name, email, password };

    try {
      const response = await fetch(`http://localhost:8080/api${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AUTH_FAILURE');

      if (isLogin) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onLogin();
      } else {
        setIsLogin(true);
        setError('REGISTRATION_COMPLETE. PROCEED.');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000' }}>
      <motion.div 
        className="glass-card" 
        style={{ width: '400px', padding: '3rem', border: '2px solid var(--border)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: 'var(--bh-red)' }} />
        
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 className="mono" style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-1px' }}>
            {isLogin ? 'AUTH_LOCK' : 'REGISTER'}
          </h2>
          <div style={{ width: '20px', height: '20px', background: 'var(--bh-yellow)', margin: '1rem auto' }} />
        </div>
        
        {error && <div className="mono" style={{ color: 'var(--bh-red)', border: '1px solid var(--bh-red)', padding: '0.75rem', marginBottom: '1.5rem', fontSize: '0.7rem', fontWeight: 800 }}>[!] {error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {!isLogin && (
            <input 
              type="text" 
              placeholder="NAME_ID" 
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input 
            type="email" 
            placeholder="EMAIL_ADDRESS" 
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input 
            type="password" 
            placeholder="PASS_KEY" 
            className="input-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary" style={{ marginTop: '1rem', width: '100%' }}>
            {isLogin ? 'ESTABLISH_LINK' : 'INITIALIZE'}
          </button>
        </form>

        <p 
          onClick={() => setIsLogin(!isLogin)}
          className="mono"
          style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-dim)', cursor: 'pointer', textDecoration: 'underline' }}
        >
          {isLogin ? 'CREATE_NEW_PROFILE' : 'RETURN_TO_LOGIN'}
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;
