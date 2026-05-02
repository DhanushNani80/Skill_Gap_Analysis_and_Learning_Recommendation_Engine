import React, { useState } from 'react';
import { Rocket, Check } from 'lucide-react';

const AVAILABLE_SKILLS = [
  'HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express', 'MongoDB'
];

export default function TechStackInput({ onStart }) {
  const [selectedSkills, setSelectedSkills] = useState([]);

  const toggleSkill = (skill) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedSkills.length > 0) {
      // Pass comma separated string as before
      onStart(selectedSkills.join(', '));
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto', padding: '2.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '50%', display: 'inline-block', marginBottom: '1rem' }}>
          <Rocket size={48} color="var(--primary)" />
        </div>
        <h2>Select Your Tech Stack</h2>
        <p>Choose the technologies you want to assess to begin your AI-powered evaluation.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '2rem', justifyContent: 'center' }}>
          {AVAILABLE_SKILLS.map(skill => {
            const isSelected = selectedSkills.includes(skill);
            return (
              <button
                type="button"
                key={skill}
                onClick={() => toggleSkill(skill)}
                style={{
                  padding: '0.75rem 1.25rem',
                  borderRadius: '999px',
                  background: isSelected ? 'var(--primary)' : 'rgba(79, 124, 130, 0.14)',
                  border: `1px solid ${isSelected ? 'var(--primary)' : 'rgba(79, 124, 130, 0.35)'}`,
                  color: isSelected ? '#ffffff' : 'var(--text-main)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.2s',
                  fontSize: '1rem',
                  fontFamily: 'inherit'
                }}
              >
                {skill}
                {isSelected && <Check size={16} />}
              </button>
            );
          })}
        </div>
        
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={selectedSkills.length === 0}>
          Start Assessment ({selectedSkills.length} selected)
        </button>
      </form>
    </div>
  );
}
