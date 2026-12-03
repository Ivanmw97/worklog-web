import { TestBed } from '@angular/core/testing';
import { Entry } from './entry';
import { EntryStore } from './entry-store';

const entry: Entry = {
  date: '2026-01-05',
  project: 'Demo',
  description: 'Trabajo',
  commits: [],
  hours: 1,
  amount: null,
};

describe('EntryStore', () => {
  beforeEach(() => localStorage.clear());

  it('replaces the previous entries and restores them', () => {
    const store = TestBed.inject(EntryStore);
    store.replace([entry]);
    store.replace([{ ...entry, hours: 2 }]);

    TestBed.resetTestingModule();

    expect(TestBed.inject(EntryStore).entries()).toEqual([{ ...entry, hours: 2 }]);
  });

  it('clears the entries', () => {
    const store = TestBed.inject(EntryStore);
    store.replace([entry]);
    store.clear();

    expect(store.entries()).toEqual([]);
  });
});
