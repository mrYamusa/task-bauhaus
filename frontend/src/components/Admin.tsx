import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, UserX, UserCheck, Trash2, BarChart, Users as UsersIcon, X, MessageSquare, ChevronRight } from 'lucide-react';
import { api } from '../api';

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const fetchData = async () => {
    try {
      const [usersRes, analyticsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/analytics')
      ]);
      setUsers(await usersRes.json());
      setAnalytics(await analyticsRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleUserStatus = async (user: any) => {
    try {
      const response = await api.patch(`/admin/users/${user.id}`, { isActive: !user.isActive, role: user.role });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteUser = async (id: number) => {
    if (!confirm("PERMANENT_DELETE: PROCEED?")) return;
    try {
      const response = await fetch(`http://localhost:8080/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const updateUserRole = async (user: any, newRole: string) => {
    try {
      const response = await api.patch(`/admin/users/${user.id}`, { isActive: user.isActive, role: newRole });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="mono" style={{ textAlign: 'center', padding: '10rem', color: 'var(--bh-red)' }}>[ ACCESSING_ROOT_PRIVILEGES ]</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <header style={{ borderBottom: '2px solid var(--bh-red)', paddingBottom: '2rem' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 900, color: 'white' }}>ROOT_CONTROL</h1>
        <p className="mono" style={{ color: 'var(--bh-red)', fontWeight: 800 }}>ADMINISTRATIVE_OVERRIDE_ENABLED</p>
      </header>

      {/* Analytics Dashboard */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <StatCard label="TOTAL_TASKS" value={analytics?.total || 0} color="white" />
        <StatCard label="COMPLETED" value={analytics?.completed || 0} color="var(--bh-blue)" />
        <StatCard label="IN_PROGRESS" value={analytics?.inProgress || 0} color="var(--bh-yellow)" />
        <StatCard label="PENDING" value={analytics?.pending || 0} color="var(--bh-red)" />
      </section>

      {/* User Management */}
      <section>
        <h2 className="mono" style={{ fontSize: '1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <UsersIcon color="var(--bh-red)" /> OPERATOR_INDEX
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {users.map((user: any) => (
            <div 
              key={user.id} 
              className="glass-card" 
              style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', alignItems: 'center', border: '1px solid #222', cursor: 'pointer' }}
              onClick={() => setSelectedUser(user)}
            >
              <div>
                <div style={{ fontWeight: 900, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {user.name.toUpperCase()} <ChevronRight size={14} color="var(--text-dim)" />
                </div>
                <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{user.email}</div>
              </div>
              
              <div className="mono" style={{ fontSize: '0.8rem' }} onClick={(e) => e.stopPropagation()}>
                ROLE: 
                <select 
                  value={user.role} 
                  onChange={(e) => updateUserRole(user, e.target.value)}
                  style={{ background: 'black', color: 'white', border: 'none', marginLeft: '0.5rem', fontWeight: 900 }}
                >
                  <option value="Member">MEMBER</option>
                  <option value="Manager">MANAGER</option>
                  <option value="Admin">ADMIN</option>
                </select>
              </div>

              <div className="mono" style={{ fontSize: '0.8rem', color: user.isActive ? 'var(--bh-blue)' : 'var(--bh-red)' }}>
                STATUS: {user.isActive ? 'ACTIVE' : 'SUSPENDED'}
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
                <button onClick={() => toggleUserStatus(user)} style={{ background: 'none', border: '1px solid white', color: 'white', padding: '0.4rem', cursor: 'pointer' }}>
                  {user.isActive ? <UserX size={16} /> : <UserCheck size={16} />}
                </button>
                <button onClick={() => deleteUser(user.id)} style={{ background: 'none', border: '1px solid var(--bh-red)', color: 'var(--bh-red)', padding: '0.4rem', cursor: 'pointer' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* User Task Detail Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '2rem' }}>
            <motion.div 
              className="glass-card" 
              style={{ width: '1000px', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '2px solid white' }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <div style={{ height: '8px', background: 'var(--bh-yellow)', width: '100%' }} />
              <div style={{ padding: '2.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--bh-blue)', fontWeight: 900, marginBottom: '0.5rem' }}>OPERATOR_DATA_DUMP</div>
                  <h2 style={{ fontSize: '2.5rem', fontWeight: 900 }}>{selectedUser.name.toUpperCase()}</h2>
                  <p className="mono" style={{ color: 'var(--text-dim)' }}>{selectedUser.email} // ROLE: {selectedUser.role.toUpperCase()}</p>
                </div>
                <X onClick={() => setSelectedUser(null)} style={{ cursor: 'pointer' }} size={32} />
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '2.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Task List */}
                <div>
                  <h3 className="mono" style={{ fontSize: '0.8rem', color: 'var(--bh-red)', marginBottom: '1.5rem', fontWeight: 900 }}>[ ASSIGNED_ROTATIONS ]</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {selectedUser.assignedTasks?.length === 0 && <p className="mono" style={{ color: 'var(--text-dim)' }}>NO_ACTIVE_TASKS</p>}
                    {selectedUser.assignedTasks?.map((task: any) => (
                      <div key={task.id} style={{ border: '1px solid var(--border)', padding: '1rem', background: '#050505' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span className={`badge ${task.status === 'Completed' ? 'completed' : task.status === 'In Progress' ? 'progress' : 'pending'}`}>{task.status}</span>
                          <span className="mono" style={{ fontSize: '0.6rem', color: 'var(--text-dim)' }}>ID: 0x{task.id.toString(16)}</span>
                        </div>
                        <div style={{ fontWeight: 900, marginBottom: '0.5rem' }}>{task.title.toUpperCase()}</div>
                        
                        {/* Task Comments within Admin View */}
                        {task.comments?.length > 0 && (
                          <div style={{ marginTop: '1rem', borderTop: '1px solid #222', paddingTop: '1rem' }}>
                            <div className="mono" style={{ fontSize: '0.6rem', color: 'var(--bh-blue)', marginBottom: '0.5rem' }}>COMM_LOG:</div>
                            {task.comments.map((comment: any) => (
                              <div key={comment.id} style={{ fontSize: '0.75rem', marginBottom: '0.5rem', color: 'var(--text-dim)' }}>
                                <span style={{ color: 'var(--bh-yellow)', fontWeight: 900 }}>@{comment.user?.name.toUpperCase()}:</span> {comment.content}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audit/Additional Info could go here */}
                <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '2rem' }}>
                  <h3 className="mono" style={{ fontSize: '0.8rem', color: 'var(--bh-blue)', marginBottom: '1.5rem', fontWeight: 900 }}>[ SYSTEM_METRICS ]</h3>
                  <div className="glass-card" style={{ background: '#000' }}>
                    <div className="mono" style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>
                      <span style={{ color: 'var(--text-dim)' }}>INITIALIZED:</span> {new Date(selectedUser.createdAt).toLocaleDateString()}
                    </div>
                    <div className="mono" style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>
                      <span style={{ color: 'var(--text-dim)' }}>LAST_UPDATE:</span> {new Date(selectedUser.updatedAt).toLocaleTimeString()}
                    </div>
                    <div className="mono" style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>
                      <span style={{ color: 'var(--text-dim)' }}>TASK_COUNT:</span> {selectedUser.assignedTasks?.length || 0}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StatCard = ({ label, value, color }: { label: string, value: number, color: string }) => (
  <div className="glass-card" style={{ textAlign: 'center', borderTop: `4px solid ${color}` }}>
    <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>{label}</div>
    <div style={{ fontSize: '2.5rem', fontWeight: 900, color }}>{value}</div>
  </div>
);

export default Admin;
