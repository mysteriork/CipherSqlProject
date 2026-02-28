import React, { useRef } from 'react';
import Editor from '@monaco-editor/react';

function SQLEditor({ value, onChange, onExecute, isLoading }) {
  const editorRef = useRef(null);

  function handleEditorDidMount(editor, monaco) {
    editorRef.current = editor;

    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => { onExecute(); }
    );

    monaco.languages.registerCompletionItemProvider('sql', {
      provideCompletionItems: (model, position) => {
        const keywords = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER JOIN', 'LEFT JOIN',
          'RIGHT JOIN', 'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET',
          'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE TABLE',
          'ALTER TABLE', 'DROP TABLE', 'AS', 'DISTINCT', 'COUNT', 'SUM', 'AVG',
          'MAX', 'MIN', 'AND', 'OR', 'NOT', 'IN', 'BETWEEN', 'LIKE', 'IS NULL',
          'IS NOT NULL', 'ASC', 'DESC', 'WITH'];

        return {
          suggestions: keywords.map(kw => ({
            label: kw,
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: kw,
            range: {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn: position.column,
              endColumn: position.column
            }
          }))
        };
      }
    });
  }

  return (
    <div className="editor-panel">
      <div className="editor-panel__toolbar">
        <span className="editor-panel__label">📝 SQL Editor</span>
        <button
          className={`btn btn--ghost btn--sm`}
          onClick={() => onChange('')}
          title="Clear editor"
        >
          Clear
        </button>
      </div>

      <div className="editor-panel__editor" style={{ minHeight: '220px', flex: 1 }}>
        <Editor
          height="100%"
          defaultLanguage="sql"
          value={value}
          onChange={v => onChange(v || '')}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            lineNumbers: 'on',
            wordWrap: 'on',
            padding: { top: 12, bottom: 12 },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            renderLineHighlight: 'gutter',
            scrollbar: { verticalScrollbarSize: 4, horizontalScrollbarSize: 4 }
          }}
        />
      </div>

      <div className="action-bar">
        <button
          className={`btn btn--primary btn--lg ${isLoading ? 'btn--loading' : ''}`}
          onClick={onExecute}
          disabled={isLoading || !value?.trim()}
        >
          {!isLoading && '▶'} Run Query
        </button>
        <span className="action-bar__shortcut">
          <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to run
        </span>
      </div>
    </div>
  );
}

export default SQLEditor;
