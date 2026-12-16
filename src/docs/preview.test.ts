import assert from 'node:assert/strict';
import { test } from 'node:test';
import { documentationBanner } from './preview.ts';

test('the preview explains why the CLI cannot be downloaded', () => {
  const banner = documentationBanner(false);

  assert.match(banner?.content ?? '', /CLI downloads/);
});

test('the preview notice disappears when the repositories open', () => {
  assert.equal(documentationBanner(true), undefined);
});
