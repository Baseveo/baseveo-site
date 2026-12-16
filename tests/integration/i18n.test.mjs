import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

test('Starlight loads the interface language without a missing collection warning', () => {
  const build = spawnSync('pnpm', ['run', 'build'], {
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', NO_COLOR: '1' },
    encoding: 'utf8',
  });

  if (build.error) throw build.error;
  const output = build.stdout + build.stderr;
  assert.equal(build.status, 0, output);
  assert.doesNotMatch(output, /The collection "i18n" does not exist or is empty/);
});
