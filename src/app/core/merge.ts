import { Entry } from './entry';

const key = (e: Entry) =>
  JSON.stringify([e.date, e.project, e.description, e.commits, e.hours, e.amount]);

// Se cuenta cada repetición: dos filas iguales dentro de un CSV son dos entradas reales.
export function mergeEntries(current: Entry[], incoming: Entry[]): Entry[] {
  const pending = new Map<string, number>();
  for (const entry of current) {
    pending.set(key(entry), (pending.get(key(entry)) ?? 0) + 1);
  }
  const added = incoming.filter((entry) => {
    const left = pending.get(key(entry)) ?? 0;
    pending.set(key(entry), left - 1);
    return left <= 0;
  });
  return [...current, ...added];
}
