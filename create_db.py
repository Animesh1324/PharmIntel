#!/usr/bin/env python3
"""
PharmaIntel Database Initialization Script
Creates SQLite3 pharmaceutical database from schema
"""

import sqlite3
import sys

def create_database():
    """Create and initialize the pharmaceutical database"""
    
    try:
        # Read schema
        with open('pharma_schema.sql', 'r') as f:
            schema = f.read()
        
        # Create database
        conn = sqlite3.connect('pharma_unified.db')
        cursor = conn.cursor()
        
        # Execute schema
        cursor.executescript(schema)
        conn.commit()
        
        # Verify
        cursor.execute("SELECT COUNT(*) FROM sqlite_master WHERE type='table'")
        table_count = cursor.fetchone()[0]
        
        print(f'✓ Database created successfully')
        print(f'✓ Tables created: {table_count}')
        print()
        
        # List all tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
        tables = cursor.fetchall()
        
        print('Tables created:')
        for i, (table_name,) in enumerate(tables, 1):
            print(f'  {i}. {table_name}')
        
        # Show schema statistics
        cursor.execute("SELECT COUNT(*) FROM sqlite_master WHERE type='index'")
        index_count = cursor.fetchone()[0]
        print(f'\n✓ Indexes created: {index_count}')
        print(f'✓ Database file: pharma_unified.db')
        
        conn.close()
        return 0
        
    except Exception as e:
        print(f'✗ Error: {str(e)}', file=sys.stderr)
        return 1

if __name__ == '__main__':
    sys.exit(create_database())
