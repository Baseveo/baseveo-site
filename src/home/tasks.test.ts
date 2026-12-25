import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tasks, users, visibleTasks } from './tasks.ts';

for (const user of users) {
  test(`the owner policy limits ${user} to their own tasks`, () => {
    const visible = visibleTasks(user, true);
    assert.equal(visible.length, 2);
    assert.ok(visible.every((task) => task.owner === user));
  });

  test(`turning off the policy shows ${user} the whole table`, () => {
    assert.deepEqual(visibleTasks(user, false), tasks);
  });
}

test('a reader with no matching tasks sees an empty result', () => {
  assert.deepEqual(visibleTasks('Guest', true), []);
});
