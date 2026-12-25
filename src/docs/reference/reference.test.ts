import assert from 'node:assert/strict';
import test from 'node:test';
import { referenceFor } from './catalog.ts';
import { httpExamples, sdkStatement, type Request } from './examples.ts';
import { readProtocol, readTable } from './generate.ts';

const header = '| Method | Effect | Success |\n| --- | --- | --- |\n';
const socket = 'ws://<project>/realtime/v1/websocket?apikey=<key>\n';
const frame = '```json\n{"type": "ping", "ref": "7"}\n```';
const request: Request = { method: 'GET', path: '/meta/v1/schemas', keyless: false, response: '' };

test('the OpenAPI root keeps the slash after the service prefix', () => {
  const routes = readTable(header + '| `GET /` | schema | 200 |');

  assert.equal(routes.get('GET /')?.path, '/');
});

test('changing a query example cannot silently replace an existing operation', () => {
  const table = header + '| `GET /items?limit=` | list | 200 |\n| `GET /items` | list | 200 |';

  assert.throws(() => readTable(table), /Duplicate route/);
});

test('a malformed success status blocks synchronization', () => {
  const table = header + '| `POST /items` | insert | OK |';

  assert.throws(() => readTable(table), /Missing result/);
});

test('catalog operations without a status column preserve the documented result', () => {
  const table = '| Method | Effect |\n| --- | --- |\n| `GET /schemas` | visible schemas |';

  assert.equal(readTable(table).get('GET /schemas')?.effect, 'visible schemas');
});

test('socket replies keep the fields documented by the server', () => {
  const protocol = readProtocol(socket + frame + '\nServer to client: `pong {ref}`');

  assert.equal(protocol.routes.get('WS ping')?.response, '`pong {ref}`');
});

test('a socket message without its documented reply stops the sync', () => {
  assert.throws(() => readProtocol(socket + frame), /Missing WebSocket reply/);
});

test('signed downloads carry the token without project or user credentials', () => {
  const operation = referenceFor('docs/reference/storage/signed-download')!.operation!;
  const signed = { ...request, path: '/storage/v1/sign/{bucket}/{name}', keyless: true };

  const examples = httpExamples('storage', signed, operation);

  assert.equal(examples.curl, 'curl -X GET "$BASEVEO_URL/storage/v1/sign/photos/alice/cat.jpg?token=$SIGNED_TOKEN"');
});

test('Meta requests use only the server key', () => {
  const operation = referenceFor('docs/reference/meta/schemas')!.operation!;

  const examples = httpExamples('meta', request, operation);

  assert.equal(examples.http, 'GET /meta/v1/schemas HTTP/1.1\nHost: api.example.com\napikey: $SERVICE_ROLE_KEY');
});

test('the SDK example keeps the chain but excludes the next operation', () => {
  const source = '\n## Tables\n```ts\nawait client\n  .select();\nawait client.delete();\n```';

  assert.equal(sdkStatement(source, 'Tables', '.select('), 'await client\n  .select();');
});

test('SDK tasks open the matching navigation group', () => {
  assert.equal(referenceFor('docs/reference/js-sdk/tables')?.group?.title, 'Postgres');
});

test('Storage keeps array and paged listings distinct and rejects duplicate variants', () => {
  const list = '| `GET /list/{bucket}?prefix=&limit=&offset=` | list | 200 |';
  const page = '| `GET /list/{bucket}?prefix=&search=&sort=&order=&limit=&after=` | search | 200 and `{"objects", "next_after"}` |';
  const table = header + page + '\n' + list;
  const routes = readTable(table);
  const listing = referenceFor('docs/reference/storage/list-files')!.operation!;
  const search = referenceFor('docs/reference/storage/search-files')!.operation!;

  assert.equal(routes.get(listing.route)?.response, '200');
  assert.match(routes.get(search.route)!.response, /next_after/);
  assert.throws(() => readTable(table + '\n' + list), /Duplicate route/);
  assert.throws(() => readTable(table + '\n' + page.replace('search=', 'sort=')), /Duplicate route/);
});
