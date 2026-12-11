# AGENTS.md

Public website of Baseveo (Astro, with Starlight for the documentation), served by Caddy at baseveo.com (decision 0031): the home page at `/`, the documentation under `/docs`.

- `pnpm check`: type checks and builds the site; CI runs it on every pull request, after `pnpm test` and `pnpm sync`
- `pnpm test`: unit tests (`src/**/*.test.ts`, run by `node --test`)
- `pnpm sync [folder]`: generates the reference pages from the READMEs of the repositories in `folder` (default `repos/`)
- The home page is `src/home/`; `src/home/launch.ts` says whether the repositories are open, which decides what it may link to, and `deploy/Caddyfile` keeps `/docs` offline until then
- Guides are written in `src/content/docs/docs/` (the second `docs` puts them under `/docs`); never edit the generated reference pages (`src/content/docs/docs/reference/*.md`, `docs/self-hosting/docker-compose.md`): change the README of the repository instead
- Everything is in English. The site only says what the code does today; plans go in GitHub issues
- `.github/workflows/deploy.yml` publishes every push to `main` to the server with `rsync` (decision 0044); `deploy/Caddyfile` is installed on the server by hand, never by the workflow
- Actions are pinned by commit SHA, with the version as a comment
