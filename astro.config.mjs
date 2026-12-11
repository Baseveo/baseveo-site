// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Served by Caddy at baseveo.com (decision 0031): the home page is src/pages/index.astro, and the
// documentation lives under /docs, because its pages sit in src/content/docs/docs/.
export default defineConfig({
  site: 'https://baseveo.com',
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
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Baseveo' }],
      editLink: { baseUrl: 'https://github.com/Baseveo/baseveo-site/edit/main/' },
      sidebar: [
        { label: 'Start', items: ['docs/guides/getting-started'] },
        { label: 'Self-hosting', items: [{ autogenerate: { directory: 'docs/self-hosting' } }] },
        { label: 'Reference', items: [{ autogenerate: { directory: 'docs/reference' } }] },
      ],
    }),
  ],
});
