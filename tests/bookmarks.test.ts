import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatBookmark,
  normalizeUrl,
  parseStoredBookmarks,
  nextSlug,
} from '../src/lib/bookmarks.ts';

test('URL with and without https normalizes to the same value', () => {
  assert.equal(normalizeUrl('example.com'), normalizeUrl('https://example.com'));
  assert.equal(normalizeUrl('example.com'), 'https://example.com/');
});

test('loading empty storage recovers as an empty list', () => {
  assert.deepEqual(parseStoredBookmarks(null), []);
  assert.deepEqual(parseStoredBookmarks(''), []);
});

test('loading corrupted or non-array storage recovers safely', () => {
  assert.deepEqual(parseStoredBookmarks('{bad json'), []);
  assert.deepEqual(parseStoredBookmarks('"legacy string"'), []);
  assert.deepEqual(parseStoredBookmarks('42'), []);
  assert.deepEqual(parseStoredBookmarks('{"url":"https://example.com","slug":"mona-1"}'), []);
});

test('loading legacy or malformed array values drops invalid entries', () => {
  assert.deepEqual(
    parseStoredBookmarks(JSON.stringify([
      { url: 'https://example.com', slug: 'mona-1' },
      { url: 'https://missing-slug.com' },
      null,
      'legacy',
    ])),
    [{ url: 'https://example.com', slug: 'mona-1' }],
  );
});

test('saved bookmark formats with the exact separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});

test('base62 slugs use the mona prefix', () => {
  assert.equal(nextSlug(1), 'mona-1');
  assert.equal(nextSlug(62), 'mona-10');
});
