import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, UserPlus, X, Mail, Database } from 'lucide-react';
import { api } from '../api';

const Groups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isNewGroupModalOpen, setIsNewGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [addMemberEmail, setAddMemberEmail] = useState('');
  const [activeGroupId, setActiveGroupId] = useState<number | null>(null);

  const fetchGroups = async () => {
    try {
      const response = await api.get('/groups');
      const data = await response.json();
      setGroups(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post('/groups', { name: newGroupName });
      if (response.ok) {
        setNewGroupName('');
        setIsNewGroupModalOpen(false);
        fetchGroups();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroupId) return;
    try {
      const response = await api.post(`/groups/${activeGroupId}/members`, { email: addMemberEmail });
      if (response.ok) {
        setAddMemberEmail('');
        setActiveGroupId(null);
        fetchGroups();
      } else {
        const data = await response.json();
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="mono" style={{ textAlign: 'center', padding: '10rem', color: 'var(--bh-blue)' }}>[ FETCHING_NODE_DATA ]</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '3rem', fontWeight: 900 }}>NODES</h1>
          <p className="mono" style={{ color: 'var(--bh-yellow)', fontSize: '0.8rem', fontWeight: 800 }}>ACTIVE_CLUSTERS: {groups.length}</p>
        </div>
        <button className="btn-primary" onClick={() => setIsNewGroupModalOpen(true)}>
          + NEW_NODE
        </button>
      </header>

      <div className="task-grid">
        {groups.map((group: any) => (
          <motion.div key={group.id} className="glass-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--bh-blue)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
              <Database size={24} color="var(--bh-blue)" />
              <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: 900 }}>LIVE_UPLINK</div>
            </div>
            
            <h3 style={{ fontSize: '1.25rem', fontWeight: 900 }}>{group.name.toUpperCase()}</h3>
            
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', margin: '1.5rem 0 2.5rem 0', minHeight: '36px' }}>
              {group.members?.map((m: any) => (
                <div key={m.id} className="mono" style={{ padding: '0.2rem 0.5rem', border: '1px solid var(--border)', fontSize: '0.7rem', background: '#111' }}>
                  @{m.name.toUpperCase()}
                </div>
              ))}
            </div>

            <button 
              className="btn-primary" 
              style={{ width: '100%', background: 'transparent', border: '2px solid white', color: 'white' }}
              onClick={() => setActiveGroupId(group.id)}
            >
              ADD_OPERATOR
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isNewGroupModalOpen && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
            <motion.div className="glass-card" style={{ width: '440px', padding: '3.5rem', border: '2px solid white' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '8px', background: 'var(--bh-red)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
                <h2 className="mono" style={{ fontSize: '1.5rem', fontWeight: 900 }}>INIT_NODE</h2>
                <X onClick={() => setIsNewGroupModalOpen(false)} style={{ cursor: 'pointer' }} size={24} />
              </div>
              <form onSubmit={handleCreateGroup} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <input 
                  className="input-field" 
                  placeholder="CLUSTER_ID"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary" style={{ height: '55px' }}>COMMIT</button>
              </form>
            </motion.div>
          </div>
        )}

        {activeGroupId && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
            <motion.div className="glass-card" style={{ width: '440px', padding: '3.5rem', border: '2px solid white' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '8px', background: 'var(--bh-yellow)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
                <h2 className="mono" style={{ fontSize: '1.5rem', fontWeight: 900 }}>INVITE_OPERATOR</h2>
                <X onClick={() => setActiveGroupId(null)} style={{ cursor: 'pointer' }} size={24} />
              </div>
              <form onSubmit={handleAddMember} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <input 
                  type="email"
                  className="input-field" 
                  placeholder="IDENTITY_EMAIL"
                  value={addMemberEmail}
                  onChange={(e) => setAddMemberEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary" style={{ height: '55px' }}>TRANSMIT</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Groups;
