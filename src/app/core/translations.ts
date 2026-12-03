const es = {
  language: 'Cambiar idioma',
  theme: 'Cambiar tema',
  dropCsv: 'Arrastra tu CSV',
  chooseFile: 'Elegir archivo',
  privacy: 'Se queda en tu equipo',
  project: 'Proyecto',
  allProjects: 'Todos los proyectos',
  from: 'Desde',
  to: 'Hasta',
  week: 'Semana',
  month: 'Mes',
  total: 'Total',
  weeklyHours: 'Horas por semana',
  date: 'Fecha',
  description: 'Descripción',
  hours: 'Horas',
  import: 'Importar',
  delete: 'Borrar',
  invalidRow: 'El CSV no es válido en la fila',
  readError: 'No se pudo leer el archivo',
  confirmDelete: '¿Borrar los datos importados?',
};

export type Translations = typeof es;

const en: Translations = {
  language: 'Change language',
  theme: 'Change theme',
  dropCsv: 'Drop your CSV',
  chooseFile: 'Choose file',
  privacy: 'It stays on your device',
  project: 'Project',
  allProjects: 'All projects',
  from: 'From',
  to: 'To',
  week: 'Week',
  month: 'Month',
  total: 'Total',
  weeklyHours: 'Hours per week',
  date: 'Date',
  description: 'Description',
  hours: 'Hours',
  import: 'Import',
  delete: 'Delete',
  invalidRow: 'The CSV is not valid at row',
  readError: 'The file could not be read',
  confirmDelete: 'Delete the imported data?',
};

export const translations = { es, en };
export type Language = keyof typeof translations;
