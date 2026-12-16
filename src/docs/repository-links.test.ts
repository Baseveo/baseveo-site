import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPrivateRepositoryLink } from './repository-links.ts';

test('a link into a private repository is private', () => {
  assert.equal(isPrivateRepositoryLink('https://github.com/Baseveo/baseveo-cli/releases', []), true);
});

test('a link into a public repository is not private', () => {
  assert.equal(isPrivateRepositoryLink('https://github.com/Baseveo/baseveo-cli/releases', ['baseveo-cli']), false);
});

test('a raw README of a private repository is private', () => {
  assert.equal(isPrivateRepositoryLink('https://raw.githubusercontent.com/Baseveo/baseveo-auth/main/README.md', []), true);
});

test('a clone URL of a public repository is not private', () => {
  assert.equal(isPrivateRepositoryLink('https://github.com/Baseveo/baseveo-infra.git', ['baseveo-infra']), false);
});

test('the organization page is private while no repository is public', () => {
  assert.equal(isPrivateRepositoryLink('https://github.com/Baseveo', []), true);
});

test('the organization page is public once a repository is', () => {
  assert.equal(isPrivateRepositoryLink('https://github.com/Baseveo', ['.github']), false);
});

test('another GitHub organization is never private', () => {
  assert.equal(isPrivateRepositoryLink('https://github.com/pgbackrest/pgbackrest', []), false);
});

test('a link inside the site is never private', () => {
  assert.equal(isPrivateRepositoryLink('/docs/self-hosting/backup/', []), false);
});
