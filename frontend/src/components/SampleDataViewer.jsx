import React, { useState } from 'react';

function DataTable({ columns, rows }) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.columnName}>
                {col.columnName}
                <span className="col-type">{col.dataType}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {columns.map(col => (
                <td
                  key={col.columnName}
                  className={row[col.columnName] === null || row[col.columnName] === undefined ? 'null-val' : ''}
                >
                  {row[col.columnName] === null || row[col.columnName] === undefined
                    ? 'NULL'
                    : String(row[col.columnName])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SampleDataViewer({ sampleTables }) {
  if (!sampleTables || sampleTables.length === 0) {
    return (
      <div className="data-viewer">
        <div className="empty-state">
          <div className="empty-state__icon">📋</div>
          <p className="text-muted text-sm">No sample tables available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="data-viewer">
      {sampleTables.map(table => (
        <div key={table.tableName} className="data-viewer__table-section">
          <div className="data-viewer__table-name">
            {table.tableName}
            <span className="text-faint text-xs">({table.rows?.length || 0} rows)</span>
          </div>
          <DataTable columns={table.columns} rows={table.rows || []} />
        </div>
      ))}
    </div>
  );
}

export default SampleDataViewer;
