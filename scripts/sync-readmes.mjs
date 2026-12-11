// Turns the README of each Baseveo repository into a reference page, so that the API is
// documented in one place: next to its code. Usage: node scripts/sync-readmes.mjs [folder],
// where folder holds the repositories side by side (default: repos/; ../ works for a local
// checkout of every repository). A missing README gives a
// page that links to the repository, so that the site still builds.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const source = process.argv[2] ?? 'repos';
const pages = [
  { repo: 'baseveo-gateway', out: 'docs/reference/gateway.md', title: 'Gateway', description: 'Routes, API keys, tokens and rate limits.' },
  { repo: 'baseveo-auth', out: 'docs/reference/auth.md', title: 'Auth API', description: 'Sign-up, sign-in, OAuth, magic links, second factor, administration.' },
  { repo: 'baseveo-rest', out: 'docs/reference/rest.md', title: 'REST API', description: 'The API generated from your Postgres schema, under RLS.' },
  { repo: 'baseveo-realtime', out: 'docs/reference/realtime.md', title: 'Realtime API', description: 'Row changes, broadcast and presence over WebSocket.' },
  { repo: 'baseveo-storage', out: 'docs/reference/storage.md', title: 'Storage API', description: 'Buckets, files, signed URLs and policies.' },
  { repo: 'baseveo-meta', out: 'docs/reference/meta.md', title: 'Meta API', description: 'Catalog and SQL for Studio, service_role only.' },
  { repo: 'baseveo-js', out: 'docs/reference/js-sdk.md', title: 'JavaScript SDK', description: 'The @baseveo/baseveo-js client.' },
  { repo: 'baseveo-cli', out: 'docs/reference/cli.md', title: 'CLI', description: 'Local stack per project, migrations and generated types.' },
  { repo: 'baseveo-infra', out: 'docs/self-hosting/docker-compose.md', title: 'Docker Compose', description: 'Run the whole stack on one server.' },
];

// Relative links of a README point into its repository: make them absolute.
function absoluteLinks(markdown, repo) {
  return markdown.replace(/\]\((?!https?:|mailto:|#)([^)\s]+)\)/g, (_, target) =>
    `](https://github.com/Baseveo/${repo}/blob/main/${target.replace(/^\.\//, '')})`);
}

for (const page of pages) {
  const readme = join(source, page.repo, 'README.md');
  const repoURL = `https://github.com/Baseveo/${page.repo}`;
  let body;
  if (existsSync(readme)) {
    // The README's own title becomes the page title.
    body = absoluteLinks(readFileSync(readme, 'utf8').replace(/^# .*\n+/, ''), page.repo);
  } else {
    console.warn(`${readme} not found: page ${page.out} links to the repository`);
    body = `See the README of [${page.repo}](${repoURL}).\n`;
  }
  const front = [
    '---',
    `title: ${JSON.stringify(page.title)}`,
    `description: ${JSON.stringify(page.description)}`,
    `editUrl: ${JSON.stringify(`${repoURL}/edit/main/README.md`)}`,
    '---',
    '',
    `:::note\nGenerated from the README of [${page.repo}](${repoURL}), which is the reference.\n:::`,
    '',
  ].join('\n');
  const out = join('src/content/docs', page.out);
  mkdirSync(join(out, '..'), { recursive: true });
  writeFileSync(out, front + '\n' + body);
}
