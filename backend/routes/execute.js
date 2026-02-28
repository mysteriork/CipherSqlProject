const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const UserProgress = require('../models/UserProgress');
const { setupWorkspace, executeQuery } = require('../services/postgresService');

const workspaceCache = new Map();

async function getOrCreateWorkspace(assignment) {
  const id = assignment._id.toString();
  if (workspaceCache.has(id)) return workspaceCache.get(id);

  const schemaName = await setupWorkspace(`asgn_${id}`, assignment.sampleTables);
  workspaceCache.set(id, schemaName);
  return schemaName;
}

router.post('/', async (req, res) => {
  const { assignmentId, sql, sessionId } = req.body;

  if (!assignmentId || !sql) {
    return res.status(400).json({ success: false, error: 'assignmentId and sql are required' });
  }

  try {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ success: false, error: 'Assignment not found' });

    const schema = await getOrCreateWorkspace(assignment);
    const result = await executeQuery(schema, sql);

    
    if (sessionId) {
      UserProgress.findOneAndUpdate(
        { sessionId, assignmentId },
        { sqlQuery: sql, lastAttempt: new Date(), $inc: { attemptCount: 1 } },
        { upsert: true, new: true }
      ).catch(() => {});
    }

    res.json({ success: true, data: { rows: result.rows, fields: result.fields, rowCount: result.rowCount } });
  } catch (err) {

    const message = err.message || err.detail || err.code || 'Unknown database error';
    console.error('[execute] Full error:', { code: err.code, message: err.message, detail: err.detail });
    res.status(400).json({ success: false, error: message });
  }
});

module.exports = router;