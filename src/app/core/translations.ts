const es = {
  language: 'Cambiar idioma',
  theme: 'Cambiar tema',
  dropCsv: 'Arrastra tu CSV',
  chooseFile: 'Elegir archivo',
  privacy: 'Se queda en tu equipo',
  project: 'Proyecto',
  dates: 'Fechas',
  week: 'Semana',
  month: 'Mes',
  total: 'Total',
  weeklyHours: 'Horas por semana',
  date: 'Fecha',
  description: 'Descripción',
  hours: 'Horas',
  import: 'Importar',
  delete: 'Borrar',
};

export type Translations = typeof es;

const en: Translations = {
  language: 'Change language',
  theme: 'Change theme',
  dropCsv: 'Drop your CSV',
  chooseFile: 'Choose file',
  privacy: 'It stays on your device',
  project: 'Project',
  dates: 'Dates',
  week: 'Week',
  month: 'Month',
  total: 'Total',
  weeklyHours: 'Hours per week',
  date: 'Date',
  description: 'Description',
  hours: 'Hours',
  import: 'Import',
  delete: 'Delete',
};

export const translations = { es, en };
export type Language = keyof typeof translations;
