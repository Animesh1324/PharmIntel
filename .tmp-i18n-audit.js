const fs = require('fs');
const path = require('path');
const root = 'c:/Users/mishr/PharmaIntel';
const en = JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/locales/en.json'), 'utf8'));
function flatten(obj, prefix = '', out = new Set()) {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out);
    else out.add(key);
  }
  return out;
}
const enKeys = flatten(en);
const exts = new Set(['.ts', '.tsx', '.js', '.jsx']);
const files = [];
function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === '.git') continue;
    const fp = path.join(dir, name);
    const st = fs.statSync(fp);
    if (st.isDirectory()) walk(fp);
    else if (exts.has(path.extname(fp))) files.push(fp);
  }
}
walk(path.join(root, 'src'));
const keyRe = /\bt\(\s*['\"]([^'\"]+)['\"]/g;
const missing = new Map();
for (const file of files) {
  const txt = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = keyRe.exec(txt))) {
    const key = m[1];
    if (!key.includes('{{') && !enKeys.has(key)) {
      if (!missing.has(key)) missing.set(key, new Set());
      missing.get(key).add(path.relative(root, file).replace(/\\/g, '/'));
    }
  }
}
const entries = [...missing.entries()].sort((a, b) => a[0].localeCompare(b[0]));
console.log('MISSING_KEYS_COUNT', entries.length);
for (const [k, set] of entries.slice(0, 250)) {
  console.log(`${k} => ${[...set].slice(0, 4).join(', ')}`);
}
