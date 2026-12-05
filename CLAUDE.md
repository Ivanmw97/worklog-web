# Worklog Web

Panel en Angular para analizar los CSV exportados por Worklog (Mac). Ver `docs/`.

## Reglas

- Commits: `#ticket tipo(ámbito): mensaje`. Sin `Co-Authored-By` ni enlace `Claude-Session`.
- No hacer commit ni push sin que se pida.
- No cambiar diseño (pantallas, campos, textos, flujos visibles) sin preguntar.
- Comentarios solo los necesarios, explicando el porqué.
- Tests solo con fakes; nunca contra SMS ni endpoints reales.
- Solo datos inventados en el repo, tests y capturas.
- Si hay una duda, preguntar.

## Flujo

- Tickets desde `#1`. Trabajo en `develop`, merge a `main` con subida de versión.
