# Formato CSV (según `ReportCSV.swift` de worklog-mac)

- UTF-8 con BOM, líneas CRLF, todos los campos entre comillas (`""` escapa comillas).
- Separador `;` y decimal con coma; en inglés, separador `,` y decimal con punto.
- Columnas: fecha (`yyyy-MM-dd`, puede ir vacía), proyecto, descripción, commits (unidos con ` | `), horas, importe (opcional).
- Cabeceras traducidas según el idioma, salvo `Commits`: leer por posición.
- Los campos que empezaban por `= + - @` llevan un `'` delante.
