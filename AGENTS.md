# AGENTS.md

Public website of Baseveo (Astro, with Starlight for the documentation), served by Caddy at baseveo.com: the home page at `/`, the documentation under `/docs`.

- `pnpm check`: type checks and builds the site; CI runs it on every pull request, after `pnpm test` and `pnpm sync`
- `pnpm test`: unit tests (`src/**/*.test.ts` and `scripts/*.test.mjs`, run by `node --test`)
- `node scripts/guide-app.mjs <guide> <folder>` writes the files of a framework guide into an application, and `scripts/check-guide-app.mjs` (server rendering) or `scripts/check-browser-guide-app.mjs` (browser only) uses it in real browsers, or `scripts/check-edge-functions.mjs` calls the functions of that guide (both need a local Baseveo project; not run by CI)
- `public/install.sh` installs the CLI from its GitHub releases, `curl -fsSL https://baseveo.com/install.sh | sh`: POSIX `sh`, everything in `main`, called on the last line. CI also runs it on Linux and macOS against the latest release
- `pnpm sync [folder]`: generates the reference pages from the READMEs of the repositories in `folder` (default `repos/`)
- The home page is `src/home/`; `src/home/launch.ts` says whether the documentation is online and which repositories are public, which decides what the site may link to: `src/docs/repository-links.ts` disables every link to a Baseveo repository that is not public yet
- Guides are written in `src/content/docs/docs/` (the second `docs` puts them under `/docs`); never edit the generated reference pages (`src/content/docs/docs/reference/*.md`, `docs/self-hosting/docker-compose.md`): change the README of the repository instead. While the repositories are private, these pages are committed: regenerate them with `pnpm sync .. --strict` from checkouts of `main`
- Site content and code are in English. GitHub issue titles and descriptions are in French. The site only says what the code does today; plans go in GitHub issues
- `.github/workflows/deploy.yml` publishes every push to `main` to the server with `rsync`, in the `site` environment (branch `main` only), which holds `DEPLOY_SSH_KEY` and `DEPLOY_KNOWN_HOSTS`; `deploy/Caddyfile` is installed on the server by hand, never by the workflow
- Actions are pinned by commit SHA, with the version as a comment
