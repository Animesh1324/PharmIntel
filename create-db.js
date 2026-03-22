#!/usr/bin/env node
/**
 * PharmaIntel Database Initialization
 * Creates SQLite3 pharmaceutical database from schema
 */

import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';

const schemaPath = path.join(process.cwd(), 'pharma_schema.sql');
const dbPath = path.join(process.cwd(), 'pharma_unified.db');

try {
  // Read schema
  console.log('📖 Reading schema...');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  
  // Remove existing database if it exists
  if (fs.existsSync(dbPath)) {
    const backupPath = `${dbPath}.bak-${Date.now()}`;
    fs.copyFileSync(dbPath, backupPath);
    console.log(`💾 Backup created: ${backupPath}`);
    console.log('🗑️  Removing existing database...');
    fs.unlinkSync(dbPath);
  }
  
  // Create database connection
  console.log('🗄️  Creating database...');
  const db = new Database(dbPath);
  
  // Execute entire schema as one script
  console.log(`📝 Executing schema with all tables and indexes...`);
  
  try {
    db.exec(schema);
  } catch (err) {
    console.error('Failed to execute schema:', err.message);
    throw err;
  }
  
  // Verify tables
  const tables = db.prepare(
    `SELECT name FROM sqlite_master WHERE type='table' ORDER BY name`
  ).all();
  
  const indexes = db.prepare(
    `SELECT COUNT(*) as count FROM sqlite_master WHERE type='index'`
  ).get();
  
  console.log('\n✅ Database created successfully!');
  console.log(`📊 Tables created: ${tables.length}`);
  console.log(`📑 Indexes created: ${indexes.count}`);
  console.log(`\n📋 Table list:`);
  
  tables.forEach((table, idx) => {
    console.log(`   ${(idx + 1).toString().padStart(2)}. ${table.name}`);
  });
  
  console.log(`\n💾 Database file: ${dbPath}`);
  console.log(`✨ Ready for data import!\n`);
  
  db.close();
  process.exit(0);
  
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
