// Calls the functions of the edge functions guide on a running local project. Not run by CI. Usage:
//   node scripts/guide-app.mjs edge-functions ../my-app    writes them; then, in ../my-app:
//   printf 'STRIPE_KEY=sk_test_x\nSTRIPE_WEBHOOK_SECRET=whsec_test\n' > baseveo/functions/payments/.env
//   baseveo functions deploy
//   BASEVEO_ANON_KEY=... node ../baseveo-site/scripts/check-edge-functions.mjs
import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';

const url = process.env.BASEVEO_URL ?? 'http://localhost:54400';
const apikey = process.env.BASEVEO_ANON_KEY;
if (!apikey) throw new Error('BASEVEO_ANON_KEY is missing');

const call = (path, body, headers = {}) =>
  fetch(url + path, { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) });

async function signUp() {
  const response = await call('/auth/v1/signup', { email: `guide-${randomUUID()}@example.com`, password: 'correct horse battery' },
    { apikey, 'Content-Type': 'application/json' });
  const { access_token: token } = await response.json();
  assert.ok(token, 'the sign-up gave no session');
  return { apikey, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
}

const [alice, bob] = await Promise.all([signUp(), signUp()]);

const greeting = await (await call('/functions/v1/hello', { name: 'Alice' }, alice)).json();
assert.equal(greeting.message, 'Hello Alice');
assert.ok(greeting.user);
assert.equal((await call('/functions/v1/hello', {}, { apikey })).status, 401, 'hello is for signed-in users');

assert.equal((await call('/rest/v1/todos', { title: 'milk' }, alice)).status, 201);
assert.deepEqual(await (await call('/functions/v1/summary', {}, alice)).json(), { count: 1, titles: ['milk'] });
assert.deepEqual(await (await call('/functions/v1/summary', {}, bob)).json(), { count: 0, titles: [] });

const event = JSON.stringify({ id: 'evt_1', object: 'event', type: 'checkout.session.completed', data: { object: { id: 'cs_1' } } });
const time = Math.floor(Date.now() / 1000);
const signature = createHmac('sha256', 'whsec_test').update(`${time}.${event}`).digest('hex');
assert.equal((await call('/functions/v1/payments', event, { 'stripe-signature': `t=${time},v1=${signature}` })).status, 204);
assert.equal((await call('/functions/v1/payments', event + ' ', { 'stripe-signature': `t=${time},v1=${signature}` })).status, 400);

assert.equal((await call('/functions/v1/visit', {}, alice)).status, 204);

const started = performance.now();
const stream = await call('/functions/v1/count', {}, alice);
const parts = [];
let first;
for await (const part of stream.body.pipeThrough(new TextDecoderStream())) {
  first ??= performance.now() - started;
  parts.push(part);
}
assert.equal(parts.join(''), '1\n2\n3\n');
assert.ok(performance.now() - started - first > 400, 'the parts came together');

const queued = await (await call('/functions/v1/cleanup', {}, { ...alice, Prefer: 'respond-async' })).json();
let state;
do {
  await new Promise((next) => setTimeout(next, 300));
  state = await (await fetch(`${url}/functions/v1/executions/${queued.id}`, { headers: alice })).json();
} while (['queued', 'running'].includes(state.status));
assert.equal(state.status, 'succeeded');
console.log('The functions of the guide work.');
