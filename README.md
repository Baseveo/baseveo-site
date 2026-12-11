# baseveo-site

The public website of [Baseveo](https://github.com/Baseveo), at `baseveo.com`: a home page, and the documentation under `/docs`, built with [Starlight](https://starlight.astro.build/).

- `src/home/`: the home page. `launch.ts` holds `repositoriesOpen`: while it is false, the page links to no repository and no documentation page.
- `src/content/docs/docs/`: the guides written here (getting started, self-hosting, upgrading), served under `/docs`.
- Reference pages come from the README of each repository, which stays the reference next to its code: `scripts/sync-readmes.mjs` turns them into pages at build time, and the generated files are not committed.

## Running it

```bash
pnpm install
pnpm sync ..   # with the Baseveo repositories cloned next to this one; without them, the reference pages link to GitHub
pnpm dev       # http://localhost:4321
pnpm test      # unit tests
pnpm check     # type checks and builds into dist/
```

## Publishing

The built `dist/` folder is copied to a small OVHcloud server, where Caddy serves it with `deploy/Caddyfile` (decision 0031). The server builds nothing and runs no Node.js. Until the repositories open, the Caddyfile answers 404 under `/docs` and `/pagefind` and for the sitemap that lists them: only the home page is online, and every missing page gets `src/pages/404.astro`. When they open, set `repositoriesOpen` to true, remove that block and the `/docs` check of the `deploy` workflow in the same change.

The `deploy` workflow publishes every push to `main` (decision 0044): it builds the site, copies `dist/` with `rsync` as the `deploy` user, whose key can only write to `/srv/baseveo-site`, then checks that the site answers. It needs the secret `DEPLOY_SSH_KEY` (that key) and the variable `DEPLOY_KNOWN_HOSTS` (the server's host key, as `ssh-keyscan` prints it, checked by hand). A change to `deploy/Caddyfile` is not deployed by the workflow: an administrator installs it on the server.

## License

Apache-2.0, see `LICENSE`. Contributions are signed off with `git commit -s` (DCO), see [CONTRIBUTING.md](https://github.com/Baseveo/.github/blob/main/CONTRIBUTING.md).
