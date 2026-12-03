import { presetPeriod } from './period';

describe('presetPeriod', () => {
  const today = new Date(2027, 0, 15);

  it('covers the current month', () => {
    expect(presetPeriod('thisMonth', today)).toEqual({ from: '2027-01-01', to: '2027-01-31' });
  });

  it('goes back to the previous year in January', () => {
    expect(presetPeriod('lastMonth', today)).toEqual({ from: '2026-12-01', to: '2026-12-31' });
  });
});
