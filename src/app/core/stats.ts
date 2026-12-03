import { Entry } from './entry';

export interface Filters {
  project: string;
  from: string;
  to: string;
}

export interface WeekHours {
  start: string;
  hours: number;
}

export interface ProjectHours {
  name: string;
  hours: number;
  color: string;
}

const SERIES_COLORS = 6;

// El color depende de todos los proyectos para que no cambie al filtrar.
export function projectColor(all: Entry[], project: string): string {
  const names = [...new Set(all.map((entry) => entry.project))].sort();
  return `var(--series-${(Math.max(0, names.indexOf(project)) % SERIES_COLORS) + 1})`;
}

export function projectHours(entries: Entry[], all: Entry[]): ProjectHours[] {
  const names = [...new Set(entries.map((entry) => entry.project))];
  return names
    .map((name) => ({
      name,
      hours: sumHours(entries.filter((entry) => entry.project === name)),
      color: projectColor(all, name),
    }))
    .sort((a, b) => b.hours - a.hours);
}

export function filterEntries(entries: Entry[], { project, from, to }: Filters): Entry[] {
  return entries.filter((entry) => {
    if (project && entry.project !== project) {
      return false;
    }
    if (!from && !to) {
      return true;
    }
    return entry.date !== null && (!from || entry.date >= from) && (!to || entry.date <= to);
  });
}

export function sumHours(entries: Entry[]): number {
  return entries.reduce((total, entry) => total + entry.hours, 0);
}

export function latestDate(entries: Entry[]): string | null {
  return entries.reduce<string | null>(
    (latest, { date }) => (date && (!latest || date > latest) ? date : latest),
    null,
  );
}

// Se calcula en UTC para que el cambio de hora no mueva un día de semana.
export function weekStart(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

export function weekHours(entries: Entry[], start: string): number {
  return sumHours(entries.filter((entry) => entry.date && weekStart(entry.date) === start));
}

export function monthHours(entries: Entry[], date: string): number {
  return sumHours(entries.filter((entry) => entry.date?.startsWith(date.slice(0, 7))));
}

export function weeklySeries(entries: Entry[], weeks = 8): WeekHours[] {
  const latest = latestDate(entries);
  if (!latest) {
    return [];
  }
  return Array.from({ length: weeks }, (_, index) => {
    const day = new Date(`${weekStart(latest)}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() - 7 * (weeks - 1 - index));
    const start = day.toISOString().slice(0, 10);
    return { start, hours: weekHours(entries, start) };
  });
}
