const crypto = require('crypto');
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'ai_assessment';
const USERS_COLLECTION = 'users';
const RESULTS_COLLECTION = 'results';

let client;
let db;

async function connectDB() {
  if (db) return db;

  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(MONGODB_DB_NAME);

  await db.collection(USERS_COLLECTION).createIndex({ username: 1 }, { unique: true });
  await db.collection(RESULTS_COLLECTION).createIndex({ userId: 1, date: -1 });

  return db;
}

// Utility to hash passwords
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function createUser(username, password) {
  const database = await connectDB();
  const usersCollection = database.collection(USERS_COLLECTION);

  const existingUser = await usersCollection.findOne({ username });
  if (existingUser) {
    throw new Error('User already exists');
  }

  const newUser = {
    id: crypto.randomUUID(),
    username,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  await usersCollection.insertOne(newUser);
  return { id: newUser.id, username: newUser.username };
}

async function authenticateUser(username, password) {
  const database = await connectDB();
  const usersCollection = database.collection(USERS_COLLECTION);
  const user = await usersCollection.findOne({ username });

  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new Error('Invalid credentials');
  }

  return { id: user.id, username: user.username };
}

async function saveResult(userId, resultData) {
  const database = await connectDB();
  const resultsCollection = database.collection(RESULTS_COLLECTION);

  const newResult = {
    id: crypto.randomUUID(),
    userId,
    date: new Date().toISOString(),
    ...resultData
  };

  await resultsCollection.insertOne(newResult);
  return newResult;
}

async function getUserProfile(userId) {
  const database = await connectDB();
  const usersCollection = database.collection(USERS_COLLECTION);
  const resultsCollection = database.collection(RESULTS_COLLECTION);

  const user = await usersCollection.findOne({ id: userId });
  if (!user) throw new Error('User not found');

  const userResults = await resultsCollection.find({ userId }).sort({ date: -1 }).toArray();

  // Calculate stats
  let totalTests = userResults.length;
  let totalQuestions = 0;
  let correctAnswers = 0;
  
  userResults.forEach(r => {
    const safeScores = (r && typeof r.scores === 'object' && r.scores !== null) ? r.scores : {};
    // scores obj contains correctly answered count per skill
    // each skill has 15 questions in an assessment
    Object.keys(safeScores).forEach(skill => {
      totalQuestions += 15; 
      correctAnswers += Number(safeScores[skill]) || 0;
    });
  });

  const wrongAnswers = totalQuestions - correctAnswers;
  const accuracy = totalQuestions === 0 ? 0 : Math.round((correctAnswers / totalQuestions) * 100);
  
  // Historical accuracy trend and raw skill scores
  const history = userResults.map(r => {
    const safeScores = (r && typeof r.scores === 'object' && r.scores !== null) ? r.scores : {};
    let tq = 0;
    let ca = 0;
    Object.keys(safeScores).forEach(skill => {
      tq += 15;
      ca += Number(safeScores[skill]) || 0;
    });
    return {
      date: r.date ? new Date(r.date).toLocaleDateString() : 'Unknown date',
      accuracy: tq === 0 ? 0 : Math.round((ca / tq) * 100),
      scores: safeScores // Added so frontend can display per-skill history
    };
  });

  return {
    username: user.username,
    stats: {
      totalTests,
      totalQuestions,
      correctAnswers,
      wrongAnswers,
      accuracy
    },
    history
  };
}

module.exports = {
  connectDB,
  createUser,
  authenticateUser,
  saveResult,
  getUserProfile
};
