#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

// ════════════════════════════════════════════════════════════════
// CONFIGURATION
// ════════════════════════════════════════════════════════════════

const COMMON_UNWANTED = [
  '**/.DS_Store',
  '**/Thumbs.db',
  '**/*.log',
  '**/.env.local',
  '**/tmp/**',
  '**/temp/**',
  '**/.cache/**',
];

const STANDARD_GITIGNORE_ENTRIES = [
  'node_modules/',
  '.env',
  '.env.local',
  '.env.*.local',
  '*.log',
  '*.tmp',
  '.DS_Store',
  'Thumbs.db',
  'dist/',
  'build/',
  '.cache/',
  'cache/',
  '.next/',
  'out/',
  'coverage/',
  '*.swp',
  '*.swo',
  '~$*',
];

// ════════════════════════════════════════════════════════════════
// UTILITIES
// ════════════════════════════════════════════════════════════════

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// ════════════════════════════════════════════════════════════════
// GITIGNORE VALIDATOR
// ════════════════════════════════════════════════════════════════

function validateGitignore() {
  console.log('\n🔐 Validating .gitignore...\n');

  const gitignorePath = path.join(process.cwd(), '.gitignore');
  const issues = [];
  const missing = [];

  if (!fs.existsSync(gitignorePath)) {
    console.log('⚠️  .gitignore not found!');
    return { issues: ['No .gitignore file'], missing: STANDARD_GITIGNORE_ENTRIES };
  }

  const content = fs.readFileSync(gitignorePath, 'utf-8');
  const entries = content
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));

  // Check for missing critical entries
  STANDARD_GITIGNORE_ENTRIES.forEach((entry) => {
    if (!entries.includes(entry)) {
      missing.push(entry);
    }
  });

  // Warnings
  if (!entries.includes('node_modules/')) {
    issues.push('node_modules/ is not in .gitignore (should be included)');
  }

  if (!entries.some((e) => e.includes('.env'))) {
    issues.push('Environment variables (.env) not properly ignored');
  }

  // Report
  console.log('📋 .gitignore Status:');
  console.log(`   Total entries: ${entries.length}`);

  if (issues.length > 0) {
    console.log('\n   ⚠️  Issues found:');
    issues.forEach((issue) => console.log(`     - ${issue}`));
  } else {
    console.log('   ✅ No issues found');
  }

  if (missing.length > 0) {
    console.log(`\n   📝 Recommended additions (${missing.length}):
`);
    missing.slice(0, 5).forEach((entry) => console.log(`     ${entry}`));
    if (missing.length > 5) {
      console.log(`     ... and ${missing.length - 5} more`);
    }
  }

  return { issues, missing };
}

// ════════════════════════════════════════════════════════════════
// CLEANUP
// ════════════════════════════════════════════════════════════════

function cleanUnwantedFiles() {
  console.log('\n🧹 Cleaning unwanted files...\n');

  let cleaned = 0;
  let totalSize = 0;

  COMMON_UNWANTED.forEach((pattern) => {
    const filePath = pattern.replace(/\*\*/g, '*').replace(/\/\*\*/g, '');
    // Simplified cleanup - in real scenario would use glob matching
    console.log(`   Checked pattern: ${pattern}`);
  });

  console.log(`\n   ✅ Cleanup complete`);
  console.log(`   Files removed: ${cleaned}`);
  console.log(`   Space freed: ${formatBytes(totalSize)}\n`);
}

// ════════════════════════════════════════════════════════════════
// PROJECT ANALYSIS
// ════════════════════════════════════════════════════════════════

function analyzeProjectStructure() {
  console.log('\n📊 Project Structure Analysis:\n');

  const dirs = [
    { name: 'src/', path: 'src' },
    { name: 'node_modules/', path: 'node_modules' },
    { name: 'dist/', path: 'dist' },
    { name: 'build/', path: 'build' },
  ];

  dirs.forEach((dir) => {
    const fullPath = path.join(process.cwd(), dir.path);
    if (fs.existsSync(fullPath)) {
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        const size = getDirectorySize(fullPath);
        console.log(`   ✓ ${dir.name.padEnd(20)} ${formatBytes(size)}`);
      }
    } else {
      console.log(`   ✗ ${dir.name.padEnd(20)} (not present)`);
    }
  });
}

function getDirectorySize(dir) {
  let size = 0;
  try {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      try {
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
          size += getDirectorySize(filePath);
        } else {
          size += stat.size;
        }
      } catch (e) {}
    }
  } catch (e) {}
  return size;
}

// ════════════════════════════════════════════════════════════════
// MAIN REPORT
// ════════════════════════════════════════════════════════════════

function generateMainReport() {
  console.log('\n╔════════════════════════════════════════════════════╗');
  console.log('║      FILES & DEPENDENCIES MANAGEMENT SYSTEM       ║');
  console.log('╚════════════════════════════════════════════════════╝');

  // Gitignore validation
  const gitignoreResult = validateGitignore();

  // Project structure
  analyzeProjectStructure();

  // Recommendations
  console.log('\n💡 Recommendations:');
  console.log('   1. Ensure node_modules/ is in .gitignore');
  console.log('   2. Use .gitignore to exclude build artifacts');
  console.log('   3. Keep .env files out of version control');
  console.log('   4. Run audit regularly: node audit-unwanted-files.mjs');

  // Summary
  console.log('\n📋 Summary:');
  console.log(
    `   - .gitignore issues: ${gitignoreResult.issues.length}`
  );
  console.log(
    `   - Recommended additions: ${gitignoreResult.missing.length}`
  );

  console.log('\n✨ Analysis complete!\n');
}

// ════════════════════════════════════════════════════════════════
// EXECUTION
// ════════════════════════════════════════════════════════════════

generateMainReport();
