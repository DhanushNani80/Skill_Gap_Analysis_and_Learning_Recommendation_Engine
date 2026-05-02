const mongoose = require('mongoose');
const GeneratedQuestion = require('../models/GeneratedQuestion');

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const QUESTION_COUNT_PER_REQUEST = 5;
const MAX_GENERATION_RETRIES = 5;

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'ai_assessment';

function normalizeQuestionText(text) {
  return String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

async function connectQuestionsStore() {
  if (mongoose.connection.readyState === 1) return;

  await mongoose.connect(MONGODB_URI, {
    dbName: MONGODB_DB_NAME
  });
}

function sanitizeQuestion(raw, topic, difficulty) {
  if (!raw || typeof raw !== 'object') return null;

  const question = String(raw.question || '').trim();
  const answer = String(raw.answer || '').trim();
  const options = Array.isArray(raw.options)
    ? raw.options.map((o) => String(o || '').trim()).filter(Boolean)
    : [];

  if (!question || options.length !== 4 || !answer) return null;
  if (!options.includes(answer)) return null;

  return {
    question,
    normalizedQuestion: normalizeQuestionText(question),
    options,
    answer,
    topic,
    difficulty
  };
}

function extractJsonFromGemini(text) {
  const raw = String(text || '').trim();
  if (!raw) throw new Error('Empty Gemini response');

  try {
    return JSON.parse(raw);
  } catch (_) {
    const match = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (!match) throw new Error('Gemini returned non-JSON output');
    return JSON.parse(match[1]);
  }
}

async function callGeminiForQuestions(topic, difficulty, count) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY');
  }

  const prompt = [
    `Generate ${count} unique multiple-choice quiz questions.`,
    `Topic: ${topic}`,
    `Difficulty: ${difficulty}`,
    'CRITICAL REQUIREMENT: EVERY SINGLE question MUST be a practical, scenario-based project-building question.',
    'Do NOT generate any theoretical, definitional, or factual questions.',
    'Focus purely on real-world problems developers face while building projects (e.g., "Scenario: You are building a dashboard and need to...").',
    'Return ONLY valid JSON array. No markdown.',
    'Each item must follow exactly this shape:',
    '{"question":"...","options":["A","B","C","D"],"answer":"...","topic":"...","difficulty":"..."}',
    'Rules:',
    '- options must be exactly 4 strings',
    '- answer must match exactly one option',
    '- topic and difficulty should match the requested values'
  ].join('\n');

  const response = await fetch(
    `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          responseMimeType: 'application/json'
        }
      })
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API failed (${response.status}): ${errText}`);
  }

  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  const parsed = extractJsonFromGemini(text);

  if (!Array.isArray(parsed)) {
    throw new Error('Gemini response is not a JSON array');
  }

  return parsed;
}

async function getQuestionsForTopic(topic, difficulty = 'medium', count = QUESTION_COUNT_PER_REQUEST) {
  const normalizedTopic = String(topic || '').trim().toLowerCase();
  const normalizedDifficulty = String(difficulty || 'medium').trim().toLowerCase();
  if (!normalizedTopic) throw new Error('Topic is required');

  await connectQuestionsStore();

  const existingCount = await GeneratedQuestion.countDocuments({
    topic: normalizedTopic,
    difficulty: normalizedDifficulty
  });

  if (existingCount >= count) {
    const cached = await GeneratedQuestion.aggregate([
      { $match: { topic: normalizedTopic, difficulty: normalizedDifficulty } },
      { $sample: { size: count } },
      { $project: { _id: 0, question: 1, options: 1, answer: 1, topic: 1, difficulty: 1 } }
    ]);
    return cached;
  }

  const selected = [];
  const alreadySelected = new Set();

  if (existingCount > 0) {
    const fromCache = await GeneratedQuestion.aggregate([
      { $match: { topic: normalizedTopic, difficulty: normalizedDifficulty } },
      { $sample: { size: Math.min(existingCount, count) } },
      { $project: { _id: 0, question: 1, options: 1, answer: 1, topic: 1, difficulty: 1, normalizedQuestion: 1 } }
    ]);

    fromCache.forEach((q) => {
      alreadySelected.add(q.normalizedQuestion);
      selected.push({
        question: q.question,
        options: q.options,
        answer: q.answer,
        topic: q.topic,
        difficulty: q.difficulty
      });
    });
  }

  let retries = 0;
  while (selected.length < count && retries < MAX_GENERATION_RETRIES) {
    retries += 1;
    const needed = count - selected.length;
    const requestedFromAi = Math.max(needed * 2, count);

    let aiQuestions;
    try {
      aiQuestions = await callGeminiForQuestions(normalizedTopic, normalizedDifficulty, requestedFromAi);
    } catch (error) {
      if (retries >= MAX_GENERATION_RETRIES) {
        throw new Error(`Unable to generate questions after retries: ${error.message}`);
      }
      continue;
    }

    const cleaned = aiQuestions
      .map((q) => sanitizeQuestion(q, normalizedTopic, normalizedDifficulty))
      .filter(Boolean)
      .filter((q) => !alreadySelected.has(q.normalizedQuestion));

    if (cleaned.length === 0) continue;

    const normalizedBatch = cleaned.map((q) => q.normalizedQuestion);
    const duplicatesInDb = await GeneratedQuestion.find(
      { normalizedQuestion: { $in: normalizedBatch } },
      { normalizedQuestion: 1, _id: 0 }
    ).lean();

    const duplicateSet = new Set(duplicatesInDb.map((d) => d.normalizedQuestion));
    const uniqueToInsert = cleaned.filter((q) => !duplicateSet.has(q.normalizedQuestion));

    if (uniqueToInsert.length === 0) continue;

    try {
      await GeneratedQuestion.insertMany(uniqueToInsert, { ordered: false });
    } catch (_) {
      // Ignore duplicate races; we'll re-read from DB.
    }

    const inserted = await GeneratedQuestion.find(
      { normalizedQuestion: { $in: uniqueToInsert.map((q) => q.normalizedQuestion) } },
      { _id: 0, question: 1, options: 1, answer: 1, topic: 1, difficulty: 1, normalizedQuestion: 1 }
    ).lean();

    inserted.forEach((q) => {
      if (selected.length < count && !alreadySelected.has(q.normalizedQuestion)) {
        alreadySelected.add(q.normalizedQuestion);
        selected.push({
          question: q.question,
          options: q.options,
          answer: q.answer,
          topic: q.topic,
          difficulty: q.difficulty
        });
      }
    });
  }

  if (selected.length < count) {
    const finalPool = await GeneratedQuestion.aggregate([
      { $match: { topic: normalizedTopic, difficulty: normalizedDifficulty } },
      { $sample: { size: count } },
      { $project: { _id: 0, question: 1, options: 1, answer: 1, topic: 1, difficulty: 1 } }
    ]);

    if (finalPool.length < count) {
      throw new Error(`Could not generate enough unique questions for ${normalizedTopic}/${normalizedDifficulty}`);
    }
    return finalPool;
  }

  return selected.slice(0, count);
}

module.exports = {
  connectQuestionsStore,
  getQuestionsForTopic
};
