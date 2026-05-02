const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const resultRoutes = require('./routes/resultRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');

const app = express();

app.use(
  cors({
    origin: true,
    allowedHeaders: true
  })
);

app.options(
  /.*/,
  cors({
    origin: true,
    allowedHeaders: true
  })
);

app.use(express.json());

app.use('/api', authRoutes);
app.use('/api', profileRoutes);
app.use('/api', resultRoutes);
app.use('/api', assessmentRoutes);

module.exports = app;
