import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { guideFiles, writeGuideApp } from './guide-app.mjs';

const frameworks = {
  nextjs: 'app/page.tsx',
  nuxt: 'app/app.vue',
  sveltekit: 'src/routes/+page.server.ts',
  'tanstack-start': 'src/routes/index.tsx',
  react: 'src/App.tsx',
  vue: 'src/App.vue',
  angular: 'src/app/app.html',
  astro: 'src/pages/index.astro',
  solidjs: 'src/App.tsx',
  javascript: 'index.html',
};

test('a guide that shows a file twice is refused', () => {
  const block = '```ts title="a.ts"\nx\n```\n';

  assert.throws(() => guideFiles(block + block), /twice/);
});

for (const [name, page] of Object.entries(frameworks)) {
  test(`the ${name} guide becomes an application, without its example settings`, t => {
    const folder = mkdtempSync(join(tmpdir(), 'guide-'));
    t.after(() => rmSync(folder, { recursive: true }));
    writeFileSync(join(folder, 'package.json'), '{"scripts":{}}');

    writeGuideApp(name, folder);

    assert.match(readFileSync(join(folder, page), 'utf8'), /Todos|todos/);
    assert.throws(() => readFileSync(join(folder, '.env')), /ENOENT/);
    assert.throws(() => readFileSync(join(folder, '.env.local')), /ENOENT/);
    assert.throws(() => readFileSync(join(folder, 'src/environments/environment.development.ts')), /ENOENT/);
  });
}
