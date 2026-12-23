import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { fetchYear, readAnswer } from '../src/year.mjs';
import { readJson } from './story.mjs';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
const gitHubSends = (answer) => { globalThis.fetch = async () => ({ json: async () => answer }); };
const answerWith = (user) => { const answer = readJson(); Object.assign(answer.data.user, user); return answer; };

test('the numbers come from the answer of GitHub', () => {
  const { year, owner, starCount } = readAnswer(readJson(), 'Ofear');
  assert.deepEqual([year.total, year.days.length, owner, starCount], [492, 368, 'Ofir Hadad', 7]);
  assert.deepEqual(year.days[0], { date: '2025-12-21', week: 0, weekday: 0, count: year.days[0].count, level: year.days[0].level });
  assert.equal(year.days.reduce((sum, day) => sum + day.count, 0), 492);
  assert.ok(year.days.every(({ count, level }) => (count === 0) === (level === 0) && level >= 0 && level <= 4));
});

test('the name of the owner is the name on the profile, or the login', () => {
  const ownerOf = (name) => readAnswer(answerWith({ name }), 'octocat').owner;
  assert.deepEqual(['Ofir Hadad', ' Ada ', null, '', '  '].map(ownerOf), ['Ofir Hadad', 'Ada', 'octocat', 'octocat', 'octocat']);
});

test('a user with no profile repository has no stars, and that is fine', async () => {
  gitHubSends({ ...answerWith({ repository: null }), errors: [{ type: 'NOT_FOUND', path: ['user', 'repository'] }] });
  assert.equal((await fetchYear('Ofear', 'token')).starCount, 0);
});

test('a bad answer stops the job, so the good old pictures stay', async () => {
  const badAnswers = [
    { message: 'Bad credentials' },
    { data: { user: null }, errors: [{ type: 'NOT_FOUND', path: ['user'] }] },
    { ...readJson(), errors: [{ type: 'RATE_LIMITED', path: ['user', 'contributionsCollection'] }] },
    { ...answerWith({ repository: null }), errors: [{ type: 'SERVICE_UNAVAILABLE', path: ['user', 'repository'] }] },
  ];
  for (const answer of badAnswers) {
    gitHubSends(answer);
    await assert.rejects(fetchYear('Ofear', 'token'), /GitHub did not send the year of Ofear/, JSON.stringify(answer.errors));
  }
});
