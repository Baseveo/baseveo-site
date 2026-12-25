/**
 * What the site may link to. The documentation is online before the repositories open: its
 * reference pages are committed, generated from the READMEs of local checkouts, and every link
 * into a repository that is not public yet loses its target (src/docs/repository-links.ts).
 *
 * When the repositories open, set `repositoriesOpen` to true and list them in
 * `publicRepositories`, in the same change.
 */
export const repositoriesOpen = true;

/** Whether baseveo.com serves /docs. Keep deploy/Caddyfile and the /docs check of deploy.yml in step with it. */
export const documentationOnline = true;

/**
 * Baseveo repositories anyone can open on GitHub, by name (for example `baseveo-js`). Links into
 * any other Baseveo repository, and to the organization page while this list is empty, are
 * rendered disabled.
 */
export const publicRepositories: readonly string[] = [
  '.github',
  'baseveo-auth',
  'baseveo-cli',
  'baseveo-functions',
  'baseveo-gateway',
  'baseveo-go',
  'baseveo-infra',
  'baseveo-js',
  'baseveo-meta',
  'baseveo-realtime',
  'baseveo-rest',
  'baseveo-site',
  'baseveo-storage',
  'baseveo-studio',
];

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
  functions: '/docs/guides/edge-functions/',
  cli: '/docs/reference/cli/',
  sdk: '/docs/reference/js-sdk/',
  github: 'https://github.com/Baseveo',
  license: 'https://www.apache.org/licenses/LICENSE-2.0',
} as const;
