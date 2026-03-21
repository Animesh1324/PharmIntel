import Database from 'better-sqlite3';
import fs from 'fs';

const db = new Database('pharma_unified.db');
const schema = fs.readFileSync('pharma_schema_additions.sqlite', 'utf8');

try {
  console.log('Applying Gemini 3 Pro Schema Additions...');
  db.exec(schema);
  console.log('✅ Schema upgrades applied successfully.');
} catch (e) {
  if (e.message.includes('already exists')) {
    console.log('⚠️ Schema likely already applied (tables exist).');
  } else {
    console.error('❌ Schema application failed:', e);
  }
}
