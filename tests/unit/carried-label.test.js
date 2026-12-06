// The manager's decision (C): the "carried balance" line is the net result of past months,
// which is not the wallet total. Both numbers are shown, and the money math is untouched.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(process.cwd(), 'src/core');
const entries = fs.readFileSync(path.join(SRC, 'entries.js'), 'utf8');
const reports = fs.readFileSync(path.join(SRC, 'reports.js'), 'utf8');

describe('the carried balance line', () => {
  it('no longer calls itself a balance', () => {
    expect(entries).not.toContain('رصيد مرحّل من الشهور');
    expect(reports).not.toContain("['رصيد مرحّل'");
  });

  it('names the past-months result and shows the wallet total next to it', () => {
    expect(entries).toContain('نتيجة الشهور اللي فاتت');
    expect(entries).toContain('فلوسك في المحافظ');
    expect(reports).toContain('فلوسك في المحافظ');
  });

  it('leaves the money math alone: left is still total + open - spent - saved', () => {
    const actions = fs.readFileSync(path.join(SRC, 'actions.js'), 'utf8');
    expect(actions).toContain('left: total + open - spent - sv');
  });
});
