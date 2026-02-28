require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const assignmentsRouter = require('./routes/assignments');
const executeRouter = require('./routes/execute');
const hintRouter = require('./routes/hint');
const progressRouter = require('./routes/progress');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json({ limit: '10kb' }));

app.use('/api/assignments', assignmentsRouter);
app.use('/api/execute', executeRouter);
app.use('/api/hint', hintRouter);
app.use('/api/progress', progressRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
