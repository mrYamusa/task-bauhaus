import React, { useState, useEffect } from 'react';
import { Terminal, Users, BarChart3, Plus, Bell, LogOut, Grid, Cpu, ShieldAlert, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Auth from './Auth';
import TaskModal from './components/TaskModal';
import TaskDetail from './components/TaskDetail';
import Groups from './components/Groups';
import Admin from './components/Admin';
import Alerts from './components/Alerts';
import Uplink from './components/Uplink';
import { api } from './api';

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [view, setView] = useState('tasks');

  const fetchTasks = async () => {
    if (!token || view !== 'tasks') {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await api.get('/tasks');
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    if (token) setUser(JSON.parse(localStorage.getItem('user') || '{}'));
  }, [token, view]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser({});
  };

  if (!token) return <Auth onLogin={() => {
    setToken(localStorage.getItem('token'));
    setUser(JSON.parse(localStorage.getItem('user') || '{}'));
  }} />;

  return (
    <div className="app-container">
      <AnimatePresence mode="wait">
        {isModalOpen && <TaskModal onClose={() => setIsModalOpen(false)} onTaskCreated={fetchTasks} />}
        {selectedTask && <TaskDetail task={selectedTask} onClose={() => setSelectedTask(null)} onUpdate={fetchTasks} />}
      </AnimatePresence>
      
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '4rem', padding: '0 1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px' }}>
            <div style={{ width: '12px', height: '12px', background: 'var(--bh-red)' }} />
            <div style={{ width: '12px', height: '12px', background: 'var(--bh-blue)' }} />
            <div style={{ width: '12px', height: '12px', background: 'var(--bh-yellow)' }} />
            <div style={{ width: '12px', height: '12px', border: '1px solid white' }} />
          </div>
          <h2 className="mono" style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-1px' }}>SYSTEM</h2>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column' }}>
          <NavItem icon={<Terminal size={18} />} label="TERMINAL" active={view === 'tasks'} onClick={() => setView('tasks')} />
          <NavItem icon={<Users size={18} />} label="NODES" active={view === 'groups'} onClick={() => setView('groups')} />
          {user.role === 'Admin' && (
            <NavItem icon={<ShieldAlert size={18} color="var(--bh-red)" />} label="ROOT_CONTROL" active={view === 'admin'} onClick={() => setView('admin')} />
          )}
          <NavItem icon={<Radio size={18} />} label="UPLINK" active={view === 'uplink'} onClick={() => setView('uplink')} />
          <NavItem icon={<Bell size={18} />} label="ALERTS" active={view === 'alerts'} onClick={() => setView('alerts')} />
        </nav>

        <div style={{ marginTop: 'auto', padding: '0 1.5rem' }}>
          <div style={{ marginBottom: '1.5rem', border: '1px solid var(--border)', padding: '0.75rem', borderRadius: '4px' }}>
            <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>ID_OPERATOR</div>
            <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 900, color: 'var(--bh-blue)' }}>{user.name?.toUpperCase()}</div>
            <div className="mono" style={{ fontSize: '0.6rem', color: 'var(--text-dim)' }}>{user.role}</div>
          </div>
          <div onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', color: 'var(--text-dim)', fontWeight: 700 }}>
            <LogOut size={18} />
            <span className="mono" style={{ fontSize: '0.8rem' }}>DISCONNECT</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {view === 'tasks' ? (
              <>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem' }}>
                  <div>
                    <h1 style={{ fontSize: '3rem', fontWeight: 900, letterSpacing: '-2px', textTransform: 'uppercase' }}>Workflow</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                      <div style={{ width: '40px', height: '2px', background: 'var(--bh-red)' }} />
                      <p className="mono" style={{ color: 'var(--bh-yellow)', fontSize: '0.8rem', fontWeight: 800 }}>TASKS_FOUND: {tasks.length}</p>
                    </div>
                  </div>
                  <button className="btn-primary" onClick={() => setIsModalOpen(true)} style={{ background: 'var(--bh-red)' }}>
                    + CREATE_TASK
                  </button>
                </header>

                {loading ? (
                  <div className="mono" style={{ textAlign: 'center', padding: '8rem', color: 'var(--bh-blue)' }}>SYNCHRONIZING_CORE...</div>
                ) : (
                  <section className="task-grid">
                    {tasks.length === 0 && <p className="mono" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '6rem', color: 'var(--text-dim)' }}>SYSTEM_EMPTY</p>}
                    {tasks.map((task: any, index: number) => (
                      <motion.div
                        key={task.id}
                        className="glass-card"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => setSelectedTask(task)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className={index % 3 === 0 ? 'bh-stripe-red' : index % 3 === 1 ? 'bh-stripe-blue' : 'bh-stripe-yellow'} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', marginTop: '0.5rem' }}>
                          <span className={`badge ${task.status === 'Completed' ? 'completed' : task.status === 'In Progress' ? 'progress' : 'pending'}`}>
                            {task.status}
                          </span>
                          <div className="mono" style={{ fontSize: '0.7rem', color: task.priority === 'High' ? 'var(--bh-red)' : 'var(--text-dim)', fontWeight: 800 }}>
                            P_{task.priority.toUpperCase()}
                          </div>
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 900, marginBottom: '1rem' }}>{task.title.toUpperCase()}</h3>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                          {task.description || 'NO_CONTEXT'}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div className="mono" style={{ fontSize: '0.7rem', background: 'white', color: 'black', padding: '2px 6px', fontWeight: 900 }}>
                            REF_0x{task.id}
                          </div>
                          <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>@{task.assignee?.name || 'ROOT'}</span>
                        </div>
                      </motion.div>
                    ))}
                  </section>
                )}
              </>
            ) : view === 'groups' ? (
              <Groups />
            ) : view === 'admin' ? (
              <Admin />
            ) : view === 'alerts' ? (
              <Alerts />
            ) : (
              <Uplink />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) => (
  <div 
    onClick={onClick}
    style={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: '1.25rem', 
      padding: '1rem 1.5rem', 
      backgroundColor: active ? 'var(--bh-blue)' : 'transparent',
      color: active ? 'white' : 'var(--text-dim)',
      cursor: 'pointer',
      transition: 'all 0.1s'
    }}>
    {icon}
    <span className="mono" style={{ fontSize: '0.85rem', fontWeight: 900 }}>{label}</span>
  </div>
);

export default App;
