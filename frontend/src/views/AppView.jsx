import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Auth from '../components/Auth';
import Navbar from '../components/Navbar';
import TechStackInput from '../components/TechStackInput';
import Assessment from '../components/Assessment';
import ResultsDashboard from '../components/ResultsDashboard';
import Profile from '../components/Profile';
import Statistics from '../components/Statistics';
import {
  loadAssessmentSessionForUser,
  saveAssessmentSession,
  clearAssessmentSession
} from '../utils/assessmentSession';
import {
  startAssessmentRequest,
  analyzeAssessmentRequest,
  saveResultRequest
} from '../services/assessmentApi';

export default function AppView() {
  const { user, token } = useAuth();

  const persistedSession = loadAssessmentSessionForUser(
    user?.username || localStorage.getItem('username')
  );

  const [view, setView] = useState('assessment');
  const [step, setStep] = useState(() => {
    return persistedSession && persistedSession.step === 'assessment' ? 'assessment' : 'input';
  });
  const [skills, setSkills] = useState(() => persistedSession?.skills || []);
  const [assessmentData, setAssessmentData] = useState(() => persistedSession?.assessmentData || {});
  const [resultsData, setResultsData] = useState(null);
  const [initialProgress, setInitialProgress] = useState(() => persistedSession?.progress || {});

  const handleAssessmentProgress = (progress) => {
    try {
      if (!skills || skills.length === 0) return;

      saveAssessmentSession({
        step: 'assessment',
        skills,
        assessmentData,
        username: user?.username,
        progress
      });
      setInitialProgress(progress);
    } catch {
      // Non-critical: persistence can fail without blocking quiz flow.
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
      const data = await startAssessmentRequest({ techStack, token });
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
        }
      };
      saveAssessmentSession(newSession);
      setInitialProgress(newSession.progress);
    } catch (error) {
      console.error('Error starting assessment:', error);
      alert(error.message || 'Failed to connect to backend server');
    }
  };

  const handleComplete = async (answers) => {
    try {
      const data = await analyzeAssessmentRequest({ answers, assessmentData, token });
      setResultsData(data);
      setStep('results');
      clearAssessmentSession();

      saveResultRequest({ scores: data.scores, token });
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
    clearAssessmentSession();
  };

  return (
    <div className="app-wrapper">
      <Navbar currentView={view} setView={setView} />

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
            {step === 'results' && <ResultsDashboard results={resultsData} onReset={resetApp} />}
          </>
        )}
      </main>
    </div>
  );
}
