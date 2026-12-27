import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findProblems } from './article-checks.ts';

const article = { title: 'A title', description: 'A description', body: '## Part\n\nText', cover: null };

test('a finished article has no problems', () => {
  assert.deepEqual(findProblems(article), []);
  assert.deepEqual(findProblems({ ...article, cover: { alternativeText: 'A desk' } }), []);
  assert.deepEqual(findProblems({}), []);
});

test('counts missing sources in all texts', () => {
  const [problem] = findProblems({ ...article, description: '[source needed]', body: 'Half of all CVs [Source needed]' });
  assert.match(problem, /2×/);
});

test('finds a heading of level 1, but not in code', () => {
  assert.equal(findProblems({ ...article, body: 'Text\n\n# Heading' }).length, 1);
  assert.equal(findProblems({ ...article, body: '```sh\n# a comment\n```\n\n#hashtag' }).length, 0);
});

test('knows where a code block starts and ends', () => {
  const problems = (body: string) => findProblems({ ...article, body }).length;
  assert.equal(problems('1. Run:\n\n   ```sh\n   # a comment\n   ```'), 0);
  assert.equal(problems('````md\n```\n# a\n```\n````'), 0);
  assert.equal(problems('```sh\n# no end'), 0);
  assert.equal(problems('```code```\n\n# Heading\n\n```sh\nls\n```'), 1);
});

test('finds pictures without alternative text', () => {
  assert.equal(findProblems({ ...article, cover: { alternativeText: ' ' } }).length, 1);
  assert.match(findProblems({ ...article, body: '![](/a.png) ![ok](/b.png) ![ ](/c.png)' })[0], /: 2\./);
});
