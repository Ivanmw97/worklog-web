import { Service, signal } from '@angular/core';
import { Entry } from './entry';

const KEY = 'entries';

@Service()
export class EntryStore {
  private readonly state = signal<Entry[]>(restore());
  readonly entries = this.state.asReadonly();

  replace(entries: Entry[]): void {
    this.state.set(entries);
    persist(entries);
  }

  clear(): void {
    this.replace([]);
  }
}

// Si el navegador bloquea o llena el almacenamiento, los datos siguen en memoria.
function persist(entries: Entry[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    return;
  }
}

function restore(): Entry[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? (saved as Entry[]) : [];
  } catch {
    return [];
  }
}
