import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { api } from '../api';

const TaskModal = ({ onClose, onTaskCreated }: { onClose: () => void, onTaskCreated: () => void }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [groupId, setGroupId] = useState<string>('');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    // Fetch groups
    api.get('/groups').then(res => res.json()).then(setGroups).catch(console.error);
    
    // Fetch all users for assignment if Admin/Manager
    if (user.role === 'Admin' || user.role === 'Manager') {
      api.get('/admin/users').then(res => res.json()).then(setUsers).catch(err => {
        // Fallback for non-admins if endpoint fails
        console.warn("Operator list restricted to ROOT.");
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/tasks', { 
        title, 
        description, 
        priority,
        groupId: groupId ? parseInt(groupId) : null,
        assigneeId: assigneeId ? parseInt(assigneeId) : null
      });
      if (response.ok) {
        onTaskCreated();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <motion.div 
        className="glass-card" 
        style={{ width: '500px', padding: '3rem', border: '2px solid white' }}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '8px', background: 'var(--bh-blue)' }} />
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2.5rem', marginTop: '1rem' }}>
          <h2 className="mono" style={{ fontSize: '1.5rem', fontWeight: 900 }}>TASK_INPUT</h2>
          <X onClick={onClose} style={{ cursor: 'pointer' }} size={24} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--bh-blue)', fontWeight: 900 }}>[ LABEL ]</div>
          <input 
            className="input-field" 
            placeholder="OPERATION_TITLE"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          
          <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--bh-blue)', fontWeight: 900 }}>[ CONTEXT_LOG ]</div>
          <textarea 
            className="input-field" 
            placeholder="DETAILS..."
            style={{ minHeight: '80px', resize: 'none' }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--bh-blue)', fontWeight: 900, marginBottom: '0.5rem' }}>[ NODE ]</div>
              <select 
                className="input-field"
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
              >
                <option value="">PRIVATE</option>
                {groups.map((g: any) => (
                  <option key={g.id} value={g.id}>{g.name.toUpperCase()}</option>
                ))}
              </select>
            </div>
            <div>
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--bh-blue)', fontWeight: 900, marginBottom: '0.5rem' }}>[ OPERATOR ]</div>
              <select 
                className="input-field"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                disabled={user.role === 'Member'}
              >
                <option value="">SELF (0x0)</option>
                {users.map((u: any) => (
                  <option key={u.id} value={u.id}>{u.name.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--bh-blue)', fontWeight: 900 }}>[ INTENSITY ]</div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['Low', 'Medium', 'High'].map(p => (
              <button 
                key={p}
                type="button"
                style={{ 
                  flex: 1, 
                  padding: '0.75rem', 
                  border: '2px solid var(--border)',
                  fontSize: '0.7rem',
                  fontWeight: 900,
                  background: priority === p ? 'var(--bh-yellow)' : 'transparent',
                  color: priority === p ? 'black' : 'var(--text-dim)',
                  cursor: 'pointer'
                }}
                onClick={() => setPriority(p)}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ height: '55px', marginTop: '1rem' }}>
            {loading ? 'STORING...' : 'COMMIT_CHANGES'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default TaskModal;
