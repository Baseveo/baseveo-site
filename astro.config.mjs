// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Served by GitHub Pages at docs.baseveo.com (public/CNAME).
export default defineConfig({
  site: 'https://docs.baseveo.com',
  integrations: [
    starlight({
      title: 'Baseveo',
      description: 'Open source backend-as-a-service: Postgres, auth, REST API, realtime and storage.',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Baseveo' }],
      editLink: { baseUrl: 'https://github.com/Baseveo/baseveo-site/edit/main/' },
      sidebar: [
        { label: 'Start', items: ['guides/getting-started'] },
        { label: 'Self-hosting', items: [{ autogenerate: { directory: 'self-hosting' } }] },
        { label: 'Reference', items: [{ autogenerate: { directory: 'reference' } }] },
      ],
    }),
  ],
});
