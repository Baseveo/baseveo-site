import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareSdk, readCommands, splitTables, toolPages } from './generate-tools.ts';
import { tableExamples } from './tools.ts';

const header = '| Command | Role |\n| --- | --- |\n';
const push = '| `baseveo db push [--dry-run]` | Lists migrations |';

test('CLI optional flags stay in the published syntax', () => {
  const commands = readCommands(header + push);

  assert.equal(commands.get('db push')?.syntax, 'baseveo db push [--dry-run]');
});

test('alternatives of a command are published without the escapes of the table', () => {
  const commands = readCommands(header + '| `baseveo functions new\\|deploy` | Runs functions |');

  assert.equal(commands.get('functions')?.syntax, 'baseveo functions new | deploy');
});

test('the migration name is an argument rather than a command', () => {
  const commands = readCommands(header + '| `baseveo migration new <name>` | Creates a file |');

  assert.equal(commands.get('migration new')?.role, 'Creates a file');
});

test('two rows cannot define the same command', () => {
  assert.throws(() => readCommands(header + push + '\n' + push), /Duplicate command/);
});

test('incomplete CLI rows stop synchronization', () => {
  assert.throws(() => readCommands(header + '| `baseveo init` |'), /Malformed command/);
});

test('a removed command cannot leave a stale navigation link', () => {
  const markdown = '## Commands\n\n' + header + push + '\n\n`--workdir folder`\n\nMigrations.';

  assert.throws(() => toolPages('cli', markdown), /Missing command: init/);
});

test('a moved SDK example requires a review of the task boundary', () => {
  assert.throws(() => splitTables('Filters:\nAnother schema exposed'), /Review README section boundary/);
});

test('splitting a shared SDK block keeps the write example fenced', () => {
  const markdown = "Read\nFilters:\nAnother schema exposed\n```ts\nread();\nawait baseveo\n  .from('members');\n```\nWithout a schema,";

  assert.equal(splitTables(markdown).Writes, "```ts\nawait baseveo\n  .from('members');\n```");
});

test('copying a read example never includes the following delete', () => {
  const code = "await baseveo\n  .from('todos')\n  .select();\nawait baseveo.from('todos').delete().eq('id', 4);";

  assert.equal(tableExamples(code)[0].statement, "await baseveo\n  .from('todos')\n  .select();");
});

function sdkSections() {
  return new Map([
    ['Tables', "Read\nFilters:\nAnother schema exposed\n```ts\nread();\nawait baseveo\n  .from('members');\n```\nWithout a schema,"],
    ['Administration', 'Admin\n\nThe access token lasts'],
    ['Authentication', 'Sign in'],
    ['Files', "```ts\nconst photos = baseveo.storage.from('photos');\n```"],
    ['Searching and sorting files', '```ts\nawait photos.listPage();\n```'],
    ['Uploads and paths', 'The type sent.'],
    ['Signed URLs', '```ts\nawait photos.createSignedUrl();\n```'],
  ]);
}

test('the upload notes stay on the page about files', () => {
  const sections = sdkSections();

  prepareSdk(sections);

  assert.match(sections.get('Files')!, /The type sent\.$/);
  assert.equal(sections.has('Uploads and paths'), false);
});

test('each file example declares the bucket it uses', () => {
  const sections = sdkSections();

  prepareSdk(sections);

  for (const heading of ['Searching and sorting files', 'Signed URLs']) {
    assert.match(sections.get(heading)!, /^```ts\nconst photos = .+;\n\nawait photos\./);
  }
});

test('a removed file section requires a review of the SDK reference', () => {
  const sections = sdkSections();
  sections.delete('Uploads and paths');

  assert.throws(() => prepareSdk(sections), /Missing SDK upload notes/);
});
