import React, { useEffect, useState, useCallback } from 'react';
import { fetchAssignment, executeQuery } from '../services/api';
import { getSessionId } from '../services/session';
import SQLEditor from '../components/SQLEditor';
import ResultsPanel from '../components/ResultsPanel';
import SampleDataViewer from '../components/SampleDataViewer';
import HintPanel from '../components/HintPanel';

const MOBILE_TABS = [
  { id: 'question', label: '📋 Question' },
  { id: 'data', label: '🗄️ Data' },
  { id: 'editor', label: '✏️ Editor' },
  { id: 'hint', label: '💡 Hint' }
];

function DifficultyBadge({ difficulty }) {
  return <span className={`difficulty-badge difficulty-badge--${difficulty}`}>{difficulty}</span>;
}

function WorkspacePage({ assignmentId }) {
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [sql, setSql] = useState('-- Write your SQL query here\nSELECT ');
  const [queryResult, setQueryResult] = useState(null);
  const [queryError, setQueryError] = useState('');
  const [queryLoading, setQueryLoading] = useState(false);

  const [mobileTab, setMobileTab] = useState('editor');
  const sessionId = getSessionId();

  useEffect(() => {
    setLoading(true);
    fetchAssignment(assignmentId)
      .then(a => {
        setAssignment(a);
      })
      .catch(e => setError(e.response?.data?.error || 'Failed to load assignment'))
      .finally(() => setLoading(false));
  }, [assignmentId]);

  const handleExecute = useCallback(async () => {
    if (!sql.trim() || queryLoading) return;
    setQueryLoading(true);
    setQueryError('');
    setQueryResult(null);
    try {
      const result = await executeQuery(assignmentId, sql, sessionId);
      setQueryResult(result);
      setMobileTab('editor');
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Query failed';
      setQueryError(msg);
    } finally {
      setQueryLoading(false);
    }
  }, [sql, assignmentId, sessionId, queryLoading]);

  if (loading) {
    return (
      <div className="loading-spinner" style={{ marginTop: 60 }}>
        <div className="loading-spinner__ring" />
        <span>Loading assignment...</span>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert--error p-4">{error}</div>;
  }

  if (!assignment) return null;

  return (
    <div className="workspace">
      <div className="question-panel">
        <div className="question-panel__assignment-title">
          {assignment.title}
          <DifficultyBadge difficulty={assignment.difficulty} />
        </div>
        <p className="question-panel__question">{assignment.question}</p>
      </div>

      <div className="mobile-tabs">
        {MOBILE_TABS.map(tab => (
          <button
            key={tab.id}
            className={`mobile-tab ${mobileTab === tab.id ? 'mobile-tab--active' : ''}`}
            onClick={() => setMobileTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={`mobile-panel ${mobileTab === 'question' ? 'mobile-panel--active' : ''}`}>
        <div className="p-4">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 8 }}>
            {assignment.title}
          </h2>
          <DifficultyBadge difficulty={assignment.difficulty} />
          <p style={{ marginTop: 12, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 1.7 }}>
            {assignment.question}
          </p>
          <p style={{ marginTop: 8, color: 'var(--color-text-faint)', fontSize: 12 }}>
            {assignment.description}
          </p>
        </div>
      </div>

      <div className={`mobile-panel ${mobileTab === 'data' ? 'mobile-panel--active' : ''}`}>
        <SampleDataViewer sampleTables={assignment.sampleTables} />
      </div>

      <div className={`mobile-panel ${mobileTab === 'editor' ? 'mobile-panel--active' : ''}`} style={{ flexDirection: 'column' }}>
        <SQLEditor
          value={sql}
          onChange={setSql}
          onExecute={handleExecute}
          isLoading={queryLoading}
        />
        <ResultsPanel result={queryResult} error={queryError} isLoading={queryLoading} />
      </div>

      <div className={`mobile-panel ${mobileTab === 'hint' ? 'mobile-panel--active' : ''}`}>
        <HintPanel
          assignmentId={assignmentId}
          userQuery={sql}
          lastError={queryError}
        />
      </div>

      <div className="workspace__body">
        <div className="workspace__left">
          <div className="panel-header">
            <span className="panel-header__icon">🗄️</span>
            Sample Data
          </div>
          <SampleDataViewer sampleTables={assignment.sampleTables} />
        </div>

        <div className="workspace__center">
          <SQLEditor
            value={sql}
            onChange={setSql}
            onExecute={handleExecute}
            isLoading={queryLoading}
          />
          <ResultsPanel result={queryResult} error={queryError} isLoading={queryLoading} />
        </div>

        <div className="workspace__right">
          <HintPanel
            assignmentId={assignmentId}
            userQuery={sql}
            lastError={queryError}
          />
        </div>
      </div>
    </div>
  );
}

export default WorkspacePage;
