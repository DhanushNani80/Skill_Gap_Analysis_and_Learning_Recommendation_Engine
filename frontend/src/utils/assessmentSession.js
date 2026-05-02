import { STORAGE_KEYS } from '../constants/storageKeys';

export function loadAssessmentSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.assessmentSession);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadAssessmentSessionForUser(username) {
  const session = loadAssessmentSession();
  if (!session) return null;

  if (session.username && username && session.username !== username) {
    return null;
  }

  return session;
}

export function saveAssessmentSession(session) {
  localStorage.setItem(STORAGE_KEYS.assessmentSession, JSON.stringify(session));
}

export function clearAssessmentSession() {
  localStorage.removeItem(STORAGE_KEYS.assessmentSession);
}
