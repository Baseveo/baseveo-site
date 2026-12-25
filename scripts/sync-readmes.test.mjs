import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { guides } from '../src/docs/guides/catalog.ts';
import { references } from '../src/docs/reference/catalog.ts';
import { applicationRoutes, groups, internalRoutes, topics } from '../src/docs/auth/catalog.ts';

function installGenerator(cwd) {
  mkdirSync(join(cwd, 'scripts'));
  mkdirSync(join(cwd, 'src/docs/guides'), { recursive: true });
  for (const guide of guides) {
    const folder = 'src/docs/guides/' + guide.path.split('/')[1];
    if (folder.endsWith('/docker-compose')) continue;
    mkdirSync(join(cwd, folder));
    const startup = folder.endsWith('/getting-started') ? '<!-- cli:startup -->' : '';
    writeFileSync(join(cwd, folder, 'README.md'), 'Intro\n\n## Example\n\nGuide text\n' + startup);
  }
  mkdirSync(join(cwd, 'src/docs/auth'), { recursive: true });
  mkdirSync(join(cwd, 'src/docs/reference'));
  for (const path of ['scripts/sync-readmes.mjs', 'src/docs/guides/catalog.ts', 'src/docs/guides/generate.ts', 'src/docs/reference/generate.ts', 'src/docs/reference/generate-tools.ts', 'src/docs/reference/tools.ts', 'src/docs/reference/catalog.ts', 'src/docs/auth/generate.ts', 'src/docs/auth/catalog.ts']) {
    copyFileSync(new URL('../' + path, import.meta.url), join(cwd, path));
  }
}

// Minimal contracts let the sync tests exercise both offline and fetched sources.
function authSource(intro) {
  const operations = groups.flatMap(group => group.entries);
  const routes = operations.map(operation =>
    '| `' + operation.route + '` | ' + JSON.stringify(operation.body ?? {}) + ' | 200 |');
  routes.push(...[...applicationRoutes, ...internalRoutes].map(route => '| `' + route + '` | the server of an application | 200 for ' + route.split('/').at(-1) + ' |'));
  const errors = operations.flatMap(operation => operation.errors ?? []).map(error => '`' + error + '`');
  const providers = ['GOOGLE', 'GITHUB', 'APPLE', 'MICROSOFT', 'OIDC'].map(name => '| `OAUTH_' + name + '_CLIENT_ID` | | |');
  return [
    intro, '', '## API', '', 'Gateway prefix `/auth/v1`', '',
    '| Method and route | Body | Response |', '| --- | --- | --- |', ...routes,
    '', 'Admin calls', '', 'Access tokens are signed twice.',
    ...Object.values(topics).map(title => '## ' + title + '\nTopic'),
    '## Errors', errors.join(', '), '## Configuration', ...providers,
  ].join('\n');
}

function toolSource(repo, intro) {
  const reference = references[repo === 'js' ? 'js-sdk' : repo];
  const entries = reference.groups.flatMap(group => group.entries);
  const example = '```ts\nawait client.read();\n```';
  const sections = new Map(Object.values(reference.topics).map(title => [title, 'Topic']));
  if (repo === 'cli') {
    sections.set('Starting a project', '```bash\ncd app\nbaseveo init\nbaseveo start\n```');
    sections.set('Types for the SDK', 'baseveo gen types -o src/database.ts');
    sections.set('Commands', [
      '| Command | Role |', '| --- | --- |',
      ...entries.map(item => '| `baseveo ' + item.title + (item.slug === 'db-push' ? ' [--dry-run]' : '') + '` | Task |'),
      '', '`--workdir folder` chooses the project.', '', 'Migration notes.',
    ].join('\n'));
  } else {
    for (const entry of entries) {
      if (!['filters', 'relations', 'writes', 'validation'].includes(entry.slug)) sections.set(entry.source, example);
    }
    sections.set('Tables', [
      example, 'Filters:', example, 'Another schema exposed', "```ts\nawait client.read();\nawait baseveo\n  .from('members');\n```",
      'Without a schema,', example,
    ].join('\n\n'));
    sections.set('Administration', example + '\n\nThe access token lasts a while.');
    sections.set('Files', '```ts\nconst photos = client.bucket();\n```');
    sections.set('Uploads and paths', 'Topic');
    sections.set('Generated types', '`baseveo gen types -o src/database.ts`');
  }
  return [intro, ...Array.from(sections, ([title, body]) => '## ' + title + '\n\n' + body)].join('\n\n');
}

