import assert from 'node:assert/strict';
import test from 'node:test';
import { chapters, guidePages, withStartup } from './generate.ts';
import { frameworkGuides, guideFor, selfHostingGuides } from './catalog.ts';

const production = 'self-hosting/production';

test('shell comments do not create chapters', () => {
  const source = 'Intro\n## Logs\n```bash\n## Comment\ncommand\n```';

  assert.deepEqual(chapters(source).map(section => section.slug), ['', 'logs']);
});

test('chapters with equivalent URLs cannot overwrite each other', () => {
  assert.throws(() => chapters('## Data!\nCopy\n## Data\nRead'), /Duplicate/);
});

test('an unfinished command block cannot hide the next chapter', () => {
  assert.throws(() => chapters('## Start\n```bash\nrun\n## Stop'), /Unclosed/);
});

test('cross-chapter links keep the target subsection', () => {
  const source = 'Intro\n## Server\n[Details](#ports)\n## Setup\nSettings\n### Ports\nList';

  const pages = guidePages(production, source);

  assert.ok(pages.get('server')?.includes('[Details](/docs/self-hosting/production/setup/#ports)'));
});

test('unknown section links stop publication of a broken guide', () => {
  assert.throws(() => guidePages(production, 'Intro\n## Start\n[Details](#missing)'), /Unknown guide link/);
});

test('the startup commands follow the CLI README verbatim', () => {
  const code = '```bash\ncd app\nbaseveo init --project-id demo\nbaseveo start\n```';

  assert.equal(withStartup('<!-- cli:startup -->', 'Intro\n' + code), code);
});

test('a removed CLI startup example requires review', () => {
  assert.throws(() => withStartup('<!-- cli:startup -->', 'Intro'), /Review the CLI/);
});

test('a missing SQL example cannot silently shift the remaining example labels', () => {
  const source = 'Intro\n## Create a table\n```bash\nbaseveo db push\n```';

  assert.throws(() => guidePages('guides/getting-started', source), /Review guide examples/);
});

test('restore commands remain inside their ordered instructions', () => {
  const procedure = '1. Prepare\n2. Restore\n   ```bash\n   restore backup\n   ```';

  const pages = guidePages('self-hosting/backup', 'Intro\n## Restore\n' + procedure);

  assert.ok(pages.get('restore')?.endsWith(procedure + '\n'));
});

test('every production chapter belongs to the same guide', () => {
  assert.equal(guideFor('docs/self-hosting/production/secrets')?.path, production);
});

test('the indexes list every guide once, frameworks apart from servers', () => {
  assert.deepEqual(frameworkGuides.map(guide => guide.title), ['Next.js', 'Nuxt', 'SvelteKit', 'TanStack Start', 'React', 'Vue', 'Angular', 'Astro', 'SolidJS', 'JavaScript', 'Server rendering']);
  assert(selfHostingGuides.every(guide => guide.path.startsWith('self-hosting/')));
  assert.equal(selfHostingGuides[0].path, production);
});
