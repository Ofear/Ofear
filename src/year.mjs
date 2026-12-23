// Reads one year of days from GitHub, the name of the user, and the number of stars of the profile repository.
const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

const QUERY = `query($login: String!) {
  user(login: $login) {
    name
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date weekday contributionCount contributionLevel } }
      }
    }
    repository(name: $login) { stargazerCount }
  }
}`;

export function readAnswer({ data: { user } }, login) {
  const calendar = user.contributionsCollection.contributionCalendar;
  const days = calendar.weeks.flatMap(({ contributionDays }, week) => contributionDays.map((day) => ({
    date: day.date, week, weekday: day.weekday, count: day.contributionCount, level: LEVELS.indexOf(day.contributionLevel),
  })));
  return {
    year: { total: calendar.totalContributions, days },
    owner: user.name?.trim() || login,
    starCount: user.repository?.stargazerCount ?? 0,
  };
}

export async function fetchYear(login, token) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  const answer = await response.json();
  // A user with no profile repository is fine. Any other problem must stop the job, so the old good pictures stay.
  const problems = (answer.errors ?? []).filter(({ type, path }) => !(type === 'NOT_FOUND' && path?.includes('repository')));
  if (!answer.data?.user || problems.length > 0) throw new Error(`GitHub did not send the year of ${login}: ${JSON.stringify(answer)}`);
  return readAnswer(answer, login);
}
