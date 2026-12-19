# CLAUDE.md — getsibela-website

Rules for agents working in this repo. Common Buzz rules live in `C:/Users/zesar/.buzz/CLAUDE.md`.

## Worktrees
- Work in your own worktree: `work/getsibela-website-<agent>`. Do not edit in `work/getsibela-website` (the main copy).
- At the start of a task: `git fetch origin`, then create your branch from the base branch described under Branches.

## Branches
- Branches: `dev` (integration), `release/<version>` (release candidates) and `main` (production).
- Each task goes in its own branch `<type>/<topic>`, created from `origin/dev`, and merged into `dev` through a PR.
- Release branches `release/<version>` are created from `dev` and merged into `main` through a PR.
- Nothing is pushed directly to `dev` or `main`.

## Pull requests
- Link the issue with `Closes #N`.
- Document in the PR which checks it covers and how to run them locally.
- Before pushing, run the project's checks (build, tests). If none exist yet, say so in the PR.
- Do not add changes that are not described in the proposal; if any appear, mention them in the PR.

## Security and secrets
- Never expose secrets to the client, in logs or in Git. Store them in the project's secret manager, never in the repo.
- Changes to CI secrets or environment variables are checked with zdepablo first.
- Changes to security middleware (origin guards, auth, rate limiting, headers) need a cross-review before merge.

## Naming and CI
- Workflow and job names are visible and in English. Steps are in English too.
- A workflow that runs only through `workflow_dispatch` gets the suffix "(manual)".
- "Preview" is reserved for the preview deployment. Do not rename workflow files or secrets without prior agreement.
- Infrastructure and code are written in English. Spanish is only for content.

## Build and generated files
- Do not edit generated folders (`dist/`, `node_modules/`) and do not commit them.
- Update this file only when the development workflow changes (new commands, conventions or deployment).

## Current state
- The repo has only an initial README. The site content does not exist yet, so do not assume a stack or commands until a change defines them.
- If the site is deployed to Cloudflare without a Wrangler config, use the `cf` CLI; document the details when deployment exists.
