// Uses the application of a guide that runs only in the browser as two people would. Start its
// production build on a local Baseveo project, then:
//   BASEVEO_SERVICE_ROLE_KEY=<key> node scripts/check-browser-guide-app.mjs http://localhost:4173 <build folder> [chromium path]
// The build folder is the one a web server would publish: it must hold no privileged key.
// Run it on the development server too: that is where React runs effects twice. A local gateway
// allows 30 sign-ins a minute, and one run makes 7: wait a minute after three runs.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const [address, build, executablePath] = process.argv.slice(2);
const serviceRoleKey = process.env.BASEVEO_SERVICE_ROLE_KEY;
if (!address || !build || !serviceRoleKey) {
  throw new Error('Usage: BASEVEO_SERVICE_ROLE_KEY=<key> node scripts/check-browser-guide-app.mjs <address> <build folder> [chromium path]');
}
const password = 'correct horse battery';
const run = Date.now();
const markup = '<img src=x onerror="document.title=1">';
const browser = await chromium.launch({ executablePath });
const pages = [];

async function visitor(name) {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  pages.push(page);
  const problems = [];
  page.on('pageerror', error => problems.push(error.message));
  await page.goto(address);
  await page.getByLabel('Password').waitFor();
  return { page, problems, email: `${name}-${run}@example.com` };
}

async function send({ page, email }, button, secret = password) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(secret);
  await page.getByRole('button', { name: button }).click();
}

async function add({ page }, title) {
  await page.getByLabel('Title').fill(title);
  await page.getByRole('button', { name: 'Add' }).click();
}

const rows = ({ page }) => page.getByRole('listitem');
const alert = ({ page }) => page.getByRole('alert').filter({ hasText: /\w/ }).first();
const session = ({ page }) => page.evaluate(() => JSON.stringify(localStorage));

try {
  const files = readdirSync(build, { recursive: true }).map(name => join(build, name)).filter(name => statSync(name).isFile());
  assert(files.length > 0, 'the build is empty');
  for (const file of files) assert(!readFileSync(file).includes(serviceRoleKey), 'the build holds the service_role key: ' + file);
  console.log('no privileged key in the build');

  const alice = await visitor('alice');
  const bob = await visitor('bob');
  await send(alice, 'Sign up');
  await alice.page.getByText('Nothing to do.').waitFor();
  await add(alice, 'alice-milk');
  await rows(alice).filter({ hasText: 'alice-milk' }).waitFor();
  await alice.page.getByText('Nothing to do.').waitFor({ state: 'hidden' });
  assert.equal(await alice.page.getByLabel('Title').inputValue(), '', 'the field keeps the title it sent');
  await add(alice, markup);
  await rows(alice).nth(1).waitFor();
  assert.equal(await rows(alice).nth(1).textContent(), markup, 'a title is not shown as text');
  await send(bob, 'Sign up');
  await bob.page.getByText('Nothing to do.').waitFor();
  assert.equal(await rows(bob).count(), 0, 'Bob sees the rows of Alice');
  console.log('Alice adds and reads her rows, once each, and Bob does not see them');

  await alice.page.reload();
  await rows(alice).nth(1).waitFor();
  assert.equal(await rows(alice).count(), 2, 'a row was added twice');
  console.log('a reload keeps the session');

  await alice.page.route('**/rest/v1/**', route => route.request().method() === 'POST'
    ? route.fulfill({ status: 403, json: { error: 'permission_denied', message: 'refused by the check' } })
    : route.fallback());
  await add(alice, 'refused');
  await alert(alice).waitFor();
  assert.equal(await rows(alice).count(), 2, 'a refused row is shown');
  assert.equal(await alice.page.getByLabel('Title').inputValue(), 'refused', 'a refused title is lost');
  await alice.page.unroute('**/rest/v1/**');
  await alice.page.getByRole('button', { name: 'Add' }).click();
  await rows(alice).nth(2).waitFor();
  assert.equal(await alert(alice).count(), 0, 'the message stays after a success');
  console.log('a refused write shows a message, keeps the title and can be sent again');

  await alice.page.route('**/rest/v1/**', route => route.abort());
  await alice.page.reload();
  await alert(alice).waitFor();
  await alice.page.unroute('**/rest/v1/**');
  await alice.page.reload();
  await rows(alice).nth(2).waitFor();
  console.log('a failed read shows a message');

  assert.match(await session(alice), /refresh_token/);
  await alice.page.getByRole('button', { name: 'Sign out' }).click();
  await alice.page.getByLabel('Password').waitFor();
  assert.equal(await rows(alice).count(), 0, 'rows stay after the sign-out');
  assert.doesNotMatch(await session(alice), /refresh_token/);
  await send(alice, 'Sign in', 'a wrong password');
  await alert(alice).waitFor();
  console.log('a sign-out clears the list and the session, and a wrong password shows a message');

  // The next user of the same page.
  await send({ page: alice.page, email: bob.email }, 'Sign in');
  await alice.page.getByText('Nothing to do.').waitFor();
  assert.equal(await rows(alice).count(), 0);
  assert.equal(await alert(alice).count(), 0, 'the message of the sign-in form stays');
  console.log('the next user of the page starts from their own list');

  // A server that asks for a confirmation, then the link of its email.
  const carol = await visitor('carol');
  let opened;
  await carol.page.route('**/auth/v1/signup', async route => {
    opened = await (await route.fetch()).json();
    await route.fulfill({ json: { confirmation_sent: true } });
  });
  await send(carol, 'Sign up');
  await alert(carol).filter({ hasText: 'Open the link' }).waitFor();
  const links = [];
  await carol.page.route('**/auth/v1/verify', async route => {
    if (route.request().method() !== 'POST') return route.fallback();
    links.push(route.request().postDataJSON());
    await route.fulfill({ json: opened, headers: { 'access-control-allow-origin': '*' } });
  });
  await carol.page.goto(address + '/?type=signup&token=from-the-email');
  await carol.page.getByText('Nothing to do.').waitFor();
  assert.deepEqual(links, [{ type: 'signup', token: 'from-the-email' }], 'the link is not opened exactly once');
  assert(!carol.page.url().includes('token'), 'the token stays in the address');
  console.log('a confirmation link is announced, opens the session once and leaves the address');

  for (const { problems } of [alice, bob, carol]) assert.deepEqual(problems, []);
} catch (error) {
  // What the application says explains most failures, such as a limit of the gateway.
  for (const page of pages) console.error('shown:', await page.getByRole('alert').allTextContents().catch(() => []));
  throw error;
} finally {
  await browser.close();
}
