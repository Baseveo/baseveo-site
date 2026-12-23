/** Runs public/install.sh against a fake curl that serves a release from a folder. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, test } from 'node:test';

const script = fileURLToPath(new URL('../public/install.sh', import.meta.url));
let folder;

function executable(path, content) {
  writeFileSync(path, content);
  chmodSync(path, 0o755);
}

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'install-'));
  for (const name of ['tools', 'release', 'tmp']) mkdirSync(join(folder, name));
  executable(join(folder, 'tools/curl'), `#!/bin/sh
for last; do :; done
echo "$last" >> "${folder}/urls"
case "$last" in */latest) printf %s https://github.com/Baseveo/baseveo-cli/releases/tag/v1.2.3; exit ;; esac
while [ "$1" != --output ]; do shift; done
cp "${folder}/release/\${last##*/}" "$2"
`);
  executable(join(folder, 'tools/uname'), '#!/bin/sh\n[ "$1" = -s ] && echo "$FAKE_OS" || echo "$FAKE_ARCH"\n');
  executable(join(folder, 'tools/sysctl'), '#!/bin/sh\necho "${FAKE_ROSETTA:-0}"\n');
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

function release(...names) {
  const lines = names.map(name => {
    const binary = `#!/bin/sh\necho "${name}"\n`;
    writeFileSync(join(folder, 'release', name), binary);
    return `${createHash('sha256').update(binary).digest('hex')}  ${name}\n`;
  });
  writeFileSync(join(folder, 'release/SHA256SUMS'), lines.join(''));
}

function install(env = {}, input = readFileSync(script)) {
  const result = spawnSync('sh', [], {
    input, encoding: 'utf8',
    env: { PATH: `${folder}/tools:/usr/bin:/bin`, HOME: folder, TMPDIR: join(folder, 'tmp'), FAKE_OS: 'Linux', FAKE_ARCH: 'x86_64', ...env },
  });
  assert.deepEqual(readdirSync(join(folder, 'tmp')), [], 'temporary files are removed');
  return result;
}
const installed = () => existsSync(join(folder, '.local/bin/baseveo'));

test('installs the latest version and says how to find it', () => {
  release('baseveo_v1.2.3_linux_amd64');
  const { status, stdout, stderr } = install();
  assert.equal(status, 0, stderr);
  assert.match(stdout, /Installed baseveo_v1\.2\.3_linux_amd64 in .*\/\.local\/bin\/baseveo/);
  assert.match(stdout, /is not on your PATH/);
  assert.deepEqual(readdirSync(join(folder, '.local/bin')), ['baseveo']);
});

test('installs the binary of each system', () => {
  for (const [FAKE_OS, FAKE_ARCH, FAKE_ROSETTA, name] of [
    ['Darwin', 'arm64', '0', 'darwin_arm64'], ['Darwin', 'x86_64', '0', 'darwin_amd64'],
    ['Darwin', 'x86_64', '1', 'darwin_arm64'], ['Linux', 'aarch64', '0', 'linux_arm64'],
  ]) {
    release(`baseveo_v1.2.3_${name}`);
    assert.match(install({ FAKE_OS, FAKE_ARCH, FAKE_ROSETTA }).stdout, new RegExp(`Installed baseveo_v1\\.2\\.3_${name}`));
  }
});

test('installs the chosen version in the chosen folder', () => {
  release('baseveo_v1.3.0-rc.1_linux_amd64');
  const directory = join(folder, 'my tools');
  const { status, stdout } = install({
    BASEVEO_VERSION: 'v1.3.0-rc.1', BASEVEO_INSTALL_DIR: directory, PATH: `${folder}/tools:/usr/bin:/bin:${directory}`,
  });
  assert.equal(status, 0);
  assert.ok(existsSync(join(directory, 'baseveo')));
  assert.doesNotMatch(stdout, /PATH/);
  assert.doesNotMatch(readFileSync(join(folder, 'urls'), 'utf8'), /latest/);
});

test('refuses a binary that does not match SHA256SUMS, or is not listed', () => {
  release('baseveo_v1.2.3_linux_amd64');
  writeFileSync(join(folder, 'release/baseveo_v1.2.3_linux_amd64'), 'changed');
  assert.match(install().stderr, /does not match SHA256SUMS/);
  writeFileSync(join(folder, 'release/SHA256SUMS'), '');
  const { status, stderr } = install();
  assert.equal(status, 1);
  assert.match(stderr, /does not match SHA256SUMS/);
  assert.ok(!installed());
});

test('keeps the installed version when a download fails', () => {
  release('baseveo_v1.2.3_linux_amd64');
  install();
  const { status, stderr } = install({ BASEVEO_VERSION: 'v9.9.9' });
  assert.equal(status, 1);
  assert.match(stderr, /cannot download/);
  assert.match(readFileSync(join(folder, '.local/bin/baseveo'), 'utf8'), /v1\.2\.3/);
});

test('refuses an unknown system and an invalid version', () => {
  assert.match(install({ FAKE_OS: 'FreeBSD' }).stderr, /supports macOS and Linux/);
  assert.match(install({ FAKE_ARCH: 'riscv64' }).stderr, /no binary for the riscv64/);
  for (const version of ['1.2.3', 'v1.2.3/../..', 'v1.2.3 x']) {
    assert.match(install({ BASEVEO_VERSION: version }).stderr, /is not a version/);
  }
  assert.ok(!existsSync(join(folder, 'urls')));
});

test('a script cut short installs nothing', () => {
  release('baseveo_v1.2.3_linux_amd64');
  const whole = readFileSync(script, 'utf8');
  for (const length of [0.3, 0.6, 0.9]) install({}, whole.slice(0, whole.length * length));
  assert.ok(!installed());
});
