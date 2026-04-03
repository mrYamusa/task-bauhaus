import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, ShieldAlert, Check, Terminal } from 'lucide-react';
import { api } from '../api';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    try {
      const response = await api.get('/notifications');
      setAlerts(await response.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const clearAlerts = async () => {
    try {
      await api.post('/notifications/read', {});
      fetchAlerts();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  if (loading) return <div className="mono" style={{ textAlign: 'center', padding: '10rem', color: 'var(--bh-red)' }}>[ DECODING_SIGNALS... ]</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid white', paddingBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '3rem', fontWeight: 900 }}>ALERTS</h1>
          <p className="mono" style={{ color: 'var(--bh-red)', fontWeight: 800 }}>LIVE_SYSTEM_FEED</p>
        </div>
        <button className="btn-primary" onClick={clearAlerts} style={{ background: 'white', color: 'black' }}>
          ACKNOWLEDGE_ALL
        </button>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <AnimatePresence>
          {alerts.length === 0 && <p className="mono" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-dim)' }}>0_SIGNALS_DETECTED</p>}
          {alerts.map((alert: any, index: number) => (
            <motion.div 
              key={alert.id}
              className="glass-card"
              style={{ borderLeft: alert.isRead ? '2px solid #222' : '4px solid var(--bh-red)', background: alert.isRead ? '#050505' : '#0a0a0a' }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <div style={{ color: alert.isRead ? 'var(--text-dim)' : 'var(--bh-red)' }}>
                  {alert.isRead ? <Terminal size={20} /> : <ShieldAlert size={20} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="mono" style={{ fontSize: '0.9rem', color: alert.isRead ? 'var(--text-dim)' : 'white' }}>
                    {alert.content}
                  </div>
                  <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                    TIMESTAMP: {new Date(alert.createdAt).toLocaleString()}
                  </div>
                </div>
                {!alert.isRead && (
                  <div className="mono" style={{ fontSize: '0.6rem', color: 'var(--bh-red)', fontWeight: 900 }}>
                    [ NEW_SIGNAL ]
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Alerts;
