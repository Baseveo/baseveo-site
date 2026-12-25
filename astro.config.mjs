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
      description: 'Baseveo backend services: Postgres, auth, REST API, realtime and storage.',
      logo: { light: './src/assets/logo-light.svg', dark: './src/assets/logo-dark.svg', replacesTitle: true },
      social: isPrivateRepositoryLink(github, publicRepositories) ? [] : [{ icon: 'github', label: 'GitHub', href: github }],
      editLink: isPrivateRepositoryLink(siteSource, publicRepositories) ? {} : { baseUrl: siteSource },
      components: {
        SiteTitle: './src/docs/reference/SiteTitle.astro',
        Sidebar: './src/docs/reference/Sidebar.astro',
        MarkdownContent: './src/docs/reference/Content.astro',
        PageTitle: './src/docs/reference/Title.astro',
      },
      routeMiddleware: './src/docs/route-middleware.ts',
      customCss: ['./src/docs/theme.css', './src/docs/links.css'],
      expressiveCode: {
        defaultProps: { wrap: true },
        styleOverrides: { borderRadius: '12px', codeFontFamily: 'var(--mono)' },
      },
      sidebar: [
        { label: 'Start', items: ['docs/guides/getting-started', 'docs/guides/edge-functions'] },
        { label: 'Frameworks', items: ['nextjs', 'nuxt', 'sveltekit', 'tanstack-start', 'react', 'vue', 'angular', 'astro', 'solidjs', 'javascript', 'server-rendering'].map(name => 'docs/guides/' + name) },
        { label: 'Self-hosting', items: ['docs/self-hosting'] },
        { label: 'API reference', items: ['auth', 'rest', 'realtime', 'storage', 'gateway', 'meta'].map(name => 'docs/reference/' + name) },
        { label: 'Developer tools', items: ['docs/reference/js-sdk', 'docs/reference/cli'] },
      ],
    }),
  ],
});
