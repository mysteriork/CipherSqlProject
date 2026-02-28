import React, { useState } from 'react';
import { getHint } from '../services/api';

function HintPanel({ assignmentId, userQuery, lastError }) {
  const [hint, setHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function fetchHint() {
    setLoading(true);
    setError('');
    try {
      const h = await getHint(assignmentId, userQuery, lastError);
      setHint(h);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to get hint');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="hint-panel">
      <div className="panel-header">
        <span className="panel-header__icon">💡</span>
        AI Hint
      </div>

      {!hint && !loading && (
        <div className="hint-cta">
          <p className="hint-cta__description">
            Stuck? Get a contextual hint based on your current query.
            <br />
            <span className="text-faint text-xs">Hints guide you — they won't reveal the answer.</span>
          </p>
          <button
            className="btn btn--accent btn--lg"
            onClick={fetchHint}
          >
            💡 Get Hint
          </button>
        </div>
      )}

      {loading && (
        <div className="loading-spinner">
          <div className="loading-spinner__ring" />
          <span>Thinking...</span>
        </div>
      )}

      {hint && !loading && (
        <div className="hint-box animate-fade-in">
          <div className="hint-box__header">
            <div className="hint-box__icon">💡</div>
            <span className="hint-box__label">Hint</span>
          </div>
          <p className="hint-box__text">{hint}</p>
          <div style={{ marginTop: 16 }}>
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => { setHint(''); }}
            >
              Clear
            </button>
            <button
              className={`btn btn--accent btn--sm ${loading ? 'btn--loading' : ''}`}
              onClick={fetchHint}
              disabled={loading}
              style={{ marginLeft: 8 }}
            >
              Another hint
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert--error mt-4">
          ⚠ {error}
        </div>
      )}
    </div>
  );
}

export default HintPanel;
