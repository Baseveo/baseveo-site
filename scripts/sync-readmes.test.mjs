import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const repos = ['gateway', 'auth', 'rest', 'realtime', 'storage', 'meta', 'js', 'cli', 'infra'];

test('a build never replaces references with placeholders', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'baseveo-docs-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'src/home'), { recursive: true });
  mkdirSync(join(cwd, 'scripts'));
  copyFileSync(new URL('./sync-readmes.mjs', import.meta.url), join(cwd, 'scripts/sync-readmes.mjs'));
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
    writeFileSync(join(folder, 'README.md'), '# Title\n\nExample for ' + repo);
  }
  run(script, '--strict');
  assert.match(readFileSync(output, 'utf8'), /Example for auth/);
  writeFileSync(join(cwd, 'repos/baseveo-infra/README.md'), '  ');
  assert.throws(() => run(script, '--strict'), /Empty reference/);
  rmSync(join(cwd, 'repos'), { recursive: true });
  run(script);
  assert.match(readFileSync(output, 'utf8'), /Example for auth/);
  writeFileSync(launch, 'export const repositoriesOpen = true;');
  writeFileSync(join(cwd, 'mock.mjs'), 'globalThis.fetch = async () => new Response("", {status: 404});');
  assert.throws(() => run('--import', './mock.mjs', script), /HTTP 404/);
  assert.match(readFileSync(output, 'utf8'), /Example for auth/);
  writeFileSync(join(cwd, 'mock.mjs'), 'globalThis.fetch = async url => new Response("Reference from " + url);');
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
  mkdirSync(join(cwd, 'scripts'));
  copyFileSync(new URL('./sync-readmes.mjs', import.meta.url), join(cwd, 'scripts/sync-readmes.mjs'));
  writeFileSync(join(cwd, 'src/home/launch.ts'), 'export const repositoriesOpen = false;');
  for (const repo of repos) {
    const folder = join(cwd, 'repos', 'baseveo-' + repo);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'README.md'), '# baseveo-' + repo + '\n\nBody of ' + repo + '\n');
  }

  execFileSync(process.execPath, ['scripts/sync-readmes.mjs', '--strict'], { cwd, stdio: 'pipe' });

  const page = readFileSync(join(cwd, 'src/content/docs/docs/reference/auth.md'), 'utf8');
  assert.doesNotMatch(page, /^# baseveo-auth$/m);
  assert.match(page, /^Body of auth$/m);
});
