import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readRoutes, responseList } from './generate.ts';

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

test('a response that tells a state keeps one line per status', () => {
  assert.equal(responseList('Whether it is ready: 200, or 503 when it is not'), '- `200` when it is ready\n- `503` when it is not');
  assert.equal(responseList('201 and a session; 409 when the address is taken'), '- `201` a session\n- `409` when the address is taken');
});
