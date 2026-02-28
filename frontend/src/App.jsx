import React, { useState } from 'react';
import './styles/main.css';
import Header from './components/Header';
import AssignmentsPage from './pages/AssignmentsPage';
import WorkspacePage from './pages/WorkspacePage';

function App() {
  const [currentPage, setCurrentPage] = useState('assignments'); // 'assignments' | 'workspace'
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const [selectedTitle, setSelectedTitle] = useState('');

  function handleSelectAssignment(id) {
    setSelectedAssignmentId(id);
    setCurrentPage('workspace');
  }

  function handleBack() {
    setCurrentPage('assignments');
    setSelectedAssignmentId(null);
    setSelectedTitle('');
  }

  return (
    <div className="app">
      <Header
        onLogoClick={handleBack}
        showBack={currentPage === 'workspace'}
        onBack={handleBack}
        assignmentTitle={currentPage === 'workspace' ? selectedTitle : ''}
      />

      {currentPage === 'assignments' && (
        <AssignmentsPage onSelect={handleSelectAssignment} />
      )}

      {currentPage === 'workspace' && selectedAssignmentId && (
        <WorkspacePage assignmentId={selectedAssignmentId} />
      )}
    </div>
  );
}

export default App;
