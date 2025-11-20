import pool from '../config/database';
import fs from 'fs';
import path from 'path';

const runMigrations = async () => {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Running migrations...');
    
    // Read migration file - resolve from project root
    const migrationPath = path.resolve(process.cwd(), 'migrations/001_create_tables.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    // Execute migration
    await client.query('BEGIN');
    await client.query(migrationSQL);
    await client.query('COMMIT');
    
    console.log('✅ Migrations completed successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
};

runMigrations();

