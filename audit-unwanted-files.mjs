#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import os from 'os';

// ════════════════════════════════════════════════════════════════
// CONFIGURATION
// ════════════════════════════════════════════════════════════════

const UNWANTED_PATTERNS = [
  // Cache files
  '**/.cache/**',
  '**/cache/**',
  '**/.DS_Store',
  '**/Thumbs.db',
  
  // Editor files
  '**/.vscode/settings.json',
  '**/.idea/**',
  '**/*.swp',
  '**/*.swo',
  '**/~$*',
  
  // Build/Dist (if not needed)
  '**/dist/**',
  '**/build/**',
  '**/.next/**',
  '**/out/**',
  
  // Logs
  '**/*.log',
  '**/logs/**',
  '**/npm-debug.log*',
  
  // Environment
  '**/.env.local',
  '**/.env.*.local',
  
  // Temporary
  '**/tmp/**',
  '**/temp/**',
  '**/*.tmp',
  
  // OS files
  '**/.Spotlight-V100',
  '**/.Trashes',
  '**/ehthumbs.db',
  
  // Dependencies (separate check)
  '**/node_modules/**',
];

const LARGE_FILE_THRESHOLD = 50 * 1024 * 1024; // 50MB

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

function isMatch(filePath, patterns) {
  return patterns.some(pattern => {
    const regex = patternToRegex(pattern);
    return regex.test(filePath);
  });
}

function patternToRegex(pattern) {
  const escaped = pattern
    .replace(/\./g, '\\.')
    .replace(/\*/g, '[^/]*')
    .replace(/\*\*/g, '.*');
  return new RegExp(`(^|/)${escaped}(/|$)`);
}

function walkDirectory(dir, callback, depth = 0, maxDepth = 20) {
  if (depth > maxDepth) return;

  try {
    const files = fs.readdirSync(dir);

    for (const file of files) {
      // Skip node_modules unless specifically checking
      if (file === 'node_modules' && depth === 0) continue;

      const filePath = path.join(dir, file);
      const relationPath = path.relative(process.cwd(), filePath);

      try {
        const stat = fs.statSync(filePath);
        callback(filePath, relationPath, stat);

        if (stat.isDirectory() && !file.startsWith('.')) {
          walkDirectory(filePath, callback, depth + 1, maxDepth);
        }
      } catch (e) {
        // Skip files we can't read
      }
    }
  } catch (e) {
    // Skip directories we can't read
  }
}

// ════════════════════════════════════════════════════════════════
// AUDIT FUNCTIONS
// ════════════════════════════════════════════════════════════════

function auditUnwantedFiles() {
  console.log('\n🔍 Auditing for unwanted files...\n');

  const results = {
    unwantedFiles: [],
    largeFiles: [],
    nodeModules: null,
    cacheDirectories: [],
  };

  // Check for unwanted files
  walkDirectory(process.cwd(), (filePath, relPath, stat) => {
    if (stat.isFile() && isMatch(relPath, UNWANTED_PATTERNS)) {
      results.unwantedFiles.push({
        path: relPath,
        size: stat.size,
        type: identifyFileType(relPath),
      });
    }

    // Check for large files
    if (stat.isFile() && stat.size > LARGE_FILE_THRESHOLD) {
      results.largeFiles.push({
        path: relPath,
        size: stat.size,
      });
    }

    // Check for cache directories
    if (
      stat.isDirectory() &&
      (relPath.includes('cache') || relPath.includes('.cache'))
    ) {
      results.cacheDirectories.push(relPath);
    }
  });

  // Check node_modules separately
  const nodeModulesPath = path.join(process.cwd(), 'node_modules');
  if (fs.existsSync(nodeModulesPath)) {
    try {
      const stat = fs.statSync(nodeModulesPath);
      const size = getDirectorySize(nodeModulesPath);
      results.nodeModules = {
        path: 'node_modules',
        size,
      };
    } catch (e) {
      // Skip if can't read
    }
  }

  return results;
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
      } catch (e) {
        // Skip
      }
    }
  } catch (e) {
    // Skip
  }
  return size;
}

function identifyFileType(filePath) {
  const name = path.basename(filePath);
  const ext = path.extname(filePath);

  if (name === '.DS_Store') return 'macOS system file';
  if (name === 'Thumbs.db') return 'Windows cache file';
  if (ext === '.log') return 'log file';
  if (ext === '.tmp') return 'temporary file';
  if (name.includes('debug')) return 'debug file';
  if (name.includes('cache')) return 'cache file';

  return 'other';
}

