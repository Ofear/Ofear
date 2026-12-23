import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { fetchYear, readAnswer } from '../src/github/year.mjs';
import { readJson } from './story.mjs';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
// GitHub sends one answer after the other, and then the last one again and again. It counts the questions.
function gitHubSends(...answers) {
  const questions = { count: 0 };
  globalThis.fetch = async () => {
    const answer = answers[Math.min(questions.count, answers.length - 1)];
    questions.count += 1;
    return typeof answer === 'number' ? { ok: false, status: answer } : { ok: true, status: 200, json: async () => answer };
  };
  return questions;
}
const fetchQuickly = () => fetchYear('Ofear', 'token', { secondsToWait: 0 });
const answerWith = (user) => { const answer = readJson(); Object.assign(answer.data.user, user); return answer; };

test('the numbers come from the answer of GitHub', () => {
  const { year, starCount } = readAnswer(readJson());
  assert.deepEqual([year.total, year.days.length, starCount], [492, 368, 7]);
  assert.equal(year.days.reduce((sum, day) => sum + day.count, 0), 492);
  const [first] = year.days;
  assert.deepEqual([first.date, first.week, first.weekday], ['2025-12-21', 0, 0]);
  const levelOf = (date) => year.days.find((day) => day.date === date).level;
  assert.deepEqual([levelOf('2026-12-05'), levelOf('2025-12-23')], [4, 1], 'the brightest day and a normal day');
  assert.ok(year.days.every(({ count, level }) => (count === 0) === (level === 0)));
});

test('a user with no profile repository has no stars, and that is fine', async () => {
  gitHubSends({ ...answerWith({ repository: null }), errors: [{ type: 'NOT_FOUND', path: ['user', 'repository'] }] });
  assert.equal((await fetchQuickly()).starCount, 0);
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
    await assert.rejects(fetchQuickly(), /GitHub did not send the year of Ofear/, JSON.stringify(answer.errors));
  }
});

test('when GitHub is busy for a moment, the script asks again', async () => {
  const questions = gitHubSends(502, 502, readJson());
  assert.equal((await fetchQuickly()).year.total, 492);
  assert.equal(questions.count, 3);
});

test('when GitHub is busy for a long time, the job stops and says why', async () => {
  const questions = gitHubSends(502);
  await assert.rejects(fetchQuickly(), /It answered 502/);
  assert.equal(questions.count, 3);
});
