import { Entry } from './entry';

const row = (date: string, project: string, description: string, hours: number): Entry => ({
  date,
  project,
  description,
  hours,
  commits: [`feat: ${description.toLowerCase()}`],
  amount: null,
});

export const demoEntries: Entry[] = [
  row('2026-10-13', 'Atlas', 'Boceto inicial', 3),
  row('2026-10-21', 'Atlas', 'Modelo de datos', 5.5),
  row('2026-10-29', 'Brisa', 'Pantalla de inicio', 2.25),
  row('2026-11-04', 'Atlas', 'Importador', 6),
  row('2026-11-12', 'Brisa', 'Filtros', 4),
  row('2026-11-18', 'Atlas', 'Pruebas', 2.5),
  row('2026-11-26', 'Brisa', 'Informe', 7),
  row('2026-12-01', 'Atlas', 'Ajustes', 3.75),
];
