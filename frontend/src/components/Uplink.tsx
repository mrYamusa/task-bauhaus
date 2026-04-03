import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Activity, Cpu, Database } from 'lucide-react';
import { api } from '../api';

const Uplink = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We can use the admin analytics endpoint if the user has permission, 
    // or a simplified one. For now, let's use the admin one.
    api.get('/admin/analytics')
      .then(res => res.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="mono" style={{ textAlign: 'center', padding: '10rem', color: 'var(--bh-blue)' }}>[ ESTABLISHING_DATA_LINK... ]</div>;

  const total = stats?.total || 1;
  const completedRate = ((stats?.completed || 0) / total) * 100;
  const progressRate = ((stats?.inProgress || 0) / total) * 100;
  const pendingRate = ((stats?.pending || 0) / total) * 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <header>
        <h1 style={{ fontSize: '3rem', fontWeight: 900 }}>UPLINK</h1>
        <p className="mono" style={{ color: 'var(--bh-blue)', fontWeight: 800 }}>GLOBAL_OPERATIONAL_METRICS</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Visual Progress Bars */}
        <div className="glass-card" style={{ padding: '3rem' }}>
          <h2 className="mono" style={{ fontSize: '1rem', marginBottom: '3rem', color: 'white' }}>ROTATION_EFFICIENCY</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            <ProgressBar label="COMPLETED_SEQUENCE" percent={completedRate} color="white" />
            <ProgressBar label="ACTIVE_OPERATIONS" percent={progressRate} color="var(--bh-blue)" />
            <ProgressBar label="QUEUED_SIGNALS" percent={pendingRate} color="var(--bh-red)" />
          </div>
        </div>

        {/* System Health */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-card" style={{ flex: 1, borderLeft: '4px solid var(--bh-yellow)' }}>
            <Activity color="var(--bh-yellow)" style={{ marginBottom: '1rem' }} />
            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>SYSTEM_LOAD</div>
            <div style={{ fontSize: '2rem', fontWeight: 900 }}>STABLE</div>
          </div>
          <div className="glass-card" style={{ flex: 1, borderLeft: '4px solid var(--bh-blue)' }}>
            <Database color="var(--bh-blue)" style={{ marginBottom: '1rem' }} />
            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>DATA_INTEGRITY</div>
            <div style={{ fontSize: '2rem', fontWeight: 900 }}>100%</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProgressBar = ({ label, percent, color }: { label: string, percent: number, color: string }) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
      <span className="mono" style={{ fontSize: '0.75rem', fontWeight: 800 }}>{label}</span>
      <span className="mono" style={{ fontSize: '0.75rem' }}>{Math.round(percent)}%</span>
    </div>
    <div style={{ height: '8px', background: '#111', width: '100%', position: 'relative' }}>
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        style={{ height: '100%', background: color, boxShadow: `0 0 10px ${color}44` }} 
      />
    </div>
  </div>
);

export default Uplink;
