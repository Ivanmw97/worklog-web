<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/hero-es-dark.svg">
  <img src="docs/images/readme/hero-es-light.svg" width="840" alt="Worklog Web. Tus horas de Worklog, en un panel y un informe.">
</picture>

<p><b>Español</b> &nbsp;·&nbsp; <a href="README.en.md">English</a></p>

<p><a href="#funciones">Funciones</a> &nbsp;·&nbsp; <a href="#privacidad">Privacidad</a> &nbsp;·&nbsp; <a href="#arquitectura">Arquitectura</a> &nbsp;·&nbsp; <a href="#desarrollo">Desarrollo</a> &nbsp;·&nbsp; <a href="LICENSE">Licencia</a> &nbsp;·&nbsp; <a href="CHANGELOG.md">Versión 0.2.2</a></p>

<br>

<img src="docs/images/panel.png" width="840" alt="Panel con totales y gráfico semanal">

</div>

Complemento web de [Worklog](https://github.com/Ivanmw97/worklog-mac), la app de Mac que propone tus horas a partir de tus commits y, desde la 0.2.0, también de tus reuniones. Esas horas llegan en el mismo CSV.

## Funciones

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/features-es-dark.svg">
  <img src="docs/images/readme/features-es-light.svg" width="840" alt="Funciones de Worklog Web">
</picture>

</div>

La proforma **no es una factura**.

## Del CSV a la proforma

<div align="center">

<img src="docs/images/informe.png" width="840" alt="Editor de informes con vista previa">

<br><br>

<img src="docs/images/panel-claro.png" width="640" alt="Panel en tema claro">

<sub>Todos los datos de las capturas son inventados.</sub>

</div>

## Privacidad

Hoy funciona sin cuenta y tus datos se quedan en tu navegador. Está prevista una cuenta opcional para sincronizar con la app de Mac, el móvil y Windows; sin ella seguirá funcionando igual.

- No hay backend: el CSV se lee en el propio navegador y no se sube a ningún sitio.
- Las entradas y los ajustes se guardan en `localStorage`, y puedes exportar una copia desde Ajustes.
- Las fuentes van incluidas en la app.

## Arquitectura

Angular con componentes standalone y signals. La lógica vive en funciones puras y servicios, y cada pantalla se carga bajo demanda.

```mermaid
graph TD
    Features["features · pantallas"] --> Shared["shared · piezas comunes"]
    Features --> Core["core · CSV, datos y cálculos"]
    Shared --> Core
    Core --> Storage["localStorage"]
```

```text
src/app/
├── core/      Modelo, parser CSV, cálculos y preferencias
├── features/  import · dashboard · project · report · settings
└── shared/    Barra lateral y gráfico semanal
```

Más detalles: [producto](docs/producto.md), [arquitectura](docs/arquitectura.md), [diseño](docs/diseno.md), [formato CSV](docs/csv.md) y [cambios](CHANGELOG.md).

## Desarrollo

```bash
npm install
npm start      # http://localhost:4200
npm test
npm run build
```

Para probarla sin un CSV propio, carga los datos de demo desde Importar.

## Licencia

Copyright © 2026 **Ivan Mendez Westlund** y **Modulum Studio**. Todos los derechos reservados.

El código es público para consultarlo, pero no es de código abierto: usarlo, copiarlo o distribuirlo requiere permiso por escrito. Las condiciones están en [LICENSE](LICENSE).
