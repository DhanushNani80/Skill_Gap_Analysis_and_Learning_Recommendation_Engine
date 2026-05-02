import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Target, CheckCircle, XCircle, Activity } from 'lucide-react';

export default function Profile() {
  const { token, user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quoteIndex] = useState(Math.floor(Math.random() * 3));

  useEffect(() => {
    fetch('/api/profile', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(async (res) => {
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to load profile');
      }
      return data;
    })
    .then(data => {
      setProfile(data);
      setError('');
      setLoading(false);
    })
    .catch(err => {
      console.error(err);
      setError(err.message || 'Failed to load profile');
      setLoading(false);
    });
  }, [token]);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading profile...</div>;
  if (error || !profile) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>{error || 'Failed to load profile.'}</div>;

  const stats = profile.stats || { totalTests: 0, accuracy: 0, correctAnswers: 0, wrongAnswers: 0 };
  const history = Array.isArray(profile.history) ? profile.history : [];

  // Funny Motivational AI Quotes
  const getMotivationalQuote = (acc) => {
    if (stats.totalTests === 0) return "You haven't taken any tests yet! Are you scared of the AI?";
    
    if (acc >= 90) {
      const quotes = [
        "Okay, flex on us. You're practically a walking compiler. But don't get lazy!",
        "Whoa there, 10x developer! Save some syntax for the rest of us.",
        "Your code compiles on the first try, doesn't it? Impressive accuracy."
      ];
      return quotes[quoteIndex % quotes.length];
    }
    if (acc >= 75) {
      const quotes = [
        "Not bad! You survive code reviews. Just a little more push to reach senior level.",
        "You can definitely center a div without crying. Keep it up!",
        "Solid effort! The codebase is safe in your hands... mostly."
      ];
      return quotes[quoteIndex % quotes.length];
    }
    if (acc >= 50) {
      const quotes = [
        "You're flipping coins out here. 50/50 odds won't fix production bugs. Time to study harder!",
        "You're surviving, but production is shaking right now. Time to hit the docs!",
        "A bit rough around the edges. Turn off Netflix and do some practice!"
      ];
      return quotes[quoteIndex % quotes.length];
    }
    const badQuotes = [
      "Oof. My grandmother codes better in binary. Please review the docs before your IDE catches fire.",
      "We might need to turn it off and back on again. Keep studying, you'll get there!",
      "Are you just clicking randomly? Time to open a tutorial, my friend."
    ];
    return badQuotes[quoteIndex % badQuotes.length];
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Developer Profile: <span style={{ color: 'var(--primary)' }}>{user.username}</span></h2>
        <p style={{ fontStyle: 'italic', color: 'var(--accent)', fontSize: '1.1rem', marginTop: '1rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px' }}>
          "{getMotivationalQuote(stats.accuracy)}"
        </p>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="card glass-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
          <Activity size={32} color="var(--primary)" style={{ marginBottom: '0.5rem' }}/>
          <h3 style={{ fontSize: '2rem', margin: 0 }}>{stats.totalTests}</h3>
          <p>Total Assessments</p>
        </div>
        <div className="card glass-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
          <Target size={32} color="var(--accent)" style={{ marginBottom: '0.5rem' }}/>
          <h3 style={{ fontSize: '2rem', margin: 0 }}>{stats.accuracy}%</h3>
          <p>Overall Accuracy</p>
        </div>
        <div className="card glass-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
          <CheckCircle size={32} color="var(--success)" style={{ marginBottom: '0.5rem' }}/>
          <h3 style={{ fontSize: '2rem', margin: 0 }}>{stats.correctAnswers}</h3>
          <p>Correct Answers</p>
        </div>
        <div className="card glass-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
          <XCircle size={32} color="var(--danger)" style={{ marginBottom: '0.5rem' }}/>
          <h3 style={{ fontSize: '2rem', margin: 0 }}>{stats.wrongAnswers}</h3>
          <p>Wrong Answers</p>
        </div>
      </div>

      {history.length > 0 && (
        <div className="card glass-panel">
          <h3>Accuracy Trend</h3>
          <p style={{ marginBottom: '1rem' }}>Track how your accuracy has changed over your recent assessments.</p>
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer>
              <LineChart data={history} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="date" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border)' }} />
                <Line type="monotone" dataKey="accuracy" stroke="var(--primary)" strokeWidth={3} dot={{ r: 5, fill: 'var(--accent)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

    </div>
  );
}
