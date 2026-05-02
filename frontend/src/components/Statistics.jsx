import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Target, TrendingUp, Calendar, AlertCircle } from 'lucide-react';

const AVAILABLE_SKILLS = [
  'HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express', 'MongoDB'
];

export default function Statistics() {
  const { token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState(AVAILABLE_SKILLS[0]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, [token]);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to load statistics');
      }
      setProfile(data);
      setError('');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Statistics...</div>;
  if (error || !profile) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>{error || 'Failed to load statistics.'}</div>;

  // Filter history for the selected skill
  // We need to look inside each history entry's "scores" object.
  // We only want entries where the user actually took an assessment for this skill.
  const skillKey = selectedSkill.toLowerCase();
  
  const history = Array.isArray(profile.history) ? profile.history : [];
  const skillHistory = history
    .filter(entry => entry.scores && entry.scores[skillKey] !== undefined)
    .map(entry => ({
      date: entry.date,
      score: entry.scores[skillKey],
      max: 15 // Always 15 questions per skill now
    }));

  const bestScore = skillHistory.length > 0 ? Math.max(...skillHistory.map(s => s.score)) : 0;
  const avgScore = skillHistory.length > 0 
    ? Math.round(skillHistory.reduce((acc, curr) => acc + curr.score, 0) / skillHistory.length) 
    : 0;

  const passedCount = skillHistory.filter(s => s.score >= 12).length;
  const failedCount = skillHistory.filter(s => s.score < 12).length;

  return (
    <div className="animate-fade-in results-container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2><Target size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem', color: 'var(--primary)' }} /> Performance Statistics</h2>
        <p style={{ color: 'var(--text-muted)' }}>Drill down into your historical performance on specific technologies.</p>
        
        <div style={{ marginTop: '2rem', marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Select Skill:</label>
          <select 
            className="input-field" 
            style={{
              width: '100%',
              maxWidth: '300px',
              textAlign: 'center',
              fontSize: '1.1rem',
              fontWeight: '600',
              backgroundColor: '#f1f8fa',
              color: '#0f172a',
              padding: '0.75rem',
              borderRadius: '8px',
              border: '1px solid rgba(79, 124, 130, 0.4)'
            }}
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
          >
            {AVAILABLE_SKILLS.map(skill => (
              <option key={skill} value={skill} style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>{skill}</option>
            ))}
          </select>
        </div>
      </div>

      {skillHistory.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', borderLeft: '4px solid var(--warning)' }}>
          <AlertCircle size={48} color="var(--warning)" style={{ marginBottom: '1rem' }} />
          <h3>No Data Available</h3>
          <p>You haven't completed any assessments for <strong>{selectedSkill}</strong> yet. Take a test to see your history!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {/* Box 1: Left (Tests, Best, Avg) */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', margin: 0 }}>
               {selectedSkill} Highlights
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Tests Taken</span>
              <strong style={{ fontSize: '1.2rem' }}>{skillHistory.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Best Score</span>
              <strong style={{ fontSize: '1.2rem', color: 'var(--success)' }}>{bestScore} / 15</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Average Score</span>
              <strong style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>{avgScore} / 15</strong>
            </div>
          </div>

          {/* Box 2: Right (Passed, Failed) */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', margin: 0 }}>
               Pass / Fail Ratio
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Passed (≥ 12)</span>
              <strong style={{ fontSize: '1.2rem', color: 'var(--success)' }}>{passedCount}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Failed (&lt; 12)</span>
              <strong style={{ fontSize: '1.2rem', color: 'var(--danger)' }}>{failedCount}</strong>
            </div>
          </div>

          {/* Timeline */}
          <div className="glass-panel" style={{ padding: '1.5rem', gridColumn: '1 / -1' }}>
             <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <Calendar size={20} color="var(--accent)" /> Assessment Timeline
             </h3>
             <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
               {skillHistory.slice().reverse().map((entry, idx) => {
                 const percent = (entry.score / entry.max) * 100;
                 return (
                   <div key={idx} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                     <div style={{ minWidth: '100px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                       {entry.date}
                     </div>
                     <div style={{ flex: 1 }}>
                       <div className="progress-bar-container" style={{ height: '8px', background: 'rgba(0,0,0,0.3)', marginBottom: '0.5rem' }}>
                         <div className="progress-bar-fill" style={{ width: `${percent}%`, background: percent >= 70 ? 'var(--success)' : percent >= 40 ? 'var(--warning)' : 'var(--danger)' }}></div>
                       </div>
                     </div>
                     <div style={{ fontWeight: 'bold', width: '60px', textAlign: 'right' }}>
                       {entry.score} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/ 15</span>
                     </div>
                   </div>
                 );
               })}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
