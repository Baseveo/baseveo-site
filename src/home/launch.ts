/**
 * What the home page may link to. The home page is online before the repositories open,
 * and the documentation only once they do, since its reference pages come from their READMEs: until then the page links to no
 * repository and no page under /docs, and speaks of the open source release as coming.
 *
 * When the repositories open, set `repositoriesOpen` to true and remove the /docs block from
 * deploy/Caddyfile, in the same change.
 */
export const repositoriesOpen = false;

/** Links of the home page, set to their target once the repositories are open. */
export const links = {
  docs: '/docs/',
  gettingStarted: '/docs/guides/getting-started/',
  selfHosting: '/docs/self-hosting/production/',
  dockerCompose: '/docs/self-hosting/docker-compose/',
  auth: '/docs/reference/auth/',
  rest: '/docs/reference/rest/',
  realtime: '/docs/reference/realtime/',
  storage: '/docs/reference/storage/',
  cli: '/docs/reference/cli/',
  sdk: '/docs/reference/js-sdk/',
  license: 'https://www.apache.org/licenses/LICENSE-2.0',
} as const;
