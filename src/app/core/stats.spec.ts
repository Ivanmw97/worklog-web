import { Entry } from './entry';
import {
  filterEntries,
  monthHours,
  projectHours,
  sumHours,
  weekStart,
  weeklySeries,
} from './stats';

const entry = (date: string | null, hours: number, project = 'Demo'): Entry => ({
  date,
  project,
  hours,
  description: '',
  commits: [],
  amount: null,
});

const entries = [entry('2026-01-04', 1), entry('2026-01-05', 2), entry(null, 4, 'Prueba')];

describe('stats', () => {
  it('starts weeks on Monday', () => {
    expect(weekStart('2026-01-04')).toBe('2025-12-29');
    expect(weekStart('2026-01-05')).toBe('2026-01-05');
  });

  it('counts undated rows only without a date filter', () => {
    expect(sumHours(filterEntries(entries, { project: '', from: '', to: '' }))).toBe(7);
    expect(sumHours(filterEntries(entries, { project: '', from: '2026-01-05', to: '' }))).toBe(2);
  });

  it('filters by project', () => {
    expect(filterEntries(entries, { project: 'Prueba', from: '', to: '' })).toHaveLength(1);
  });

  it('adds the hours of a month', () => {
    expect(monthHours(entries, '2026-01-05')).toBe(3);
  });

  it('builds consecutive weeks ending at the latest date', () => {
    expect(weeklySeries(entries, 3)).toEqual([
      { start: '2025-12-22', hours: 0 },
      { start: '2025-12-29', hours: 1 },
      { start: '2026-01-05', hours: 2 },
    ]);
  });

  it('returns no weeks without dates', () => {
    expect(weeklySeries([entry(null, 1)])).toEqual([]);
  });

  it('ranks projects and keeps their color when filtered', () => {
    const [first, second] = projectHours(entries, entries);

    expect([first.name, second.name]).toEqual(['Prueba', 'Demo']);
    expect(projectHours([entries[2]], entries)[0].color).toBe(first.color);
  });
});
