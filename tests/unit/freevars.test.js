// Guard for the module split: a file that still references a helper that lives
// in another module throws ReferenceError only when the user hits that screen.
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
const root = process.cwd();

describe('module split', () => {
  it('has no unresolved identifiers in src/', () => {
    const out = execFileSync(process.execPath, ['scripts/check-freevars.mjs', 'src'], { cwd: root, encoding: 'utf8' });
    expect(out.trim()).toContain('clean');
  });
});
