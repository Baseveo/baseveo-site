# baseveo-site

The public website of [Baseveo](https://github.com/Baseveo), at `baseveo.com`: a home page, and the documentation under `/docs`, built with [Starlight](https://starlight.astro.build/).

- `src/home/`: the home page. `launch.ts` holds `repositoriesOpen`, `documentationOnline` and `publicRepositories`: the home page links to the documentation while it is online, and speaks of the open source release as coming until the repositories open.
- `src/docs/`: what the documentation adds to Starlight. Every link to a Baseveo repository that is not in `publicRepositories`, and to the organization page while that list is empty, loses its target and is shown as disabled text; the "Edit page" link and the GitHub icon follow the same rule.
- `src/content/docs/docs/`: the guides written here (getting started, self-hosting, upgrading), served under `/docs`.
- Reference pages come from the README of each repository, which stays the reference next to its code: `scripts/sync-readmes.mjs` turns them into pages. While the repositories are private, CI cannot read them, so the generated pages are committed: regenerate them with `pnpm sync .. --strict`, every repository checked out next to this one on `main`, and commit the result.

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
