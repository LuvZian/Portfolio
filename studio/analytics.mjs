import { Problem } from "./security.mjs";

export async function visitorAnalytics(env, days, now = new Date()) {
  if (![7, 30, 90].includes(days)) throw new Problem(422, "invalid");
  if (!env.ANALYTICS_ACCOUNT_ID || !env.ANALYTICS_SITE_TAG || !env.ANALYTICS_API_TOKEN) return { connected: false };
  const base = { siteTag: env.ANALYTICS_SITE_TAG, requestHost: "luvzian.github.io", bot: 0 };
  const requests = [];
  for (let offset = 0; offset < days; offset += 30) {
    const until = new Date(now.getTime() - offset * 86400000);
    const since = new Date(now.getTime() - Math.min(days, offset + 30) * 86400000);
    const filter = { ...base, datetime_geq: since.toISOString(), datetime_lt: until.toISOString() };
    requests.push(fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(12000),
      headers: { Authorization: `Bearer ${env.ANALYTICS_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ variables: { account: env.ANALYTICS_ACCOUNT_ID, filter, journal: { ...filter, requestPath_in: ["/journal", "/journal/"] } }, query: `
        query JournalAnalytics($account: string!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!, $journal: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) {
          viewer { accounts(filter: {accountTag: $account}) {
            totals: rumPageloadEventsAdaptiveGroups(filter:$filter, limit:1) { count sum { visits } }
            journal: rumPageloadEventsAdaptiveGroups(filter:$journal, limit:1) { count }
            daily: rumPageloadEventsAdaptiveGroups(filter:$filter, limit:31) { count dimensions { date } }
            paths: rumPageloadEventsAdaptiveGroups(filter:$filter, limit:250, orderBy:[count_DESC]) { count dimensions { requestPath } }
            sources: rumPageloadEventsAdaptiveGroups(filter:$filter, limit:30, orderBy:[count_DESC]) { count dimensions { refererHost } }
          } }
        }` }),
    }).then(async response => {
      if (!response.ok) throw new Problem(502, "analytics-error");
      const result = await response.json();
      const data = result.data?.viewer?.accounts?.[0];
      if (result.errors?.length || !data) throw new Problem(502, "analytics-error");
      return data;
    }));
  }
  let slices;
  try { slices = await Promise.all(requests); } catch { throw new Problem(502, "analytics-error"); }
  const merge = (field, dimension, format) => {
    const result = new Map();
    for (const slice of slices) for (const row of slice[field] ?? []) {
      const label = format(row.dimensions?.[dimension]);
      if (label != null && typeof row.count === "number") result.set(label, (result.get(label) ?? 0) + row.count);
    }
    return [...result].map(([label, count]) => ({ label, count }));
  };
  const paths = merge("paths", "requestPath", value => typeof value === "string" && value.startsWith("/") && !value.startsWith("/studio") ? value.split(/[?#]/)[0] : null);
  const rank = rows => rows.sort((a, b) => b.count - a.count);
  return {
    connected: true,
    views: slices.reduce((n, data) => n + (data.totals?.[0]?.count ?? 0), 0),
    visits: slices.reduce((n, data) => n + (data.totals?.[0]?.sum?.visits ?? 0), 0),
    journal: slices.reduce((n, data) => n + (data.journal?.[0]?.count ?? 0), 0),
    daily: merge("daily", "date", value => /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null).sort((a, b) => a.label.localeCompare(b.label)),
    posts: rank(paths.filter(row => /^\/journal\/(?!category\/?$|tag\/?$|static-empty\/?$)[a-z0-9-]+\/?$/.test(row.label))).slice(0, 10),
    sources: rank(merge("sources", "refererHost", value => typeof value === "string" && /^[a-z0-9.-]*$/i.test(value) ? value : null)).slice(0, 10),
  };
}