function sourceFor(repo, intro) {
  if (repo === 'js' || repo === 'cli') return toolSource(repo, intro);
  if (repo === 'auth') return authSource(intro);
  const reference = references[repo];
  if (repo === 'infra') return intro + '\n\n## Prerequisites\n\nDocker';
  const operations = reference.groups.flatMap(group => group.entries);
  const subjects = {
    Errors: operations.flatMap(item => item.errors).map(code => '`' + code + '`').join(', ') || 'Errors',
    Headers: 'Upsert: `PUT /{table}?id=eq.1` replaces a row.',
    Routes: '`GET /healthz` answers without a key: `{"service":"gateway"}`',
    Protocol: [
      'ws://<project>/realtime/v1/websocket?apikey=<key>', '```json',
      ...operations.map(item => JSON.stringify({ type: item.route.split(' ')[1] })), '```',
      'Server to client: `authenticated`, `subscribed`, `unsubscribed`, `joined`, `ack`, `left`, `pong`',
      '```json', '{"type": "change"}', '{"type": "presence_state"}', '{"type": "presence_diff"}', '{"type": "broadcast"}', '```',
    ].join('\n'),
  };
  const routes = operations.filter(item => item.route !== 'PUT /{table}');
  return [
    intro, '', '## API', '', 'Gateway `/' + repo + '/v1` `service_role`', '',
    '| Method | Effect | Success |', '| --- | --- | --- |',
    ...routes.map(item => {
      const effect = ['signed-download', 'signed-upload', 'public-download'].includes(item.slug) ? 'without a key or identity' : 'example';
      return '| `' + item.route + '` | ' + effect + ' | 200 |';
    }),
    ...(repo === 'meta' ? ['| `/studio/folders`, `/studio/scripts` | see [Saved scripts](#saved-scripts) |'] : []),
    '', 'Every method on a table returns rows.',
    ...Object.values(reference.topics).map(title => '## ' + title + '\n' + (subjects[title] ?? 'Topic')),
  ].join('\n');
}

const repos = ['gateway', 'auth', 'rest', 'realtime', 'storage', 'meta', 'js', 'cli', 'infra'];

test('a build never replaces references with placeholders', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'baseveo-docs-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'src/home'), { recursive: true });
  installGenerator(cwd);
  const launch = join(cwd, 'src/home/launch.ts');
  const output = join(cwd, 'src/content/docs/docs/reference/auth.md');
  const run = (...args) => execFileSync(process.execPath, [...args], { cwd, stdio: 'pipe' });
  const script = 'scripts/sync-readmes.mjs';
  writeFileSync(launch, 'export const repositoriesOpen = false;');
  assert.throws(() => run(script), /no committed/);
  assert.throws(() => run(script, '--strict'), /Missing reference/);
  for (const repo of repos) {
    const folder = join(cwd, 'repos', 'baseveo-' + repo);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'README.md'), sourceFor(repo, 'Example for ' + repo));
  }
  run(script, '--strict');
  assert.match(readFileSync(output, 'utf8'), /Example for auth/);
  writeFileSync(join(cwd, 'repos/baseveo-infra/README.md'), '  ');
  assert.throws(() => run(script, '--strict'), /Empty reference/);
  rmSync(join(cwd, 'repos'), { recursive: true });
  run(script);
  assert.match(readFileSync(output, 'utf8'), /Example for auth/);
  rmSync(join(cwd, 'src/content/docs/docs/reference/auth/sign-up.md'));
  assert.throws(() => run(script), /Missing committed reference page/);
  writeFileSync(launch, 'export const repositoriesOpen = true;');
  writeFileSync(join(cwd, 'mock.mjs'), 'globalThis.fetch = async () => new Response("", {status: 404});');
  assert.throws(() => run('--import', './mock.mjs', script), /HTTP 404/);
  assert.match(readFileSync(output, 'utf8'), /Example for auth/);
  const responses = Object.fromEntries(repos.map(repo => {
    const url = 'https://raw.githubusercontent.com/Baseveo/baseveo-' + repo + '/main/README.md';
    return [url, sourceFor(repo, 'Reference from ' + url)];
  }));
  writeFileSync(join(cwd, 'mock.mjs'), 'globalThis.fetch = async url => new Response(' + JSON.stringify(responses) + '[url]);');
  run('--import', './mock.mjs', script);
  for (const repo of repos) {
    const path = repo === 'infra' ? 'self-hosting/docker-compose' : 'reference/' + (repo === 'js' ? 'js-sdk' : repo);
    const page = readFileSync(join(cwd, 'src/content/docs/docs', path + '.md'), 'utf8');
    assert.ok(page.includes('Reference from https://raw.githubusercontent.com/Baseveo/baseveo-' + repo + '/main/README.md'));
  }
});

test('a reference page drops the title of its README', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'baseveo-docs-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'src/home'), { recursive: true });
  installGenerator(cwd);
  writeFileSync(join(cwd, 'src/home/launch.ts'), 'export const repositoriesOpen = false;');
  for (const repo of repos) {
    const folder = join(cwd, 'repos', 'baseveo-' + repo);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'README.md'), '# baseveo-' + repo + '\n\n' + sourceFor(repo, 'Body of ' + repo));
  }

  execFileSync(process.execPath, ['scripts/sync-readmes.mjs', '--strict'], { cwd, stdio: 'pipe' });

  const page = readFileSync(join(cwd, 'src/content/docs/docs/reference/auth.md'), 'utf8');
  assert.doesNotMatch(page, /^# baseveo-auth$/m);
  assert.match(page, /^description: "Body of auth"$/m);
  const signup = readFileSync(join(cwd, 'src/content/docs/docs/reference/auth/sign-up.md'), 'utf8');
  assert.match(signup, /"path":"\/auth\/v1\/signup"/);
  const sessions = readFileSync(join(cwd, 'src/content/docs/docs/reference/auth/server-rendered-sessions.md'), 'utf8');
  assert.match(sessions, /`GET \/auth\/v1\/session` \| 200 for session/);
  assert.doesNotMatch(sessions, /internal\/sessions/);
  const meta = join(cwd, 'src/content/docs/docs/reference/meta');
  assert.match(readFileSync(join(meta, 'saved-scripts.md'), 'utf8'), /title: "Saved scripts"/);
  assert.match(readFileSync(join(meta, 'list-migrations.md'), 'utf8'), /"path":"\/meta\/v1\/migrations"/);
});
