import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Send } from 'lucide-react';
import { api } from '../api';

const TaskDetail = ({ task, onClose, onUpdate }: { task: any, onClose: () => void, onUpdate: () => void }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchComments = async () => {
    try {
      const response = await api.get(`/tasks/${task.id}/comments`);
      const data = await response.json();
      setComments(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [task.id]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setLoading(true);
    try {
      const response = await api.post(`/tasks/${task.id}/comments`, { content: newComment });
      if (response.ok) {
        setNewComment('');
        fetchComments();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusCycle = async () => {
    const nextStatus = task.status === 'Pending' ? 'In Progress' : task.status === 'In Progress' ? 'Completed' : 'Pending';
    try {
      const response = await api.patch(`/tasks/${task.id}/status`, { status: nextStatus });
      if (response.ok) onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <motion.div 
        className="glass-card" 
        style={{ width: '700px', padding: '0', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '2px solid white' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div style={{ height: '12px', background: 'var(--bh-red)', width: '100%' }} />
        <div style={{ padding: '2.5rem', borderBottom: '2px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <span className={`badge ${task.status === 'Completed' ? 'completed' : task.status === 'In Progress' ? 'progress' : 'pending'}`} 
                    onClick={handleStatusCycle} 
                    style={{ cursor: 'pointer' }}>
                {task.status}
              </span>
              <span className="mono" style={{ fontSize: '0.7rem', fontWeight: 900 }}>REF_0x{task.id}</span>
            </div>
            <X onClick={onClose} style={{ cursor: 'pointer' }} size={24} />
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, textTransform: 'uppercase' }}>{task.title}</h1>
          <p className="mono" style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginTop: '1rem', lineHeight: 1.6 }}>{task.description || 'NO_DATA_LOGGED'}</p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '2.5rem', backgroundColor: '#000' }}>
          <h3 className="mono" style={{ fontSize: '0.7rem', color: 'var(--bh-blue)', marginBottom: '2rem', fontWeight: 900 }}>[ COMMUNICATION_STREAM ]</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {comments.map((c: any) => (
              <div key={c.id} style={{ borderLeft: '4px solid var(--bh-yellow)', paddingLeft: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="mono" style={{ fontWeight: 900, fontSize: '0.8rem', color: 'var(--bh-blue)' }}>@{c.user?.name.toUpperCase()}</span>
                  <span className="mono" style={{ fontSize: '0.6rem', color: 'var(--text-dim)' }}>{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <div className="mono" style={{ fontSize: '0.9rem', color: 'white' }}>{c.content}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '1.5rem 2.5rem', backgroundColor: '#050505', borderTop: '2px solid var(--border)' }}>
          <form onSubmit={handlePostComment} style={{ display: 'flex', gap: '1rem' }}>
            <input 
              className="input-field" 
              placeholder="APPEND_MESSAGE..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn-primary" style={{ padding: '0 2rem' }} disabled={loading}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default TaskDetail;
