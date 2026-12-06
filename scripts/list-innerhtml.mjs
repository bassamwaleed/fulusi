// Lists every innerHTML site in src/ with the function that owns it, as the table
// docs/innerhtml-audit.md carries. Run it after any change and paste the table:
//   node scripts/list-innerhtml.mjs
// The audit doc's numbers are meant to be regenerated, not typed by hand; the
// guard test (tests/unit/innerhtml-guard.test.js) compares the two.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

// fileURLToPath, not URL.pathname: the path can hold spaces, Arabic letters or a Windows drive
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');

// A line that starts a named function: a declaration, or a const/let assigned a
// function or arrow. Anchored at the line start so `const el = $('#x')` inside a
// template does not count as the owner.
const OWNER = /^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_$]+)|^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=\s*(?:async\s*)?(?:\(|[A-Za-z0-9_$]+\s*=>)/;

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.js')) out.push(p);
  }
  return out;
}

function depthAt(lines) {
  const out = [];
  let d = 0;
  for (const line of lines) {
    out.push(d);
    d += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
    if (d < 0) d = 0;
  }
  return out;
}

function ownerOf(lines, depths, idx) {
  const self = lines[idx].match(OWNER);          // a one-line function body
  if (self) return self[1] || self[2];
  const siteDepth = depths[idx];
  for (let i = idx; i >= 0; i--) {
    const m = lines[i].match(OWNER);
    if (m && depths[i] < siteDepth) return m[1] || m[2];
  }
  return '(top level)';
}

// One row per innerHTML occurrence, in file order.
export function sites(root = ROOT) {
  const rows = [];
  for (const file of walk(root).sort()) {
    const rel = path.relative(path.resolve(root, '..'), file).replace(/\\/g, '/');
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    const depths = depthAt(lines);
    lines.forEach((line, i) => {
      const hits = line.match(/\.innerHTML\b/g);
      if (!hits) return;
      const kind = /\.innerHTML\s*\+=/.test(line) ? 'إسناد (+=)' : /\.innerHTML\s*=/.test(line) ? 'إسناد' : 'قراءة';
      for (let n = 0; n < hits.length; n++) rows.push({ rel, fn: ownerOf(lines, depths, i), kind });
    });
  }
  return rows;
}

export function table(root = ROOT) {
  const rows = sites(root);
  const out = ['| الملف | الدالة | نوع الاستخدام |', '|---|---|---|'];
  for (const r of rows) out.push(`| \`${r.rel}\` | \`${r.fn}\` | ${r.kind} |`);
  const byFile = {};
  for (const r of rows) byFile[r.rel] = (byFile[r.rel] || 0) + 1;
  out.push('', `الإجمالي: ${rows.length} موضع في ${Object.keys(byFile).length} ملف`);
  for (const [rel, n] of Object.entries(byFile).sort()) out.push(`- \`${rel}\`: ${n}`);
  return out.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(table());
