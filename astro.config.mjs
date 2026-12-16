// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';

import { publicRepositories } from './src/home/launch.ts';
import { disablePrivateRepositoryLinks, isPrivateRepositoryLink } from './src/docs/repository-links.ts';

const github = 'https://github.com/Baseveo';
const siteSource = `${github}/baseveo-site/edit/main/`;

// Served by Caddy at baseveo.com: the home page is src/pages/index.astro, and the
// documentation lives under /docs, because its pages sit in src/content/docs/docs/.
export default defineConfig({
  site: 'https://baseveo.com',
  markdown: {
    // The documentation is online before the repositories: links into a private one become text.
    processor: satteri({ hastPlugins: [disablePrivateRepositoryLinks(publicRepositories)] }),
  },
  vite: {
    build: {
      // Keep fonts as files: inlined as data: URLs, the Content-Security-Policy of deploy/Caddyfile
      // (default-src 'self') would block them.
      assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
    },
  },
  integrations: [
    starlight({
      title: 'Baseveo',
      // src/pages/404.astro serves every missing page, in the look of the home page.
      disable404Route: true,
      description: 'Open source backend-as-a-service: Postgres, auth, REST API, realtime and storage.',
      logo: { light: './src/assets/logo-light.svg', dark: './src/assets/logo-dark.svg', replacesTitle: true },
      social: isPrivateRepositoryLink(github, publicRepositories) ? [] : [{ icon: 'github', label: 'GitHub', href: github }],
      editLink: isPrivateRepositoryLink(siteSource, publicRepositories) ? {} : { baseUrl: siteSource },
      routeMiddleware: './src/docs/route-middleware.ts',
      customCss: ['./src/docs/links.css'],
      sidebar: [
        { label: 'Start', items: ['docs/guides/getting-started'] },
        { label: 'Self-hosting', items: [{ autogenerate: { directory: 'docs/self-hosting' } }] },
        { label: 'Reference', items: [{ autogenerate: { directory: 'docs/reference' } }] },
      ],
    }),
  ],
});
