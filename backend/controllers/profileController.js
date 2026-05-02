const { getUserProfile } = require('../db');

async function getProfile(req, res) {
  try {
    const profile = await getUserProfile(req.user.id);
    res.json(profile);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
}

module.exports = {
  getProfile
};
