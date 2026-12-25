# baseveo-site

The public website of [Baseveo](https://github.com/Baseveo), at `baseveo.com`: a home page, and the documentation under `/docs`, built with [Starlight](https://starlight.astro.build/).

- `src/home/`: the home page. `launch.ts` holds `repositoriesOpen`, `documentationOnline` and `publicRepositories`: the home page links to the documentation while it is online, and speaks of the open source release as coming until the repositories open.
- `src/docs/`: what the documentation adds to Starlight. Every link to a Baseveo repository that is not in `publicRepositories`, and to the organization page while that list is empty, loses its target and is shown as disabled text; the "Edit page" link and the GitHub icon follow the same rule.
- `src/content/docs/docs/` contains the documentation indexes and generated chapters served under `/docs`.
- Reference pages come from the README of each repository, which stays the reference next to its code: `scripts/sync-readmes.mjs` turns them into pages. While the repositories are private, CI cannot read them, so the generated pages are committed: regenerate them with `pnpm sync .. --strict`, every repository checked out next to this one on `main`, and commit the result.

### Guides

Edit the README in each folder of `src/docs/guides/` for the local tutorial, production installation, recovery and upgrades. The tutorial takes its startup commands from the CLI README. Docker Compose chapters come from the Infra README. Run `pnpm sync .. --strict` to regenerate the committed indexes and child pages. Without sibling checkouts, `pnpm sync` reuses the saved CLI and Infra content.

The guides of the frameworks are tested with the code they show. `node scripts/guide-app.mjs nextjs ../my-app` writes the files of a guide into an application created with its own commands. `node scripts/check-guide-app.mjs http://localhost:3000 http://localhost:3001` then uses two instances of it in real browsers: two accounts, 100 pages at once, the headers of caches, and a cookie copied before a sign-out. For the guides that run only in the browser (React, Vue, Angular, Astro, SolidJS and JavaScript), use `scripts/check-browser-guide-app.mjs` instead: two accounts, a reload, refused writes, a sign-out, a confirmation link, and no privileged key in the build. Run them against a local project when a framework or the SDK changes, and update the versions in the guide.

The guide of edge functions is tested the same way, with `node scripts/check-edge-functions.mjs`: its first lines say how.

Each level-two heading becomes a chapter. Keep command sequences with their prerequisites. Update example labels in `src/docs/guides/generate.ts` when changing the number or order of examples in a side panel. Check incoming links and old bookmarks before renaming a heading.

### API references

`pnpm sync .. --strict` splits each service README into an index, operation pages and supporting topics. Auth uses `src/docs/auth/generate.ts`. REST, Storage, Meta, Realtime and Gateway use `src/docs/reference/generate.ts`. The generators read method tables, protocol frames and named sections. They reject missing or unmapped operations in the parsed contracts. Keep each generated index and its subdirectory together.

The corresponding `catalog.ts` files define navigation, labels, parameter hints, related errors and illustrative values. Review these against the service README when its contract changes. The shared components in `src/docs/reference/` render HTTP requests and WebSocket messages.

At build time, the site takes JavaScript calls from the synced SDK README. The HTTP and cURL examples and illustrative JSON excerpts run entirely at build time. They never call a service.

### Developer tool references

The same sync command generates the JavaScript SDK and CLI indexes and their child pages. `src/docs/reference/tools.ts` defines reading order and related pages. `generate-tools.ts` splits the SDK tasks and examples, reads the CLI command table and keeps multi-step guides together. Review the split points when restructuring the SDK README. Unrecognized tasks and commands stop synchronization. Release instructions, planned features and contributor workflows stay in their repositories.

API pages read their JavaScript snippets from these generated SDK tasks. Keep the two indexes, both page directories and the service references in sync.

## Running it

```bash
pnpm install
pnpm sync ..   # with the Baseveo repositories cloned next to this one; without them, the committed reference pages stay
pnpm dev       # http://localhost:4321
pnpm test      # unit tests
pnpm check     # type checks and builds into dist/
```

`pnpm sync .. --strict` requires all nine source repositories checked out next to this one: missing or empty README files abort it before any page is replaced. Without `--strict`, a missing checkout keeps the committed page, and a missing committed page is an error. Once `repositoriesOpen` is true, the default command retrieves missing public README files from GitHub without credentials and fails on download errors.

## Publishing

The built `dist/` folder is copied to a small OVHcloud server, where Caddy serves it with `deploy/Caddyfile`. The server builds nothing and runs no Node.js. The home page and the documentation are both online, and every missing page gets `src/pages/404.astro`. When the repositories open, set `repositoriesOpen` to true and list them in `publicRepositories` in the same change.

The `deploy` workflow publishes every push to `main`: it builds the site, copies `dist/` with `rsync` as the `deploy` user, whose key can only write to `/srv/baseveo-site`, then checks that the site answers. Its job runs in the `site` environment, which only accepts the `main` branch. That environment holds the secret `DEPLOY_SSH_KEY` (that key) and the variable `DEPLOY_KNOWN_HOSTS` (the server's host key, as `ssh-keyscan` prints it, checked by hand), so no other branch, workflow or pull request can read them. A change to `deploy/Caddyfile` is not deployed by the workflow: an administrator installs it on the server.

## License

Apache-2.0, see `LICENSE`. Contributions are signed off with `git commit -s` (DCO), see [CONTRIBUTING.md](https://github.com/Baseveo/.github/blob/main/CONTRIBUTING.md).
