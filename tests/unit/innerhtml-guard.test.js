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

const ROOT = path.resolve(__dirname, '../../src');
const DOC = path.resolve(__dirname, '../../docs/innerhtml-audit.md');

// 36 sites were audited on task4-innerhtml. Raising this number is a deliberate
// act: add the new site to docs/innerhtml-audit.md and bump it in the same PR.
const INNERHTML_BUDGET = 36;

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
  it('keeps the number of innerHTML sites within the audited budget', () => {
    const total = files.reduce((n, f) => n + (f.src.match(/\.innerHTML\b/g) || []).length, 0);
    expect(total, `innerHTML sites: ${total}. New one? Add it to docs/innerhtml-audit.md and raise INNERHTML_BUDGET.`).toBeLessThanOrEqual(INNERHTML_BUDGET);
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

  it('puts no unescaped value in href or src attributes', () => {
    for (const f of files) {
      const bad = f.src.match(/(?<![\w-])(?:href|src)="\$\{(?!esc\()/g);
      expect(bad, `${f.rel} interpolates a value into href/src without esc()`).toBeNull();
    }
  });
});
