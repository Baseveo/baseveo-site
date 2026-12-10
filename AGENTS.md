# AGENTS.md

Public documentation site of Baseveo (Astro Starlight), published on GitHub Pages at docs.baseveo.com.

- `pnpm check`: type checks and builds the site; CI runs it on every pull request, after `pnpm sync`
- `pnpm sync [folder]`: generates the reference pages from the READMEs of the repositories in `folder` (default `repos/`)
- Guides are written in `src/content/docs/`; never edit the generated reference pages (`src/content/docs/reference/*.md`, `self-hosting/docker-compose.md`): change the README of the repository instead
- Everything is in English. The site only says what the code does today; plans go in GitHub issues
- Actions are pinned by commit SHA, with the version as a comment
