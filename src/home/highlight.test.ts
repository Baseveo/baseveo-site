import assert from 'node:assert/strict';
import { test } from 'node:test';
import { highlight } from './highlight.ts';

test('a comment is coloured as a comment', () => {
  assert.equal(highlight('// note'), '<span class="token-comment">// note</span>');
});

test('a string is coloured as a string', () => {
  assert.equal(highlight("from('todos')"), "from(<span class=\"token-string\">'todos'</span>)");
});

test('a keyword is coloured, but not inside a longer name', () => {
  assert.equal(highlight('const constant'), '<span class="token-keyword">const</span> constant');
});

test('markup in a sample is escaped', () => {
  assert.equal(highlight('a < b && c'), 'a &lt; b &amp;&amp; c');
});
