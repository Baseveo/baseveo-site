/** Guide paths and reading order. Section names and examples come from the READMEs. */
export const guides = [
  { path: 'guides/getting-started', title: 'Getting started', summary: 'Start a local project, create your first table and query it from a TypeScript app.' },
  { path: 'self-hosting/production', title: 'Production install', summary: 'Configure a Linux server, secure Studio and check the deployment.' },
  { path: 'self-hosting/auth-only', title: 'Auth only', summary: 'Run sign-in alone in front of your own backend, then add the other services on the same data.' },
  { path: 'self-hosting/docker-compose', title: 'Docker Compose', summary: 'Run the stack from source or use released images. Configure Postgres and service access.' },
  { path: 'self-hosting/backup', title: 'Backup and restore', summary: 'Protect the database and uploaded files, then rehearse recovery on an isolated host.' },
  { path: 'self-hosting/upgrading', title: 'Upgrading', summary: 'Prepare a release, update your stack and plan recovery.' },
] as const;

/** Locate a guide independently of the Starlight collection. */
export function guideFor(id: string) {
  return guides.find(guide => id === 'docs/' + guide.path || id.startsWith('docs/' + guide.path + '/'));
}
