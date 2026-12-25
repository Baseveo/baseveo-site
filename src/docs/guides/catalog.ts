/** Guide paths and reading order. Section names and examples come from the READMEs. */
export const guides = [
  { path: 'guides/getting-started', title: 'Getting started', summary: 'Start a local project, create your first table and query it from a TypeScript app.' },
  { path: 'guides/nextjs', title: 'Next.js', summary: 'Render the rows of the signed-in user with the App Router and Server Actions.' },
  { path: 'guides/nuxt', title: 'Nuxt', summary: 'Render the rows of the signed-in user with Nitro routes and useFetch.' },
  { path: 'guides/sveltekit', title: 'SvelteKit', summary: 'Render the rows of the signed-in user with load and form actions.' },
  { path: 'guides/tanstack-start', title: 'TanStack Start', summary: 'Render the rows of the signed-in user with a route loader and server functions.' },
  { path: 'guides/react', title: 'React', summary: 'Read and write the rows of the signed-in user in the browser, with Vite and hooks.' },
  { path: 'guides/vue', title: 'Vue', summary: 'Read and write the rows of the signed-in user in the browser, with single-file components.' },
  { path: 'guides/angular', title: 'Angular', summary: 'Read and write the rows of the signed-in user in the browser, with a service, signals and a resource.' },
  { path: 'guides/astro', title: 'Astro', summary: 'Read and write the rows of the signed-in user from the script of a static page.' },
  { path: 'guides/solidjs', title: 'SolidJS', summary: 'Read and write the rows of the signed-in user in the browser, with Solid 2 and Vite.' },
  { path: 'guides/javascript', title: 'JavaScript', summary: 'Read and write the rows of the signed-in user with HTML and modules, without a framework.' },
  { path: 'guides/server-rendering', title: 'Server rendering', summary: 'How protected sessions work, the rules that keep them safe, and how to go live.' },
  { path: 'guides/edge-functions', title: 'Edge functions', summary: 'Run your TypeScript on your server: webhooks, secrets, schedules and calls after a change of your rows.' },
  { path: 'self-hosting/production', title: 'Production install', summary: 'Configure a Linux server, secure Studio and check the deployment.' },
  { path: 'self-hosting/auth-only', title: 'Auth only', summary: 'Run sign-in alone in front of your own backend, then add the other services on the same data.' },
  { path: 'self-hosting/docker-compose', title: 'Docker Compose', summary: 'Run the stack from source or use released images. Configure Postgres and service access.' },
  { path: 'self-hosting/backup', title: 'Backup and restore', summary: 'Protect the database and uploaded files, then rehearse recovery on an isolated host.' },
  { path: 'self-hosting/upgrading', title: 'Upgrading', summary: 'Prepare a release, update your stack and plan recovery.' },
] as const;

/** The guides about running a server, listed on their own index. */
export const selfHostingGuides = guides.filter(guide => guide.path.startsWith('self-hosting/'));
/** The guides about building an application on its own framework. */
export const frameworkGuides = guides.filter(guide => guide.path.startsWith('guides/') && !['guides/getting-started', 'guides/edge-functions'].includes(guide.path));

/** Locate a guide independently of the Starlight collection. */
export function guideFor(id: string) {
  return guides.find(guide => id === 'docs/' + guide.path || id.startsWith('docs/' + guide.path + '/'));
}
