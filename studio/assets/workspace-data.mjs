export function activity(posts, now = new Date()) {
  const counts = { all: 0, public: 0, private: 0, draft: 0 };
  const dates = new Map(), months = new Map(), categories = new Map(), tags = new Map();
  const active = posts.filter(post => !post.deletedAt);
  const increment = (map, value) => map.set(value, (map.get(value) ?? 0) + 1);
  const localDate = date => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", dateStyle: "short" }).format(date);
  for (const post of active) {
    counts.all++;
    counts[post.public ? "public" : post.status]++;
    if (post.createdAt && !Number.isNaN(Date.parse(post.createdAt))) {
      const writingDate = localDate(new Date(post.createdAt));
      increment(dates, writingDate);
      increment(months, writingDate.slice(0, 7));
    }
    increment(categories, post.category);
    for (const tag of post.tags) increment(tags, tag);
  }
  const rank = map => [...map].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return { counts, categories: rank(categories), tags: rank(tags), months: [...months].sort().slice(-12), recent: active.filter(post => post.createdAt)
    .sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0,8),
    calendar: Array.from({ length: 182 }, (_, i) => {
      const day = localDate(new Date(now.getTime() - (181 - i) * 86400000));
      return { day, count: dates.get(day) ?? 0 };
    }) };
}

export function lineDiff(before, after) {
  const a = before.split("\n"), b = after.split("\n"), changes = [];
  let start = 0, tail = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  while (tail < a.length - start && tail < b.length - start && a.at(-1-tail) === b.at(-1-tail)) tail++;
  const old = a.slice(start, a.length - tail), next = b.slice(start, b.length - tail);
  const row = (kind, text) => ({ kind, text });
  if (start) changes.push(row("context", `… ${start}`));
  if (old.length * next.length <= 160000) {
    const width = next.length + 1;
    const grid = new Uint16Array((old.length + 1) * width);
    for (let i = old.length - 1; i >= 0; i--) for (let j = next.length - 1; j >= 0; j--) {
      grid[i * width + j] = old[i] === next[j] ? 1 + grid[(i+1)*width+j+1] : Math.max(grid[(i+1)*width+j], grid[i*width+j+1]);
    }
    let i=0, j=0;
    while (i < old.length || j < next.length) {
      if (i < old.length && j < next.length && old[i] === next[j]) { changes.push(row("context", old[i++])); j++; }
      else if (i < old.length && (j === next.length || grid[(i+1)*width+j] >= grid[i*width+j+1])) changes.push(row("delete", old[i++]));
      else changes.push(row("add", next[j++]));
    }
  } else {
    changes.push(...old.map(text => row("delete", text)), ...next.map(text => row("add", text)));
  }
  if (tail) changes.push(row("context", `… ${tail}`));
  return changes;
}

export function markdownFile(post, body = post.body, media = "") {
  const cover = post.coverImage && media ? media + post.coverImage : post.coverImage;
  const data = { title: post.title, slug: post.slug, description: post.summary, category: post.category, tags: post.tags,
    lang: post.language, date: post.createdAt?.slice(0,10), updatedAt: post.updatedAt?.slice(0,10), pinned: post.pinned, status: post.status, deletedAt: post.deletedAt ?? undefined, coverImage: cover || undefined };
  const properties = Object.entries(data).filter(([, value]) => value !== undefined).map(([key,value]) => `${key}: ${JSON.stringify(value)}`);
  const markdown = media ? body.replace(/studio-image:([a-f0-9]{24}\.webp)/g, (_,name) => media + name) : body;
  return `---\n${properties.join("\n")}\n---\n\n${markdown}\n`;
}
