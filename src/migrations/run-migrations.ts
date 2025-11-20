import pool from '../config/database';
import fs from 'fs';
import path from 'path';

const runMigrations = async () => {
  const client = await pool.connect();
  
  try {
    const migrationPath = path.resolve(process.cwd(), 'migrations/001_create_tables.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await client.query('BEGIN');
    await client.query(migrationSQL);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
};

runMigrations();
