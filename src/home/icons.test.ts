import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { icons } from './icons.ts';

test('the night mode crescent is centered in its 24 pixel view box', async () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24">
    <path d="${icons.moon}" fill="none" stroke="black" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`;

  const { info } = await sharp(Buffer.from(svg)).trim().toBuffer({ resolveWithObject: true });

  const centerX = info.width / 2 - info.trimOffsetLeft!;
  const centerY = info.height / 2 - info.trimOffsetTop!;
  assert.ok(Math.abs(centerX - 12) <= 1 && Math.abs(centerY - 12) <= 1,
    `Expected center near (12, 12), got (${centerX}, ${centerY})`);
});
