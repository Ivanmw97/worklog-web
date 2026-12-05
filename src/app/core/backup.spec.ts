import { createBackup, parseBackup } from './backup';
import { demoEntries } from './demo';
import { defaultOptions } from './report-options';

describe('backup', () => {
  it('restores what it saved', () => {
    const backup = parseBackup(
      createBackup(demoEntries, 20, { ...defaultOptions, issuer: 'Demo' }),
    );

    expect(backup.entries).toEqual(demoEntries);
    expect(backup.rate).toBe(20);
    expect(backup.options.issuer).toBe('Demo');
  });

  it('rejects files that are not a backup', () => {
    expect(() => parseBackup('{"entries":[]}')).toThrow();
    expect(() => parseBackup('{"app":"worklog-web","entries":[{}]}')).toThrow();
  });
});
