const USER = "aaravabhishek";

module.exports = async (req, res) => {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return res.status(500).json({ error: "Set GITHUB_TOKEN in Vercel" });
  const query = `{user(login:"${USER}"){contributionsCollection{contributionCalendar{
    totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  try {
    const g = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "User-Agent": USER },
      body: JSON.stringify({ query }),
    }).then((r) => r.json());
    const cal = g.data.user.contributionsCollection.contributionCalendar;
    const days = {};
    cal.weeks.forEach((w) => w.contributionDays.forEach((d) => (days[d.date] = d.contributionCount)));
    res.setHeader("Cache-Control", "s-maxage=300");
    res.json({ contributions: cal.totalContributions, days });
  } catch {
    res.status(502).json({ error: "GitHub did not return data" });
  }
};
