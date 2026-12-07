// Guard for the innerHTML audit (docs/innerhtml-audit.md).
// The app renders everything by writing HTML strings into elements. That is fine
// as long as the rules in the audit hold, so this test fails when:
//   - a new innerHTML site appears without the budget being raised on purpose,
//   - a file that uses innerHTML is missing from the audit doc,
//   - a raw-HTML sink other than innerHTML shows up (insertAdjacentHTML etc.),
//   - an inline event handler or an unescaped href/src is built from a template.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { sites } from '../../scripts/list-innerhtml.mjs';

const ROOT = path.resolve(__dirname, '../../src');
const DOC = path.resolve(__dirname, '../../docs/innerhtml-audit.md');

// 36 sites were audited on task4-innerhtml, per file. Raising a number, or
// adding a file to this table, is a deliberate act: audit the new site in
// docs/innerhtml-audit.md and change this table in the same PR.
const BUDGET = {
  'src/core/actions.js': 2,
  'src/core/config.js': 4,
  'src/core/entries.js': 3,
  // 6 after the ui-defects merge added the loader hold while config/subscription load
  'src/core/render.js': 6,
  'src/core/ui-shell.js': 17,
  // the public جمعية page: fail() and paint(), both esc() everything they print
  'src/gm.js': 2,
  'src/main.js': 2,
  'src/views/lists.js': 1,
  'src/views/panels.js': 1,
};

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.js')) out.push(p);
  }
  return out;
}

const files = walk(ROOT).map((p) => ({ rel: path.relative(path.resolve(ROOT, '..'), p).replace(/\\/g, '/'), src: fs.readFileSync(p, 'utf8') }));

describe('innerHTML audit', () => {
  it('keeps every file inside its own innerHTML budget', () => {
    const counts = files.map((f) => [f.rel, (f.src.match(/\.innerHTML\b/g) || []).length]).filter(([, n]) => n > 0);
    for (const [rel, n] of counts) {
      expect(BUDGET[rel], `${rel} uses innerHTML (${n}) but is not in the budget table. Audit it and add it.`).toBeTypeOf('number');
      expect(n, `${rel}: ${n} innerHTML sites, budget ${BUDGET[rel]}. New one? Audit it in docs/innerhtml-audit.md and raise the budget.`).toBeLessThanOrEqual(BUDGET[rel]);
    }
    for (const rel of Object.keys(BUDGET)) {
      const f = counts.find(([r]) => r === rel);
      expect(f, `${rel} is in the budget table but no longer uses innerHTML. Drop it from the table.`).toBeTruthy();
    }
  });

  it('has every file that uses innerHTML listed in the audit doc', () => {
    const doc = fs.readFileSync(DOC, 'utf8');
    const users = files.filter((f) => /\.innerHTML\b/.test(f.src)).map((f) => path.basename(f.rel));
    expect(users.length).toBeGreaterThan(0);
    for (const name of users) expect(doc, `${name} uses innerHTML but is not in the audit doc`).toContain(name);
  });

  it('uses no raw-HTML sink other than innerHTML', () => {
    for (const f of files) {
      expect(f.src, `${f.rel} uses insertAdjacentHTML`).not.toMatch(/insertAdjacentHTML/);
      expect(f.src, `${f.rel} uses outerHTML`).not.toMatch(/\.outerHTML\s*=/);
      expect(f.src, `${f.rel} uses document.write`).not.toMatch(/document\.write/);
    }
  });

  it('builds no inline event handler from a template', () => {
    for (const f of files) {
      expect(f.src, `${f.rel} builds an inline handler from a template`).not.toMatch(/\son[a-z]+\s*=\s*"\$\{/);
      expect(f.src, `${f.rel} builds an inline handler from a template`).not.toMatch(/\son[a-z]+\s*=\s*'\$\{/);
    }
  });

  it('puts no unescaped value in href or src attributes, single or double quoted', () => {
    for (const f of files) {
      const dq = f.src.match(/(?<![\w-])(?:href|src)="\$\{(?!esc\()/g);
      const sq = f.src.match(/(?<![\w-])(?:href|src)='\$\{(?!esc\()/g);
      expect(dq, `${f.rel} interpolates a value into a double-quoted href/src without esc()`).toBeNull();
      expect(sq, `${f.rel} interpolates a value into a single-quoted href/src without esc()`).toBeNull();
    }
  });

  it('the inventory table in the doc matches the code exactly', () => {
    const doc = fs.readFileSync(DOC, 'utf8');
    const rows = doc.split('\n').filter((l) => /^\| `src\//.test(l));
    const want = sites().map((r) => `| \`${r.rel}\` | \`${r.fn}\` | ${r.kind} |`);
    expect(rows.length, 'run node scripts/list-innerhtml.mjs and paste the table').toBe(want.length);
    expect(rows).toEqual(want);
  });
});
