import { Entry } from '../../core/entry';
import { buildReport, formatHours } from './report-model';

const entry = (date: string, description: string, hours: number): Entry => ({
  date,
  description,
  hours,
  project: 'Demo',
  commits: [],
  amount: null,
});

const entries = [entry('2026-01-06', 'Diseño: dos', 1.25), entry('2026-01-05', 'Diseño: uno', 1)];

describe('report', () => {
  it('sorts by date and adds tax', () => {
    const report = buildReport(entries, 'entries', 35, 7);

    expect(report.lines[0].date).toBe('2026-01-05');
    expect([report.subtotal, report.tax, report.total]).toEqual([78.75, 5.51, 84.26]);
  });

  it('groups by activity', () => {
    const report = buildReport(entries, 'activities', 0, 7);

    expect(report.lines).toHaveLength(1);
    expect(report.hours).toBe(2.25);
    expect(report.total).toBeNull();
  });

  it('formats hours like Worklog', () => {
    expect([formatHours(0.75), formatHours(2), formatHours(1.5)]).toEqual([
      '45 min',
      '2 h',
      '1 h 30 min',
    ]);
  });
});
