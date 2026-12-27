import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPreviewToken, previewToken } from './article-preview.ts';

test('a token opens only its own article', () => {
  const token = previewToken('one', 'secret');
  assert.equal(isPreviewToken(token, 'one', 'secret'), true);
  assert.equal(isPreviewToken(token, 'two', 'secret'), false);
  assert.equal(isPreviewToken(token, 'one', 'other secret'), false);
  assert.equal(isPreviewToken('', 'one', 'secret'), false);
});
