const jwt = require('jsonwebtoken');
const { createUser, authenticateUser } = require('../db');
const { JWT_SECRET } = require('../config/jwt');

async function register(req, res) {
  try {
    const { username, password } = req.body;
    const user = await createUser(username, password);
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET);
    res.json({ token, username: user.username });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function login(req, res) {
  try {
    const { username, password } = req.body;
    const user = await authenticateUser(username, password);
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET);
    res.json({ token, username: user.username });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
}

module.exports = {
  register,
  login
};
