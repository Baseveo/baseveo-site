# baseveo-site

The public documentation of [Baseveo](https://github.com/Baseveo), published at [docs.baseveo.com](https://docs.baseveo.com) with [Starlight](https://starlight.astro.build/).

- `src/content/docs/`: the guides written here (getting started, self-hosting, upgrading).
- Reference pages come from the README of each repository, which stays the reference next to its code: `scripts/sync-readmes.mjs` turns them into pages at build time, and the generated files are not committed.

## Running it

```bash
pnpm install
pnpm sync ..   # with the Baseveo repositories cloned next to this one; without them, the reference pages link to GitHub
pnpm dev       # http://localhost:4321
pnpm check     # type checks and builds into dist/
```

## Publishing

`.github/workflows/deploy.yml` builds and publishes the site on GitHub Pages on every push to `main`, every day (a README changes in its own repository) and by hand. The custom domain is in `public/CNAME`; the DNS of `docs.baseveo.com` has a `CNAME` record to `baseveo.github.io`.

## License

Apache-2.0, see `LICENSE`. Contributions are signed off with `git commit -s` (DCO), see [CONTRIBUTING.md](https://github.com/Baseveo/.github/blob/main/CONTRIBUTING.md).
