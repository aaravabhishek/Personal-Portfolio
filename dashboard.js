(() => {
  const $ = (id) => document.getElementById(id);

  function calendar(box, days, unit) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - 364);
    d.setUTCDate(d.getUTCDate() - d.getUTCDay());
    for (; d <= new Date(); d.setUTCDate(d.getUTCDate() + 1)) {
      const key = d.toISOString().slice(0, 10), n = days[key] || 0;
      const cell = document.createElement("i");
      cell.dataset.level = n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4;
      cell.title = `${key}: ${n} ${unit}`;
      box.appendChild(cell);
    }
    box.scrollLeft = box.scrollWidth;
  }

  function row(list, text, url, meta) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    const small = document.createElement("small");
    a.textContent = text; a.href = url; a.target = "_blank"; a.rel = "noopener";
    small.textContent = meta;
    li.append(a, small);
    list.appendChild(li);
  }

  async function get(url) {
    const r = await fetch(url), data = await r.json();
    if (!r.ok) throw new Error(data.error);
    return data;
  }

  get("/api/leetcode").then((d) => {
    $("lc-stats").textContent = `${d.submissions} submissions, ${d.solved} problems solved`;
    calendar($("lc-cal"), d.days, "submissions");
    d.recent.forEach((s) => row($("lc-list"), s.title,
      `https://leetcode.com/problems/${s.titleSlug}/`,
      new Date(s.timestamp * 1000).toISOString().slice(0, 10)));
  }).catch((e) => ($("lc-stats").textContent = "Could not load: " + e.message));

  let page = 1;
  function commits() {
    $("gh-more").hidden = true;
    get(`/api/github?page=${page}`).then((d) => {
      if (page === 1) {
        $("gh-stats").textContent = `${d.total} public commits, ${d.contributions} contributions in the past year`;
        calendar($("gh-cal"), d.days, "contributions");
      }
      d.commits.forEach((c) => row($("gh-list"), c.message, c.url, `${c.repo}, ${c.date}`));
      $("gh-more").hidden = page >= 10 || page * 100 >= d.total;
      page++;
    }).catch((e) => ($("gh-stats").textContent = "Could not load: " + e.message));
  }
  $("gh-more").addEventListener("click", commits);
  commits();
})();
