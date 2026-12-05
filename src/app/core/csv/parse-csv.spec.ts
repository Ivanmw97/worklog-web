import { CsvError, parseCsv } from './parse-csv';

const spanish = [
  '"Fecha";"Proyecto";"Descripción";"Commits";"Horas";"Importe"',
  '"2026-01-05";"Demo";"Trabajo: ""inicio""";"uno | dos";"1,50";"60,00"',
];

const csv = (lines: string[]) => '﻿' + lines.join('\r\n') + '\r\n';

describe('parseCsv', () => {
  it('reads the semicolon format', () => {
    expect(parseCsv(csv(spanish))).toEqual([
      {
        date: '2026-01-05',
        project: 'Demo',
        description: 'Trabajo: "inicio"',
        commits: ['uno', 'dos'],
        hours: 1.5,
        amount: 60,
      },
    ]);
  });

  it('reads the English format without amount or date', () => {
    const lines = [
      '"Date","Project","Description","Commits","Hours"',
      '"","Demo","a, b","","0.25"',
    ];

    expect(parseCsv(csv(lines))).toEqual([
      { date: null, project: 'Demo', description: 'a, b', commits: [], hours: 0.25, amount: null },
    ]);
  });

  it('removes the formula guard', () => {
    const lines = [spanish[0], '"2026-01-05";"Demo";"Trabajo";"\'=1+1";"1,00";"0,00"'];

    expect(parseCsv(csv(lines))[0].commits).toEqual(['=1+1']);
  });

  it('rejects unknown headers', () => {
    expect(() => parseCsv('"a","b"\n')).toThrow(CsvError);
  });

  it('rejects an invalid number', () => {
    const lines = [spanish[0], '"2026-01-05";"Demo";"x";"";"mucho";""'];

    expect(() => parseCsv(csv(lines))).toThrow('row 2');
  });

  it('rejects an unclosed quote', () => {
    expect(() => parseCsv(spanish[0] + '\n"2026')).toThrow(CsvError);
  });
});
