import React from 'react';

function ResultsPanel({ result, error, isLoading }) {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="loading-spinner">
          <div className="loading-spinner__ring" />
          <span>Executing query...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="results-error">
          <span className="results-error__icon">⚠</span>
          <pre className="results-error__message">{error}</pre>
        </div>
      );
    }

    if (!result) {
      return (
        <div className="results-empty">
          <div className="results-empty__icon">⬡</div>
          <span>Write a SQL query and press Run</span>
        </div>
      );
    }

    if (!result.rows || result.rows.length === 0) {
      return (
        <div className="results-empty">
          <div className="results-empty__icon">📭</div>
          <span>Query executed — no rows returned</span>
        </div>
      );
    }

    return (
      <div className="table-wrapper" style={{ maxHeight: '100%' }}>
        <table className="data-table">
          <thead>
            <tr>
              {result.fields.map(field => (
                <th key={field}>{field}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row, i) => (
              <tr key={i}>
                {result.fields.map(field => (
                  <td key={field} className={row[field] === null ? 'null-val' : ''}>
                    {row[field] === null ? 'NULL' : String(row[field])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="results-panel">
      <div className="results-panel__header">
        <span className="results-panel__title">📊 Results</span>
        {result && !error && (
          <span className="results-success__count">
            {result.rowCount} row{result.rowCount !== 1 ? 's' : ''}
          </span>
        )}
        {error && <span className="text-danger text-xs">Error</span>}
      </div>
      <div className="results-panel__body">
        {renderContent()}
      </div>
    </div>
  );
}

export default ResultsPanel;
