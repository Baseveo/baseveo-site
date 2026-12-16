// Turns the README of each Baseveo repository into a reference page, so that the API is
// documented in one place: next to its code. Usage: node scripts/sync-readmes.mjs [folder],
// where folder holds the repositories side by side (default: repos/; ../ works for a local
// checkout of every repository). Open builds require all reference content. While the
// repositories are private, the pages are generated from local checkouts and committed: a build
// without the checkouts, such as CI, keeps the committed page.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { repositoriesOpen } from '../src/home/launch.ts';

const args = process.argv.slice(2);
const offline = args.includes('--strict');
const source = args.find(arg => arg !== '--strict') ?? 'repos';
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

// Resolve all inputs before replacing a single page. CI without sibling
// checkouts may fetch public READMEs only after the repositories open.
const resolved = [];
for (const page of pages) {
  const readme = join(source, page.repo, 'README.md');
  const repoURL = `https://github.com/Baseveo/${page.repo}`;
  const out = join('src/content/docs', page.out);
  let content;
  if (existsSync(readme)) {
    content = readFileSync(readme, 'utf8');
  } else if (offline) {
    throw new Error(`Missing reference source: ${readme}`);
  } else if (repositoriesOpen) {
    const url = `https://raw.githubusercontent.com/Baseveo/${page.repo}/main/README.md`;
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'error' });
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    content = await response.text();
  } else if (existsSync(out)) {
    console.warn(`${readme} not found: keeping the committed ${out}`);
    continue;
  } else {
    throw new Error(`Missing reference source: ${readme}, and no committed ${out}. Run pnpm sync .. --strict with every repository checked out next to this one.`);
  }
  const body = absoluteLinks(content.replace(/^# .*\n+/, ''), page.repo);
  if (!body.trim()) throw new Error(`Empty reference source: ${readme}`);
  resolved.push({ page, repoURL, body, out });
}

for (const { page, repoURL, body, out } of resolved) {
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
  mkdirSync(join(out, '..'), { recursive: true });
  writeFileSync(out, front + '\n' + body);
}
