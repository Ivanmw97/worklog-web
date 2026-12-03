import { Entry } from './entry';
import { ReportOptions, defaultOptions } from './report-options';

export interface Backup {
  app: 'worklog-web';
  entries: Entry[];
  rate: number;
  options: ReportOptions;
}

export function createBackup(entries: Entry[], rate: number, options: ReportOptions): string {
  const backup: Backup = { app: 'worklog-web', entries, rate, options };
  return JSON.stringify(backup, null, 2);
}

export function parseBackup(text: string): Backup {
  const data = JSON.parse(text) as Partial<Backup> | null;
  if (data?.app !== 'worklog-web' || !Array.isArray(data.entries) || !data.entries.every(isEntry)) {
    throw new Error('Invalid backup');
  }
  return {
    app: data.app,
    entries: data.entries,
    rate: Math.max(0, Number(data.rate) || 0),
    options: pickOptions(data.options),
  };
}

function isEntry(value: unknown): value is Entry {
  const e = value as Partial<Entry> | null;
  return (
    !!e &&
    (e.date === null || typeof e.date === 'string') &&
    typeof e.project === 'string' &&
    typeof e.description === 'string' &&
    Array.isArray(e.commits) &&
    e.commits.every((commit) => typeof commit === 'string') &&
    Number.isFinite(e.hours) &&
    (e.amount === null || Number.isFinite(e.amount))
  );
}

// Solo se aceptan claves conocidas y del mismo tipo que el valor por defecto.
function pickOptions(value: unknown): ReportOptions {
  const source = (value ?? {}) as Record<string, unknown>;
  const valid = Object.entries(defaultOptions).map(([name, fallback]) => [
    name,
    typeof source[name] === typeof fallback ? source[name] : fallback,
  ]);
  return Object.fromEntries(valid) as ReportOptions;
}