// ════════════════════════════════════════════════════════════════
// REPORTING
// ════════════════════════════════════════════════════════════════

function generateReport(results) {
  console.log('╔════════════════════════════════════════════════════╗');
  console.log('║         UNWANTED FILES AUDIT REPORT               ║');
  console.log('╚════════════════════════════════════════════════════╝\n');

  // Unwanted files summary
  console.log(`📋 Unwanted Files: ${results.unwantedFiles.length}`);
  if (results.unwantedFiles.length > 0) {
    let totalSize = 0;
    const byType = {};

    results.unwantedFiles.forEach((file) => {
      totalSize += file.size;
      byType[file.type] = (byType[file.type] || 0) + 1;
    });

    console.log(`   Total size: ${formatBytes(totalSize)}`);
    console.log('   By type:');
    Object.entries(byType).forEach(([type, count]) => {
      console.log(`     - ${type}: ${count}`);
    });

    console.log('\n   Files:');
    results.unwantedFiles.slice(0, 10).forEach((file) => {
      console.log(`     - ${file.path} (${formatBytes(file.size)})`);
    });

    if (results.unwantedFiles.length > 10) {
      console.log(`     ... and ${results.unwantedFiles.length - 10} more`);
    }
  } else {
    console.log('   ✅ None found');
  }

  // Large files
  console.log(`\n📦 Large Files (>${formatBytes(LARGE_FILE_THRESHOLD)}): ${results.largeFiles.length}`);
  if (results.largeFiles.length > 0) {
    results.largeFiles.slice(0, 10).forEach((file) => {
      console.log(`   - ${file.path} (${formatBytes(file.size)})`);
    });

    if (results.largeFiles.length > 10) {
      console.log(`   ... and ${results.largeFiles.length - 10} more`);
    }
  } else {
    console.log('   ✅ None found');
  }

  // node_modules
  console.log('\n📁 node_modules:');
  if (results.nodeModules) {
    console.log(`   Size: ${formatBytes(results.nodeModules.size)}`);
    console.log(
      `   ⚠️  Recommendation: Consider if this can be excluded from backups/VCS`
    );
  } else {
    console.log('   ✅ Not present');
  }

  // Cache directories
  console.log(
    `\n🗑️  Cache Directories: ${results.cacheDirectories.length}`
  );
  if (results.cacheDirectories.length > 0) {
    results.cacheDirectories.slice(0, 10).forEach((dir) => {
      console.log(`   - ${dir}`);
    });

    if (results.cacheDirectories.length > 10) {
      console.log(
        `   ... and ${results.cacheDirectories.length - 10} more`
      );
    }
  } else {
    console.log('   ✅ None found');
  }

  // Recommendations
  console.log('\n💡 Recommendations:');
  console.log('   1. Add unwanted files to .gitignore');
  console.log('   2. Review large files for necessity');
  console.log('   3. Clean cache directories regularly');
  console.log('   4. Check .gitignore compliance\n');
}

function generateGitignoreRecommendations(results) {
  console.log('📝 Suggested .gitignore entries:\n');

  const types = new Set();
  results.unwantedFiles.forEach((file) => {
    types.add(file.type);
  });

  const suggestions = [];

  if (results.unwantedFiles.some((f) => f.path.includes('.DS_Store'))) {
    suggestions.push('.DS_Store');
  }

  if (results.unwantedFiles.some((f) => f.path.includes('Thumbs.db'))) {
    suggestions.push('Thumbs.db');
  }

  if (results.unwantedFiles.some((f) => f.path.includes('.log'))) {
    suggestions.push('*.log');
  }

  if (results.nodeModules) {
    suggestions.push('node_modules/');
  }

  if (results.cacheDirectories.length > 0) {
    suggestions.push('.cache/');
    suggestions.push('cache/');
  }

  suggestions.forEach((s) => console.log(`   ${s}`));
  console.log('');
}

// ════════════════════════════════════════════════════════════════
// MAIN
// ════════════════════════════════════════════════════════════════

const results = auditUnwantedFiles();
generateReport(results);

if (results.unwantedFiles.length > 0) {
  generateGitignoreRecommendations(results);
}

console.log('✨ Audit complete!\n');
