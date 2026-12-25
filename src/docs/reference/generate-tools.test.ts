import assert from 'node:assert/strict';
import test from 'node:test';
import { readCommands, splitTables, toolPages } from './generate-tools.ts';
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
