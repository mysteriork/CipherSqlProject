const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const { getHint } = require('../services/llmService');
const rateLimit = require('express-rate-limit');

const hintLimiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 5,
  message: { success: false, error: 'Too many hint requests. Please wait a moment.' }
});

router.post('/', hintLimiter, async (req, res) => {
  const { assignmentId, userQuery, errorMessage } = req.body;

  if (!assignmentId) {
    return res.status(400).json({ success: false, error: 'assignmentId is required' });
  }

  try {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ success: false, error: 'Assignment not found' });

    const hint = await getHint({
      question: assignment.question,
      sampleTables: assignment.sampleTables,
      userQuery,
      errorMessage
    });

    res.json({ success: true, data: { hint } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
