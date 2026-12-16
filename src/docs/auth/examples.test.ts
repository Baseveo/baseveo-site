import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accessFor, parameters, requestExamples, sdkExample } from './examples.ts';
import { groups } from './catalog.ts';

const operations = groups.flatMap(group => group.entries);
const admin = { method: 'DELETE', path: '/auth/v1/admin/users/{id}?soft=false', input: '`service_role` key', fields: [], response: '204' };

test('administrator credentials stay in a server header', () => {
  const operation = operations.find(item => item.slug === 'delete-user')!;

  const { http } = requestExamples(admin, operation);

  assert.equal(http, 'DELETE /auth/v1/admin/users/{id}?soft=true HTTP/1.1\nHost: api.example.com\napikey: $SERVICE_ROLE_KEY');
});

test('profile requests require the session in addition to the public key', () => {
  const operation = operations.find(item => item.slug === 'get-user')!;
  const request = { ...admin, method: 'GET', path: '/auth/v1/user', input: '`Authorization` header' };

  const { curl } = requestExamples(request, operation);

  assert.match(curl, /apikey: \$ANON_KEY[\s\S]+Authorization: Bearer \$ACCESS_TOKEN/);
});

test('the public signing keys do not require a project key', () => {
  const request = { ...admin, method: 'GET', path: '/auth/v1/.well-known/jwks.json', input: '' };

  assert.equal(accessFor(request), 'No API key');
});

test('verification allows a token instead of an email and code', () => {
  const operation = operations.find(item => item.slug === 'verify-email')!;
  const request = { ...admin, method: 'POST', path: '/auth/v1/verify', fields: ['type', 'token', 'email', 'code'] };

  const fields = parameters(request, operation);

  assert.deepEqual(fields.map(field => field.requirement), ['Required', 'Conditional', 'Conditional', 'Conditional']);
});

test('a multiline SDK example stops before the next method', () => {
  const example = 'await baseveo.auth.signUp({\n  email, password,\n});';
  const markdown = '## Authentication\n' + example + '\nawait baseveo.auth.signOut();';

  assert.equal(sdkExample(markdown, 'signUp'), example);
});

test('an undocumented SDK call cannot appear in the reference', () => {
  assert.throws(() => sdkExample('## Authentication\n', 'signUp'), /Missing SDK example/);
});

test('a truncated SDK snippet does not absorb the following operation', () => {
  const markdown = '## Authentication\nawait baseveo.auth.signUp({\nawait baseveo.auth.signOut();';

  assert.throws(() => sdkExample(markdown, 'signUp'), /Incomplete SDK example/);
});
