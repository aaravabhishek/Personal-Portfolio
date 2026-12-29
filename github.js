const USER = "aaravabhishek";

module.exports = async (req, res) => {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return res.status(500).json({ error: "Set GITHUB_TOKEN in Vercel" });
  const headers = { Authorization: `Bearer ${token}`, "User-Agent": USER };
  const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 10);
  try {
    const search = await fetch(
      `https://api.github.com/search/commits?q=author:${USER}+is:public&sort=author-date&per_page=100&page=${page}`,
      { headers }
    ).then((r) => r.json());
    const out = {
      total: search.total_count,
      commits: search.items.map((c) => ({
        message: c.commit.message.split("\n")[0],
        repo: c.repository.name,
        date: c.commit.author.date.slice(0, 10),
        url: c.html_url,
      })),
    };
    if (page === 1) {
      const query = `{user(login:"${USER}"){contributionsCollection{contributionCalendar{
        totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
      const g = await fetch("https://api.github.com/graphql", {
        method: "POST", headers, body: JSON.stringify({ query }),
      }).then((r) => r.json());
      const cal = g.data.user.contributionsCollection.contributionCalendar;
      out.contributions = cal.totalContributions;
      out.days = {};
      cal.weeks.forEach((w) => w.contributionDays.forEach((d) => (out.days[d.date] = d.contributionCount)));
    }
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
    res.json(out);
  } catch {
    res.status(502).json({ error: "GitHub did not return data" });
  }
};
