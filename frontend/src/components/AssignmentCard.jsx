import React from 'react';

function DifficultyBadge({ difficulty }) {
  return (
    <span className={`difficulty-badge difficulty-badge--${difficulty}`}>
      {difficulty}
    </span>
  );
}

function AssignmentCard({ assignment, onClick }) {
  const tableCount = assignment.sampleTables?.length || 0;

  return (
    <div className="assignment-card animate-fade-in" onClick={() => onClick(assignment._id)}>
      <div className="assignment-card__header">
        <h3 className="assignment-card__title">{assignment.title}</h3>
        <DifficultyBadge difficulty={assignment.difficulty} />
      </div>

      <p className="assignment-card__description">{assignment.description}</p>

      <div className="assignment-card__meta">
        <span className="assignment-card__tables">
          🗄️ {tableCount} table{tableCount !== 1 ? 's' : ''}
        </span>
        <span className="assignment-card__arrow">›</span>
      </div>
    </div>
  );
}

export default AssignmentCard;
