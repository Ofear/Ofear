// Reads one year of days from GitHub, and the number of stars of the profile repository.
import { setTimeout } from 'node:timers/promises';

const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date weekday contributionCount contributionLevel } }
      }
    }
    repository(name: $login) { stargazerCount }
  }
}`;

export function readAnswer({ data: { user } }) {
  const calendar = user.contributionsCollection.contributionCalendar;
  const days = calendar.weeks.flatMap(({ contributionDays }, week) => contributionDays.map((day) => ({
    date: day.date, week, weekday: day.weekday, count: day.contributionCount, level: LEVELS.indexOf(day.contributionLevel),
  })));
  return {
    year: { total: calendar.totalContributions, days },
    starCount: user.repository?.stargazerCount ?? 0,
  };
}

async function askGitHub(login, token) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  if (!response.ok) throw new Error(`GitHub did not send the year of ${login}. It answered ${response.status}.`);
  const answer = await response.json();
  // A user with no profile repository is fine. Any other problem must stop the job, so the old good pictures stay.
  const problems = (answer.errors ?? []).filter(({ type, path }) => !(type === 'NOT_FOUND' && path?.includes('repository')));
  if (!answer.data?.user || problems.length > 0) throw new Error(`GitHub did not send the year of ${login}: ${JSON.stringify(answer)}`);
  return readAnswer(answer);
}

// Sometimes GitHub is too busy for a moment. So the script asks up to three times.
export async function fetchYear(login, token, { tries = 3, secondsToWait = 20 } = {}) {
  try {
    return await askGitHub(login, token);
  } catch (problem) {
    if (tries === 1) throw problem;
    await setTimeout(secondsToWait * 1000);
    return fetchYear(login, token, { tries: tries - 1, secondsToWait });
  }
}
