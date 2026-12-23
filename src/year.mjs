// Reads one year of days from GitHub.
const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date weekday contributionCount contributionLevel } }
      }
    }
  }
}`;

export function readYear(answer) {
  const calendar = answer.data.user.contributionsCollection.contributionCalendar;
  const days = calendar.weeks.flatMap(({ contributionDays }, week) => contributionDays.map((day) => ({
    date: day.date, week, weekday: day.weekday, count: day.contributionCount, level: LEVELS.indexOf(day.contributionLevel),
  })));
  return { total: calendar.totalContributions, days };
}

export async function fetchYear(login, token) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  const answer = await response.json();
  if (!response.ok || answer.errors) throw new Error(`GitHub did not send the year of ${login}: ${JSON.stringify(answer.errors ?? answer)}`);
  return readYear(answer);
}
