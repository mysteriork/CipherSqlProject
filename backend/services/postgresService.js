const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PG_HOST || 'localhost',
  port: parseInt(process.env.PG_PORT) || 5432,
  database: process.env.PG_DATABASE,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

// Test connection on startup and log exact error
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ PostgreSQL connection failed!');
    console.error('   Code   :', err.code);
    console.error('   Detail :', err.detail || err.message);
    console.error('   Host   :', process.env.PG_HOST);
    console.error('   Port   :', process.env.PG_PORT);
    console.error('   DB     :', process.env.PG_DATABASE);
    console.error('   User   :', process.env.PG_USER);
  } else {
    console.log('✅ PostgreSQL connected successfully');
    release();
  }
});

const BLOCKED_PATTERNS = [
  /\bdrop\s+schema\b/i,
  /\bdrop\s+database\b/i,
  /\bpg_catalog\b/i,
  /\bpg_sleep\b/i,
  /\bpg_read_file\b/i,
  /\bcopy\s+\S+\s+from\b/i
];

const ALLOWED_STATEMENTS = /^\s*(select|with)\s/i;

function validateQuery(sql) {
  if (!ALLOWED_STATEMENTS.test(sql)) {
    throw new Error('Only SELECT queries are allowed in this sandbox.');
  }
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(sql)) {
      throw new Error('Query contains disallowed operations.');
    }
  }
}

async function setupWorkspace(workspaceId, sampleTables) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const schema = `workspace_${workspaceId}`;

    await client.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);

    for (const table of sampleTables) {
      const { tableName, columns, rows } = table;

      await client.query(`DROP TABLE IF EXISTS "${schema}"."${tableName}"`);

      const colDefs = columns.map(c => `"${c.columnName}" ${c.dataType}`).join(', ');
      await client.query(`CREATE TABLE "${schema}"."${tableName}" (${colDefs})`);

      if (rows && rows.length > 0) {
        for (const row of rows) {
          const colNames = columns.map(c => `"${c.columnName}"`).join(', ');
          const values = columns.map(c => row[c.columnName]);
          const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
          await client.query(
            `INSERT INTO "${schema}"."${tableName}" (${colNames}) VALUES (${placeholders})`,
            values
          );
        }
      }
    }

    await client.query('COMMIT');
    return schema;
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ setupWorkspace error:', err.code, err.message);
    throw err;
  } finally {
    client.release();
  }
}

async function executeQuery(schema, sql) {
  validateQuery(sql);

  const client = await pool.connect();
  try {
    await client.query(`SET search_path TO "${schema}", public`);
    await client.query('SET statement_timeout = 5000');

    const result = await client.query(sql);
    return {
      rows: result.rows,
      fields: result.fields.map(f => f.name),
      rowCount: result.rows.length
    };
  } catch (err) {
    console.error('❌ executeQuery error:', err.code, err.message);
    throw err;
  } finally {
    client.release();
  }
}

async function dropWorkspace(schemaName) {
  await pool.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
}

module.exports = { setupWorkspace, executeQuery, dropWorkspace, pool };