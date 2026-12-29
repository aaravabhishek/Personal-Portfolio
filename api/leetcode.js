module.exports = async (req, res) => {
  const username = process.env.LEETCODE_USERNAME;
  if (!username) return res.status(500).json({ error: "Set LEETCODE_USERNAME in Vercel" });
  const query = `query($username:String!){
    matchedUser(username:$username){
      submitStats{ totalSubmissionNum{difficulty submissions} acSubmissionNum{difficulty count} }
      submissionCalendar
    }
    recentAcSubmissionList(username:$username,limit:20){ title titleSlug timestamp }
  }`;
  try {
    const r = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: "https://leetcode.com" },
      body: JSON.stringify({ query, variables: { username } }),
    });
    const { data } = await r.json();
    const u = data.matchedUser;
    const all = (list) => list.find((x) => x.difficulty === "All");
    const days = {};
    for (const [t, n] of Object.entries(JSON.parse(u.submissionCalendar)))
      days[new Date(t * 1000).toISOString().slice(0, 10)] = n;
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
    res.json({
      submissions: all(u.submitStats.totalSubmissionNum).submissions,
      solved: all(u.submitStats.acSubmissionNum).count,
      days,
      recent: data.recentAcSubmissionList,
    });
  } catch {
    res.status(502).json({ error: "LeetCode did not return data" });
  }
};
