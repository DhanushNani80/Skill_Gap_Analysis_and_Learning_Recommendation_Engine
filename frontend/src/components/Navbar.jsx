import React from 'react';
import { LogOut, User, BarChart2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ currentView, setView }) {
  const { user, logout } = useAuth();

  const navButtonStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#ffffff',
    padding: '0.5rem 1rem',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    background: 'rgba(0, 0, 0, 0.85)'
  };

  return (
    <nav className="container" style={{ paddingTop: '1rem' }}>
      <div className="glass-panel" style={{ 
        padding: '1rem 2rem', 
        display: 'flex', 
        justifyContent: 'space-evenly', 
        alignItems: 'center',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <h3
          style={{ margin: 0, fontSize: '1.2rem', cursor: 'pointer' }}
          onClick={() => setView('assessment')}
        >
          DevPulse AI
        </h3>

        <button 
          onClick={() => setView('assessment')}
          className="btn"
          style={{ 
            ...navButtonStyle,
            background: currentView === 'assessment' ? 'rgba(0,0,0,0.96)' : 'rgba(0,0,0,0.85)',
          }}
        >
          Dashboard
        </button>
        
        <button 
          onClick={() => setView('statistics')}
          className="btn"
          style={{ 
            ...navButtonStyle,
            background: currentView === 'statistics' ? 'rgba(0,0,0,0.96)' : 'rgba(0,0,0,0.85)',
          }}
        >
          <BarChart2 size={18} color="white" /> Statistics
        </button>

        <button 
          onClick={() => setView('profile')}
          className="btn"
          style={{ 
            ...navButtonStyle,
            background: currentView === 'profile' ? 'rgba(0,0,0,0.96)' : 'rgba(0,0,0,0.85)',
          }}
        >
          <User size={18} color="white" /> Check Profile
        </button>
        
        <button onClick={logout} className="btn" style={{ ...navButtonStyle, background: 'rgba(0,0,0,0.85)', padding: '0.5rem' }} title="Logout">
          <LogOut size={18} color="white" /> Logout
        </button>
      </div>
    </nav>
  );
}
