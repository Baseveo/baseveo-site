// Uses the application of a framework guide as two people would, in real browsers. Start two
// instances of its production build on the same Baseveo project, with the first one as the
// trusted origin, then:
//   node scripts/check-guide-app.mjs http://localhost:3000 http://localhost:3001 [chromium path]
// Cookies ignore ports: the second instance gets the session opened on the first one.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const [first, second, executablePath] = process.argv.slice(2);
if (!first || !second) throw new Error('Usage: node scripts/check-guide-app.mjs <first instance> <second instance> [chromium path]');
const secrets = ['bvs_', process.env.BASEVEO_ANON_KEY, process.env.BASEVEO_APPLICATION_KEY].filter(Boolean);
const password = 'correct horse battery';
const run = Date.now();
const browser = await chromium.launch({ executablePath });

async function visitor(name) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(first, { waitUntil: 'networkidle' });
  return { context, page, email: `${name}-${run}@example.com` };
}

async function send({ page, email }, button, secret = password) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(secret);
  await page.getByRole('button', { name: button }).click();
}

async function add({ page }, title) {
  await page.getByLabel('Title').fill(title);
  await page.getByRole('button', { name: 'Add' }).click();
  await page.getByRole('listitem').filter({ hasText: title }).waitFor();
}

/** What the server sends, before any script runs. */
async function html({ context }, instance) {
  const response = await context.request.get(instance);
  const body = await response.text();
  for (const secret of secrets) assert(!body.includes(secret), 'the page holds a secret');
  assert.match(response.headers()['cache-control'] ?? '', /no-store/, 'a cache may keep the page');
  assert.equal(response.status(), 200);
  return body;
}

try {
  const alice = await visitor('alice');
  const bob = await visitor('bob');
  await send(alice, 'Sign up');
  await add(alice, 'alice-milk');
  await send(bob, 'Sign up');
  await bob.page.getByText('Nothing to do.').waitFor();
  await add(bob, 'bob-bread');
  console.log('two accounts signed up and added a row');

  const pages = await Promise.all(Array.from({ length: 100 }, (_, index) =>
    html(index % 2 ? alice : bob, index % 4 < 2 ? first : second)));
  pages.forEach((body, index) => {
    assert(body.includes(index % 2 ? 'alice-milk' : 'bob-bread'), 'a signed-in page lacks its rows');
    assert(!body.includes(index % 2 ? 'bob-bread' : 'alice-milk'), 'a page shows the rows of someone else');
  });
  console.log('100 pages at once, on two instances: each with its own rows and no secret');

  const [cookie] = await alice.context.cookies(first);
  assert.equal((await alice.context.cookies(first)).filter((item) => item.value.startsWith('bvs_')).length, 1);
  assert(cookie.httpOnly && cookie.sameSite === 'Lax' && cookie.path === '/', 'the cookie is not protected');
  await alice.page.getByRole('button', { name: 'Sign out' }).click();
  await alice.page.getByLabel('Password').waitFor();
  assert.equal((await alice.context.cookies(first)).filter((item) => item.value.startsWith('bvs_')).length, 0);
  await alice.context.addCookies([cookie]);
  for (const instance of [first, second]) {
    const body = await html(alice, instance);
    assert(!body.includes('alice-milk') && body.includes('Sign in'), 'a cookie copied before the sign-out still works');
  }
  console.log('signed out: a copy of the cookie opens nothing, on either instance');

  await alice.page.goto(first, { waitUntil: 'networkidle' });
  await send(alice, 'Sign in', 'a wrong password');
  await alice.page.getByRole('alert').filter({ hasText: /\w/ }).first().waitFor();
  assert.equal(await alice.page.getByRole('listitem').count(), 0);
  await send(alice, 'Sign in');
  await alice.page.getByRole('listitem').filter({ hasText: 'alice-milk' }).waitFor();
  console.log('a wrong password is refused with a message, then the right one signs in');
} finally {
  await browser.close();
}
