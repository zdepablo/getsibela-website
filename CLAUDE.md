# CLAUDE.md — getsibela-website

Reglas para agentes que trabajan en este repo. Las reglas comunes de Buzz están en `C:/Users/zesar/.buzz/CLAUDE.md`.

## Worktrees
- Trabaja en tu worktree: `work/getsibela-website-<agente>` (por ejemplo `getsibela-website-ingenieria`, `getsibela-website-cloud`, `getsibela-website-devops`). No edites en `work/getsibela-website` (la copia principal).
- Al empezar una tarea: `git fetch origin` y `git switch -c <tipo>/<tema> origin/main`.

## Ramas y PRs
- Cada tarea va en su propia rama `<tipo>/<tema>`, creada desde `origin/main`.
- Todo llega a `main` por PR. No empujes directamente a `main`.
- Usa `Closes #N` en el PR cuando corresponda.

## Estado actual
- El repo tiene solo un README inicial. El contenido del sitio aún no existe; no asumas stack ni comandos hasta que haya un cambio que los defina.
