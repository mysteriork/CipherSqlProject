import React from 'react';

function Header({ onLogoClick, showBack, onBack, assignmentTitle }) {
  return (
    <header className="header">
      <div className="header__logo" onClick={onLogoClick} role="button" tabIndex={0}>
        <span className="header__logo-text">CipherSQL</span>
      </div>

      {assignmentTitle && (
        <span className="text-muted text-sm" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 }}>
          {assignmentTitle}
        </span>
      )}

      <div className="header__spacer" />

      <nav className="header__nav">
        {showBack && (
          <button className="header__back-btn" onClick={onBack}>
            ← Assignments
          </button>
        )}
      </nav>
    </header>
  );
}

export default Header;
