const fs = require('fs');
const path = require('path');
const { createPool } = require('./db');

async function runMigrations() {
  const pool = await createPool({ unpooled: true });
  const migrationsDir = path.resolve(__dirname, '../../migrations');
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const client = await pool.connect();
  try {
    await client.query(`
      create table if not exists schema_migrations (
        filename text primary key,
        applied_at timestamptz not null default now()
      );
    `);

    for (const file of files) {
      const existing = await client.query(
        'select 1 from schema_migrations where filename = $1',
        [file]
      );
      if (existing.rowCount > 0) {
        console.log(`⏭️  Skipping already applied migration: ${file}`);
        continue;
      }

      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      await client.query('begin');
      await client.query(sql);
      await client.query('insert into schema_migrations (filename) values ($1)', [file]);
      await client.query('commit');
      console.log(`✅ Applied migration: ${file}`);
    }
  } catch (err) {
    await client.query('rollback').catch(() => {});
    console.error('❌ Migration failed:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
