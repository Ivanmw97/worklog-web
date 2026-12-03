import { Entry } from '../entry';

export class CsvError extends Error {
  constructor(readonly row: number) {
    super(`Invalid CSV at row ${row}`);
  }
}

type Separator = ';' | ',';

export function parseCsv(text: string): Entry[] {
  const content = text.replace(/^﻿/, '');
  const separator: Separator = /^"(?:[^"]|"")*";/.test(content) ? ';' : ',';
  const [header, ...rows] = readRows(content, separator);

  // Las cabeceras van traducidas, así que las columnas se leen por posición.
  if (!header || header.length < 5 || header[3] !== 'Commits') {
    throw new CsvError(1);
  }

  return rows.map((fields, index) => toEntry(fields, header.length, separator, index + 2));
}

function toEntry(fields: string[], columns: number, separator: Separator, row: number): Entry {
  if (fields.length !== columns) {
    throw new CsvError(row);
  }
  const [date, project, description, commits, hours, amount] = fields.map(unguard);

  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new CsvError(row);
  }

  return {
    date: date || null,
    project,
    description,
    commits: commits ? commits.split(' | ') : [],
    hours: toNumber(hours, separator, row),
    amount: amount ? toNumber(amount, separator, row) : null,
  };
}

function toNumber(value: string, separator: Separator, row: number): number {
  const normalized = separator === ';' ? value.replace(',', '.') : value;
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    throw new CsvError(row);
  }
  return Number(normalized);
}

// Worklog antepone un apóstrofo para que una hoja de cálculo no ejecute fórmulas.
function unguard(field: string): string {
  return /^'[=+\-@\t\r]/.test(field) ? field.slice(1) : field;
}

function readRows(content: string, separator: Separator): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  const endRow = () => {
    row.push(field);
    if (row.length > 1 || row[0] !== '') {
      rows.push(row);
    }
    row = [];
    field = '';
  };

  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (quoted) {
      if (char !== '"') {
        field += char;
      } else if (content[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === separator) {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      endRow();
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (quoted) {
    throw new CsvError(rows.length + 1);
  }
  if (field || row.length) {
    endRow();
  }
  return rows;
}
