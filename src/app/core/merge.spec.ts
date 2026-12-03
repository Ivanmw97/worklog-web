import { demoEntries } from './demo';
import { mergeEntries } from './merge';

describe('mergeEntries', () => {
  const [first, second] = demoEntries;

  it('adds only the entries that are missing', () => {
    expect(mergeEntries([first], [first, second])).toEqual([first, second]);
  });

  it('keeps repeated rows from the same file', () => {
    expect(mergeEntries([first], [first, first])).toEqual([first, first]);
  });
});
