import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, CheckCircle2 } from 'lucide-react';

export default function Assessment({ skills, assessmentData, onComplete, initialProgress = {}, onProgress }) {
  const [currentSkillIndex, setCurrentSkillIndex] = useState(initialProgress.currentSkillIndex ?? 0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(initialProgress.currentQuestionIndex ?? 0);
  const [answers, setAnswers] = useState(initialProgress.answers ?? {}); // { skill: { qId: answer } }
  const [timeLeft, setTimeLeft] = useState(60);

  const currentSkill = skills[currentSkillIndex];
  const questions = assessmentData[currentSkill] || [];
  const currentQuestion = questions[currentQuestionIndex];

  const totalQuestions = skills.reduce((acc, skill) => acc + (assessmentData[skill]?.length || 0), 0);
  const answeredQuestions = Object.values(answers).reduce((acc, skillAnswers) => acc + Object.keys(skillAnswers).length, 0);
  const progressPercent = (answeredQuestions / totalQuestions) * 100;

  const onProgressRef = useRef(onProgress);

  // Persist progress (question indices + answers) whenever they change.
  // We intentionally do NOT persist `timeLeft` to avoid heavy writes every second.
  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    if (!onProgressRef.current) return;
    onProgressRef.current({
      currentSkillIndex,
      currentQuestionIndex,
      answers
    });
  }, [currentSkillIndex, currentQuestionIndex, answers]);

  const handleSelect = (option) => {
    setAnswers(prev => ({
      ...prev,
      [currentSkill]: {
        ...(prev[currentSkill] || {}),
        [currentQuestion.id]: option
      }
    }));
  };

  const handleNext = () => {
    setTimeLeft(60); // Reset timer for next question
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else if (currentSkillIndex < skills.length - 1) {
      setCurrentSkillIndex(prev => prev + 1);
      setCurrentQuestionIndex(0);
    } else {
      onComplete(answers);
    }
  };

  // Timer Effect
  useEffect(() => {
    if (!currentQuestion) return;

    if (timeLeft === 0) {
      // Auto advance if out of time.
      // Lint rule `react-hooks/set-state-in-effect` flags this pattern, but it is intentional here.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleNext();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, currentQuestion, handleNext]);

  if (!currentQuestion) return <div>Loading assessment...</div>;

  const currentSkillAnswers = answers[currentSkill] || {};
  const selectedOption = currentSkillAnswers[currentQuestion.id];

  return (
    <div className="glass-panel animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto', padding: '2.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="badge badge-primary" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
          {currentSkill.toUpperCase()}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ 
            color: timeLeft <= 10 ? 'var(--danger)' : 'var(--warning)', 
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}>
            ⏱ {timeLeft}s
          </span>
          <span style={{ color: 'var(--text-muted)' }}>
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
        </div>
      </div>

      <div className="progress-bar-container">
        <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
      </div>

      {/* Question */}
      <h2 style={{ marginTop: '2rem', marginBottom: '1.5rem', minHeight: '3rem' }}>
        {currentQuestion.text}
      </h2>

      {/* Options */}
      <div className="options-grid">
        {currentQuestion.options.map((option, idx) => {
          const isSelected = selectedOption === option;
          return (
            <button
              key={idx}
              className={`option-btn ${isSelected ? 'selected' : ''}`}
              onClick={() => handleSelect(option)}
            >
              <div style={{ flex: 1 }}>{option}</div>
              {isSelected && <CheckCircle2 color="var(--primary)" size={20} />}
            </button>
          );
        })}
      </div>

      {/* Next Button */}
      <div style={{ textAlign: 'right', marginTop: '2rem' }}>
        <button className="btn btn-primary" onClick={handleNext} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          {currentQuestionIndex < questions.length - 1 || currentSkillIndex < skills.length - 1 ? 'Next Question' : 'Finish Assessment'} <ChevronRight size={18} />
        </button>
      </div>

    </div>
  );
}
