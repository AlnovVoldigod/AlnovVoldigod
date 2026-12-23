import { readFile, writeFile } from 'node:fs/promises';
import { render } from './render-activity.mjs';

const token = process.env.GITHUB_TOKEN;
const login = 'AlnovVoldigod';
const now = new Date();
const year = now.getUTCFullYear();
const from = year + '-01-01T00:00:00Z';

const query =
  'query($login: String!, $from: DateTime!, $to: DateTime!) {' +
  ' user(login: $login) {' +
  ' contributionsCollection(from: $from, to: $to) {' +
  ' totalCommitContributions' +
  ' totalIssueContributions' +
  ' totalPullRequestContributions' +
  ' totalPullRequestReviewContributions' +
  ' } } }';

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
    'User-Agent': 'profile-activity-map'
  },
  body: JSON.stringify({
    query,
    variables: { login, from, to: now.toISOString() }
  })
});
const payload = await response.json();
if (!response.ok || payload.errors || !payload.data?.user) {
  throw new Error('GitHub contribution query failed: ' + JSON.stringify(payload.errors || payload));
}

const collection = payload.data.user.contributionsCollection;
const counts = {
  commits: collection.totalCommitContributions,
  issues: collection.totalIssueContributions,
  pullRequests: collection.totalPullRequestContributions,
  reviews: collection.totalPullRequestReviewContributions
};

for (const mobile of [false, true]) {
  const path = mobile ? 'panels/activity-mobile.svg' : 'panels/activity.svg';
  const current = await readFile(path, 'utf8');
  const next = render(counts, now, mobile);
  // Keep the timestamp of the last change, so idle checks don't create commits.
  const metrics = svg => svg.match(/<title id="title">.*?<\/title>/)?.[0];
  if (metrics(current) !== metrics(next)) await writeFile(path, next);
}
