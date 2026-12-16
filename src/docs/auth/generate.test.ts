import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readRoutes } from './generate.ts';

const header = '| Method and route | Body | Response |\n| --- | --- | --- |\n';

test('token grants with the same path remain distinct operations', () => {
  const table = header + '| `POST /token?grant_type=password` | | 200 |\n| `POST /token?grant_type=pkce` | | 200 |';

  const routes = readRoutes(table);

  assert.deepEqual([...routes.keys()], ['POST /token?grant_type=password', 'POST /token?grant_type=pkce']);
});

test('changing a query default keeps the same page and updates its URL', () => {
  const table = header + '| `GET /admin/users?page=2` | `service_role` key | 200 |';

  const routes = readRoutes(table);

  assert.equal(routes.get('GET /admin/users')?.path, '/admin/users?page=2');
});

test('duplicate routes cannot overwrite an existing operation', () => {
  const row = '| `GET /user` | | 200 |';

  assert.throws(() => readRoutes(header + row + '\n' + row), /Duplicate Auth route/);
});

test('a malformed route fails generation instead of silently vanishing', () => {
  assert.throws(() => readRoutes(header + '| POST /signup | | 201 |'), /Invalid Auth route/);
});
