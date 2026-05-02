import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Auth from './components/Auth';
import Navbar from './components/Navbar';
import TechStackInput from './components/TechStackInput';
import Assessment from './components/Assessment';
import ResultsDashboard from './components/ResultsDashboard';
import Profile from './components/Profile';
import Statistics from './components/Statistics';

const ASSESSMENT_SESSION_KEY = 'devpulse_assessment_session_v1';

function loadAssessmentSession() {
  try {
    const raw = localStorage.getItem(ASSESSMENT_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadAssessmentSessionForActiveUser() {
  const session = loadAssessmentSession();
  if (!session) return null;
  const cachedUsername = localStorage.getItem('username');
  if (session.username && cachedUsername && session.username !== cachedUsername) return null;
  return session;
}

function AppContent() {
  const { user, token } = useAuth();

  const persistedSession = loadAssessmentSessionForActiveUser();

  const [view, setView] = useState('assessment'); // assessment, profile, statistics
  const [step, setStep] = useState(() => {
    return persistedSession && persistedSession.step === 'assessment' ? 'assessment' : 'input';
  }); // input, assessment, results
  const [skills, setSkills] = useState(() => persistedSession?.skills || []);
  const [assessmentData, setAssessmentData] = useState(() => persistedSession?.assessmentData || {});
  const [resultsData, setResultsData] = useState(null);

  const [initialProgress, setInitialProgress] = useState(() => persistedSession?.progress || {});

  const handleAssessmentProgress = (progress) => {
    try {
      if (!skills || skills.length === 0) return;
      const nextSession = {
        step: 'assessment',
        skills,
        assessmentData,
        username: user?.username,
        progress,
      };
      localStorage.setItem(ASSESSMENT_SESSION_KEY, JSON.stringify(nextSession));
      setInitialProgress(progress);
    } catch {
      // Non-critical: persistence can fail (storage full / blocked), but quiz should still work.
    }
  };

  if (!user) {
    return (
      <div className="app-wrapper">
        <header style={{ padding: '2rem 0', textAlign: 'center' }}>
          <h1 className="animate-fade-in">DevPulse AI</h1>
          <p style={{ color: 'var(--text-muted)' }}>The intelligent project readiness & skill gap analyzer</p>
        </header>
        <Auth />
      </div>
    );
  }

  const handleStart = async (techStack) => {
    try {
      const response = await fetch('/api/start-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ techStack })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to start assessment');
      }
      setSkills(data.skills);
      setAssessmentData(data.assessment);
      setStep('assessment');

      const newSession = {
        step: 'assessment',
        skills: data.skills,
        assessmentData: data.assessment,
        username: user?.username,
        progress: {
          answers: {},
          currentSkillIndex: 0,
          currentQuestionIndex: 0
        },
      };
      localStorage.setItem(ASSESSMENT_SESSION_KEY, JSON.stringify(newSession));
      setInitialProgress(newSession.progress);
    } catch (error) {
      console.error('Error starting assessment:', error);
      alert(error.message || 'Failed to connect to backend server');
    }
  };

  const handleComplete = async (answers) => {
    try {
      // 1. Analyze
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ answers, assessmentData })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to analyze results');
      }
      setResultsData(data);
      setStep('results');

      localStorage.removeItem(ASSESSMENT_SESSION_KEY);

      // 2. Save result asynchronously
      fetch('/api/save-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ scores: data.scores })
      });
      
    } catch (error) {
      console.error('Error analyzing results:', error);
      alert(error.message || 'Failed to analyze results');
    }
  };

  const resetApp = () => {
    setStep('input');
    setSkills([]);
    setAssessmentData({});
    setResultsData(null);
    localStorage.removeItem(ASSESSMENT_SESSION_KEY);
  };

  return (
    <div className="app-wrapper">
      <Navbar currentView={view} setView={(v) => setView(v)} />
      
      <main className="container" style={{ paddingTop: '2rem' }}>
        {view === 'profile' && <Profile />}
        {view === 'statistics' && <Statistics />}
        {view === 'assessment' && (
          <>
            {step === 'input' && (
              <>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                  <h1 className="animate-fade-in">DevPulse AI Assessment</h1>
                </div>
                <TechStackInput onStart={handleStart} />
              </>
            )}
            {step === 'assessment' && (
              <Assessment
                skills={skills}
                assessmentData={assessmentData}
                onComplete={handleComplete}
                initialProgress={initialProgress}
                onProgress={handleAssessmentProgress}
              />
            )}
            {step === 'results' && (
              <ResultsDashboard results={resultsData} onReset={resetApp} />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
