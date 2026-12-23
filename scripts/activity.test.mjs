import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, shares } from './render-activity.mjs';

const date = new Date('2026-03-05T17:03:00Z');
const empty = { commits: 0, pullRequests: 0, reviews: 0, issues: 0 };

test('new year with no contributions', () => {
  assert.deepEqual(shares(empty), [0,0,0,0]);
  const svg = render(empty, date);
  const art = [...svg.matchAll(/href="data:image\/jpeg;base64,([^"]+)"/g)];
  assert.equal(art.length, 4);
  for (const [, data] of art) {
    assert.equal(Buffer.from(data, 'base64').readUInt16BE(), 0xffd8);
  }
  assert.doesNotMatch(svg.replace(/data:image\/jpeg;base64,[^"]+/g, ''), /NaN|undefined/);
  assert.equal(svg.match(/>0%<\/text>/g)?.length, 4);
});
test('rounding preserves the whole distribution', () => {
  assert.deepEqual(shares({...empty,commits:105,pullRequests:3}), [97,3,0,0]);
  assert.deepEqual(shares({...empty,commits:1,reviews:1,issues:1}), [34,0,33,33]);
});
test('both layouts use the same totals and local time', () => {
  for (const mobile of [false,true]) {
    const svg = render({ commits: 1245, pullRequests: 4, reviews: 2, issues: 7 },date,mobile);
    assert.match(svg, /1245 commits, 4 pull requests, 2 code reviews, 7 issues/);
    assert.match(svg, />1,245<\/text>/);
    assert.match(svg, /06 MAR, 00:03 WIB/);
    assert.ok(svg.includes(mobile ? 'viewBox="0 0 490 861"' : 'viewBox="0 0 974 463"'));
  }
});
test('a missing metric cannot wipe out the published counts', () => {
  assert.throws(() => render({...empty,reviews:null},date), /Invalid/);
});
