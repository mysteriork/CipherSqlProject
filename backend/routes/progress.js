const express = require('express');
const router = express.Router();
const UserProgress = require('../models/UserProgress');

router.get('/:sessionId', async (req, res) => {
  try {
    const progress = await UserProgress.find({ sessionId: req.params.sessionId })
      .populate('assignmentId', 'title difficulty');
    res.json({ success: true, data: progress });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


router.get('/:sessionId/:assignmentId', async (req, res) => {
  try {
    const progress = await UserProgress.findOne({
      sessionId: req.params.sessionId,
      assignmentId: req.params.assignmentId
    });
    res.json({ success: true, data: progress });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
