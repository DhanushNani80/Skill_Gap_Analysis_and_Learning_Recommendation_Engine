import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { RotateCcw, AlertTriangle, CheckCircle, TrendingUp, XCircle, Target, Download, ExternalLink, CheckCircle2, HelpCircle } from 'lucide-react';

export default function ResultsDashboard({ results, onReset }) {
  if (!results) return null;

  const scores = results.scores || {};
  const wrongAnswers = Array.isArray(results.wrongAnswers) ? results.wrongAnswers : [];
  const conceptGaps = Array.isArray(results.conceptGaps) ? results.conceptGaps : [];
  const readiness = results.readiness || { frontend: false, backend: false, full_stack: false };
  const predictions = results.predictions || {};
  const breakdown = results.breakdown || {};
  const availableSkills = (Array.isArray(results.skills) && results.skills.length > 0)
    ? results.skills
    : Object.keys(scores);
  
  // State for skill dropdown
  const [selectedSkill, setSelectedSkill] = useState(availableSkills[0] || '');
  const [quoteIndex] = useState(Math.floor(Math.random() * 3));

  // Keep selectedSkill valid if results change
  useEffect(() => {
    if (availableSkills.length > 0 && !availableSkills.includes(selectedSkill)) {
      setSelectedSkill(availableSkills[0]);
    }
  }, [availableSkills, selectedSkill]);

  // Prepare chart data for all skills
  const chartData = availableSkills.map(skill => ({
    name: skill.toUpperCase(),
    score: scores[skill] ?? 0,
    predicted: predictions[skill] ?? scores[skill] ?? 0
  }));

  const getReadinessBadge = (isReady, label) => {
    return isReady ? (
      <span className="badge badge-success"><CheckCircle size={14} /> {label} Ready</span>
    ) : (
      <span className="badge badge-warning"><AlertTriangle size={14} /> {label} Not Ready</span>
    );
  };

  const handleDownloadReport = () => {
    const printWindow = window.open('', '_blank', 'width=1024,height=768');
    if (!printWindow) {
      alert('Unable to open print window. Please allow popups for this site.');
      return;
    }

    const skillRows = availableSkills.map((skill) => {
      const current = scores[skill] ?? 0;
      const predicted = predictions[skill] ?? current;
      return `
        <tr>
          <td>${skill.toUpperCase()}</td>
          <td>${current}/15</td>
          <td>${predicted}/15</td>
          <td>${current >= 12 ? 'Passed' : 'Failed'}</td>
        </tr>
      `;
    }).join('');

    printWindow.document.write(`
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>DevPulse AI Analysis Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 24px; color: #111827; }
          h1, h2 { margin: 0 0 12px; }
          .meta { margin-bottom: 20px; color: #4b5563; }
          .cards { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
          .card { border: 1px solid #d1d5db; border-radius: 8px; padding: 10px 14px; min-width: 140px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th, td { border: 1px solid #d1d5db; padding: 8px; text-align: left; }
          th { background: #f3f4f6; }
        </style>
      </head>
      <body>
        <h1>DevPulse AI Analysis Report</h1>
        <div class="meta">Generated: ${new Date().toLocaleString()}</div>

        <div class="cards">
          <div class="card"><strong>Total Score</strong><br/>${totalScore}/${maxPossibleScore}</div>
          <div class="card"><strong>Accuracy</strong><br/>${accuracy.toFixed(1)}%</div>
          <div class="card"><strong>Correct</strong><br/>${totalCorrect}</div>
          <div class="card"><strong>Incorrect</strong><br/>${totalIncorrect}</div>
          <div class="card"><strong>Skipped</strong><br/>${totalUnanswered}</div>
        </div>

        <h2>Readiness</h2>
        <p>Frontend: ${readiness.frontend ? 'Ready' : 'Not Ready'} | Backend: ${readiness.backend ? 'Ready' : 'Not Ready'} | Full Stack: ${readiness.full_stack ? 'Ready' : 'Not Ready'}</p>

        <h2>Skill Performance</h2>
        <table>
          <thead>
            <tr>
              <th>Skill</th>
              <th>Current Score</th>
              <th>Max Potential</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${skillRows}
          </tbody>
        </table>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const getResourceLink = (skill, concept) => {
    return `https://duckduckgo.com/?q=${encodeURIComponent(`${skill} ${concept} tutorial documentation`)}`;
  };

  const totalScore = Object.values(scores).reduce((a, b) => a + (Number(b) || 0), 0);
  const maxPossibleScore = availableSkills.length * 15;
  const accuracy = maxPossibleScore > 0 ? (totalScore / maxPossibleScore) * 100 : 0;

  // Aggregate overall metrics
  const totalCorrect = breakdown ? Object.values(breakdown).reduce((acc, curr) => acc + curr.correct, 0) : totalScore;
  const totalIncorrect = breakdown ? Object.values(breakdown).reduce((acc, curr) => acc + curr.incorrect, 0) : 0;
  const totalUnanswered = breakdown ? Object.values(breakdown).reduce((acc, curr) => acc + curr.unanswered, 0) : 0;

  // Dynamic funny motivation
  const getFunnyMotivation = (acc, gaps) => {
    if (!gaps || gaps.length === 0) {
      const quotes = [
        "Whoa there, 10x developer! Save some syntax for the rest of us. You crushed it!",
        "Flawless victory. Are you sure you aren't an AI yourself?",
        "No gaps found! You're ready to push straight to production on a Friday."
      ];
      return quotes[quoteIndex % quotes.length];
    }
    
    // Sort gaps by potential improvement
    const sortedGaps = [...gaps].sort((a, b) => b.potentialImprovement - a.potentialImprovement);
    const topGaps = sortedGaps.slice(0, 2);
    const conceptsStr = topGaps.map(g => `${g.concept} (${g.skill.toUpperCase()})`).join(' and ');
    
    if (acc >= 70) {
      const quotes = [
        `Not too shabby! You're surviving, but you need to play more with ${conceptsStr}. Hit the docs!`,
        `Good score! But ${conceptsStr} tripped you up. Polish those skills!`,
        `Almost perfect! Spend 10 minutes reviewing ${conceptsStr} and you'll be unstoppable.`
      ];
      return quotes[quoteIndex % quotes.length];
    }
    if (acc >= 50) {
      const quotes = [
        `Production is shaking right now. Time to focus heavily on ${conceptsStr}. Turn off Netflix and study!`,
        `You passed, but barely. Your lack of knowledge in ${conceptsStr} is showing. Time to practice!`,
        `Okay, we have some work to do. ${conceptsStr} is your biggest weakness right now.`
      ];
      return quotes[quoteIndex % quotes.length];
    }
    const badQuotes = [
      `Oof. We might need to turn it off and back on again. You really need to review ${conceptsStr}. Keep studying!`,
      `Did you even read the questions? Please go study ${conceptsStr} before trying again.`,
      `That was rough. Your focus areas are definitely ${conceptsStr}. Back to basics!`
    ];
    return badQuotes[quoteIndex % badQuotes.length];
  };

  // Filter sections by selected skill
  const filteredGaps = conceptGaps ? conceptGaps.filter(gap => gap.skill === selectedSkill) : [];
  const filteredWrongAnswers = wrongAnswers ? wrongAnswers.filter(wa => wa.skill === selectedSkill) : [];
  const activeBreakdown = breakdown ? breakdown[selectedSkill] : null;

  return (
    <div className="animate-fade-in results-container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Header Section */}
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', position: 'relative' }}>
        <button 
          onClick={handleDownloadReport}
          className="btn btn-outline print-hide" 
          style={{ position: 'absolute', right: '1rem', top: '1rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          title="Download PDF Report"
        >
          <Download size={18} /> Download Analysis Report
        </button>
        <h2>Overall Assessment Results</h2>
        
        <div style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '3rem', margin: '0', color: 'var(--primary)' }}>
            {totalScore} <span style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>/ {maxPossibleScore}</span>
          </h1>
          
          {/* Overall Metrics Badges */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '1rem' }}>
             <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', background: 'rgba(34, 197, 94, 0.1)', padding: '0.5rem 1rem', borderRadius: '20px' }}>
               <CheckCircle2 size={18} /> {totalCorrect} Correct
             </span>
             <span style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem 1rem', borderRadius: '20px' }}>
               <XCircle size={18} /> {totalIncorrect} Incorrect
             </span>
             <span style={{ color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', background: 'rgba(245, 158, 11, 0.1)', padding: '0.5rem 1rem', borderRadius: '20px' }}>
               <HelpCircle size={18} /> {totalUnanswered} Skipped
             </span>
          </div>

          <p style={{ fontStyle: 'italic', color: 'var(--accent)', fontSize: '1.1rem', marginTop: '1.5rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px' }}>
            "{getFunnyMotivation(accuracy, conceptGaps)}"
          </p>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {getReadinessBadge(readiness.frontend, 'Frontend')}
          {getReadinessBadge(readiness.backend, 'Backend')}
          {readiness.full_stack ? (
            <span className="badge badge-success" style={{ background: 'var(--primary)', color: 'white' }}>
              <CheckCircle size={14} /> Full Stack Ready
            </span>
          ) : (
            <span className="badge badge-danger">
              <XCircle size={14} /> Not Full Stack Ready
            </span>
          )}
        </div>
        
        <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border)' }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>Skill Pass/Fail Status</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.5rem' }}>
            {availableSkills.map(skill => {
              const passed = (scores[skill] ?? 0) >= 12;
              return (
                <div key={skill} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                  <strong style={{ textTransform: 'uppercase' }}>{skill}:</strong>
                  {passed ? (
                    <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle size={16} /> Passed</span>
                  ) : (
                    <span style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><XCircle size={16} /> Failed</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Global Chart (Max Potential vs Current) */}
      <div className="card glass-panel">
        <h3><TrendingUp size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem' }} /> Max Potential Score vs Current</h3>
        <p style={{ marginBottom: '1rem' }}>Your current scores vs the maximum predicted score if you master all identified weak concepts.</p>
        <div style={{ height: '300px', width: '100%' }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" stroke="var(--text-muted)" />
              <YAxis stroke="var(--text-muted)" domain={[0, 15]} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: '8px' }}
              />
              <Bar dataKey="score" name="Current Score" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="predicted" name="Max Potential" fill="var(--accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dynamic Skill Filter Section */}
      <div className="glass-panel" style={{ padding: '2rem', border: '1px solid var(--primary)', borderRadius: '12px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Deep Dive Analysis</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <label style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>View Analysis For:</label>
            <select 
              className="input-field" 
              style={{ minWidth: '200px', textAlign: 'center', fontSize: '1.1rem', background: '#f1f8fa', color: 'var(--text-main)', padding: '0.5rem', borderRadius: '8px', border: '1px solid rgba(79, 124, 130, 0.4)' }}
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
            >
              {availableSkills.map(skill => (
                <option key={skill} value={skill}>{skill.toUpperCase()}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Detailed Performance Breakdown for Selected Skill */}
          {activeBreakdown && (
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border)', height: 'fit-content' }}>
              <h4 style={{ textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '1.5rem', margin: 0, fontSize: '1.2rem', textAlign: 'center' }}>
                {selectedSkill} Breakdown
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
                    <CheckCircle2 size={18} /> Correct
                  </span>
                  <strong style={{ fontSize: '1.2rem' }}>{activeBreakdown.correct}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--danger)' }}>
                    <XCircle size={18} /> Incorrect
                  </span>
                  <strong style={{ fontSize: '1.2rem' }}>{activeBreakdown.incorrect}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning)' }}>
                    <HelpCircle size={18} /> Skipped
                  </span>
                  <strong style={{ fontSize: '1.2rem' }}>{activeBreakdown.unanswered}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Concept Focus Areas for Selected Skill */}
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning)', marginBottom: '1.5rem', margin: 0, fontSize: '1.2rem' }}>
              <Target size={20} /> Focus Areas & Predictions
            </h4>
            
            {filteredGaps.length === 0 ? (
              <p style={{ color: 'var(--success)', textAlign: 'center', padding: '1rem' }}>No specific concept gaps identified! Great job.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {filteredGaps.sort((a, b) => b.potentialImprovement - a.potentialImprovement).map((gap, i) => (
                  <div key={i} style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1.25rem', borderRadius: '8px', borderLeft: '4px solid var(--warning)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <strong style={{ color: 'var(--text-main)', fontSize: '1.1rem' }}>{gap.concept}</strong>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                      Missed {gap.potentialImprovement} question(s).
                    </p>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                      <strong style={{ color: 'var(--accent)' }}>Prediction:</strong> Focus here to boost score from <strong>{scores[gap.skill] ?? 0}</strong> to <strong>{gap.potentialScore}</strong>.
                    </div>
                    <a 
                      href={getResourceLink(gap.skill, gap.concept)} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="print-hide"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: '500' }}
                    >
                      Study Resources <ExternalLink size={14} />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Wrong Answers Review for Selected Skill */}
        {filteredWrongAnswers.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Review Incorrect/Skipped Questions ({selectedSkill.toUpperCase()})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {filteredWrongAnswers.map((item, i) => (
                <div key={i} style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span className="badge" style={{ background: 'rgba(255,255,255,0.1)' }}>{item.concept}</span>
                  </div>
                  <strong style={{ display: 'block', marginBottom: '1rem', fontSize: '1.1rem' }}>{item.question}</strong>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.95rem' }}>
                    <div style={{ color: 'var(--danger)', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                      <XCircle size={18} style={{ marginTop: '2px' }}/> 
                      <span>Your answer: {item.userAnswer}</span>
                    </div>
                    <div style={{ color: 'var(--success)', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                      <CheckCircle size={18} style={{ marginTop: '2px' }}/> 
                      <span>Correct answer: {item.correctAnswer}</span>
                    </div>
                    <div style={{ marginTop: '0.5rem', padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', color: 'var(--text-muted)' }}>
                      <strong>Explanation:</strong> {item.explanation}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      <div className="print-hide" style={{ textAlign: 'center', marginTop: '1rem' }}>
        <button className="btn btn-outline" onClick={onReset}>
          <RotateCcw size={18} /> Start New Assessment
        </button>
      </div>
      
    </div>
  );
}
