import { Entry } from '../../core/entry';

export type Detail = 'entries' | 'activities';

export interface ReportLine {
  date: string | null;
  description: string;
  commits: string[];
  hours: number;
  amount: number | null;
}

export interface Report {
  lines: ReportLine[];
  hours: number;
  subtotal: number | null;
  tax: number | null;
  total: number | null;
}

export function buildReport(
  entries: Entry[],
  detail: Detail,
  rate: number,
  taxPercent: number,
): Report {
  const grouped = detail === 'activities' ? groupByActivity(entries) : sortByDate(entries);
  const lines = grouped.map((entry) => ({
    date: entry.date,
    description: entry.description,
    commits: entry.commits,
    hours: entry.hours,
    amount: rate ? round(entry.hours * rate) : null,
  }));
  const hours = lines.reduce((sum, line) => sum + line.hours, 0);
  // La base suma las líneas ya redondeadas para que el documento cuadre.
  const subtotal = rate ? round(lines.reduce((sum, line) => sum + (line.amount ?? 0), 0)) : null;
  const tax = subtotal !== null && taxPercent ? round((subtotal * taxPercent) / 100) : null;

  return {
    lines,
    hours,
    subtotal,
    tax,
    total: subtotal === null ? null : round(subtotal + (tax ?? 0)),
  };
}

export function formatHours(hours: number): string {
  const minutes = Math.round(hours * 60);
  const whole = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!whole) {
    return `${rest} min`;
  }
  return rest ? `${whole} h ${rest} min` : `${whole} h`;
}

function sortByDate(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
}

// Worklog escribe la descripción como «Actividad: nota».
function groupByActivity(entries: Entry[]): Entry[] {
  const groups = new Map<string, Entry>();
  for (const entry of entries) {
    const activity = entry.description.split(':')[0].trim();
    const group = groups.get(activity);
    groups.set(activity, {
      ...entry,
      date: null,
      description: activity,
      hours: (group?.hours ?? 0) + entry.hours,
      commits: [...(group?.commits ?? []), ...entry.commits],
    });
  }
  return [...groups.values()];
}

function round(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
