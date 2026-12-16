import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMessage, visibleMessages, initialMessages } from './messages.ts';

const note = { author: 'Sam', body: 'Private draft', shared: false } as const;

test('a private note is absent from the other client', () => {
  const history = addMessage([], note, 'Sam');

  assert.deepEqual(visibleMessages(history, 'Alice'), []);
});

test('authors see their own private notes', () => {
  const history = addMessage([], note, 'Sam');

  assert.deepEqual(visibleMessages(history, 'Sam'), [note]);
});

test('a shared message reaches the other signed-in client', () => {
  const shared = { ...note, shared: true };

  assert.deepEqual(visibleMessages(addMessage([], shared, 'Alice'), 'Alice'), [shared]);
});

test('blank messages leave the conversation unchanged', () => {
  assert.equal(addMessage(initialMessages, { ...note, body: '  ' }, 'Sam'), initialMessages);
});

test('oversized messages are refused even outside the input control', () => {
  assert.equal(addMessage(initialMessages, { ...note, body: 'x'.repeat(161) }, 'Sam'), initialMessages);
});

test('the playground retains only the latest fifty messages', () => {
  const history = Array.from({ length: 50 }, () => note);

  assert.equal(addMessage(history, note, 'Sam').length, 50);
});

test('resetting to the sample history cannot retain visitor text', () => {
  const snapshot = structuredClone(initialMessages);
  const updated = addMessage(initialMessages, note, 'Sam');

  assert.deepEqual(updated.slice(0, -1), snapshot);
  assert.deepEqual(initialMessages, snapshot);
});

test('a private note never evicts an older message from another reader’s full inbox', () => {
  const inbox = Array.from({ length: 50 }, () => ({ ...note, shared: true }));

  assert.equal(addMessage(inbox, note, 'Alice'), inbox);
});
