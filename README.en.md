<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/hero-en-dark.svg">
  <img src="docs/images/readme/hero-en-light.svg" width="840" alt="Worklog Web. Your Worklog hours, as a dashboard and a report.">
</picture>

<p><a href="README.md">Español</a> &nbsp;·&nbsp; <b>English</b></p>

<p><a href="#features">Features</a> &nbsp;·&nbsp; <a href="#privacy">Privacy</a> &nbsp;·&nbsp; <a href="#architecture">Architecture</a> &nbsp;·&nbsp; <a href="#development">Development</a> &nbsp;·&nbsp; <a href="LICENSE">License</a> &nbsp;·&nbsp; <a href="CHANGELOG.md">Version 0.2.2</a></p>

<br>

<img src="docs/images/panel.png" width="840" alt="Dashboard with totals and weekly chart">

</div>

Web companion to [Worklog](https://github.com/Ivanmw97/worklog-mac), the Mac app that suggests your hours from your commits. Since version 0.2.0 the Mac app also proposes hours from your meetings; they arrive in the same CSV.

## Features

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/features-en-dark.svg">
  <img src="docs/images/readme/features-en-light.svg" width="840" alt="Worklog Web features">
</picture>

</div>

A pro forma is **not an invoice**.

## From CSV to pro forma

<div align="center">

<img src="docs/images/informe.png" width="840" alt="Report builder with preview">

<br><br>

<img src="docs/images/panel-claro.png" width="640" alt="Dashboard in light theme">

<sub>All data in the screenshots is made up.</sub>

</div>

## Privacy

Today it works without an account and your data stays in your browser. An optional account is planned to sync with the Mac app, mobile and Windows; without it everything keeps working the same.

- There is no backend: the CSV is read in the browser and is not uploaded anywhere.
- Entries and settings are stored in `localStorage`, and you can export a backup from Settings.
- Fonts are bundled with the app.

## Architecture

Angular with standalone components and signals. Logic lives in pure functions and services, and each screen is lazy loaded.

```mermaid
graph TD
    Features["features · screens"] --> Shared["shared · common pieces"]
    Features --> Core["core · CSV, data and calculations"]
    Shared --> Core
    Core --> Storage["localStorage"]
```

```text
src/app/
├── core/      Model, CSV parser, calculations and preferences
├── features/  import · dashboard · project · report · settings
└── shared/    Sidebar and weekly chart
```

More details, in Spanish: [product](docs/producto.md), [architecture](docs/arquitectura.md), [design](docs/diseno.md), [CSV format](docs/csv.md) and [changelog](CHANGELOG.md).

## Development

```bash
npm install
npm start      # http://localhost:4200
npm test
npm run build
```

To try it without your own CSV, load the demo data from the import screen.

## License

Copyright © 2026 **Ivan Mendez Westlund** and **Modulum Studio**. All rights reserved.

The source code is public so it can be read, but this is not open source: using, copying or distributing it requires written permission. See [LICENSE](LICENSE).
