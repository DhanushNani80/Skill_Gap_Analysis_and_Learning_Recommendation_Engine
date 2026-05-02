async function parseApiResponse(response, fallbackMessage) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || fallbackMessage);
  }
  return data;
}

export async function startAssessmentRequest({ techStack, token }) {
  const response = await fetch('/api/start-assessment', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ techStack })
  });

  return parseApiResponse(response, 'Failed to start assessment');
}

export async function analyzeAssessmentRequest({ answers, assessmentData, token }) {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ answers, assessmentData })
  });

  return parseApiResponse(response, 'Failed to analyze results');
}

export async function saveResultRequest({ scores, token }) {
  return fetch('/api/save-result', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ scores })
  });
}
