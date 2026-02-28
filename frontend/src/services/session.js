export function getSessionId() {
  let sessionId = localStorage.getItem('css_session_id');
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('css_session_id', sessionId);
  }
  return sessionId;
}
