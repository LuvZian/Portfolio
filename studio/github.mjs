import { Problem, base64, decode64 } from "./security.mjs";

export const PUBLIC_REPO = "LuvZian/luvzian.github.io";
export const PUBLIC_BRANCH = "main";
export const SITE = "https://luvzian.github.io";
const API = "https://api.github.com";

export async function github(token, path, { method = "GET", body, missing = false } = {}) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2026-03-10", "User-Agent": "Zian-Journal-Studio",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body && JSON.stringify(body),
  });
  if (response.status === 404 && missing) return null;
  if (response.ok) return response.status === 204 ? null : response.json();
  if (response.status === 401) throw new Problem(401, "expired");
  if (response.status === 429 || response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after")) {
    throw new Problem(429, "github-rate");
  }
  if (response.status === 409) throw new Problem(409, "conflict");
  if (response.status === 403 || response.status === 404) throw new Problem(403, "repository");
  throw new Problem(502, "github");
}

export async function verifyAccess(token, env) {
  const { repositories } = await github(token, `/user/installations/${env.INSTALLATION_ID}/repositories?per_page=100`);
  for (const [name, isPrivate] of [[PUBLIC_REPO, false], [env.DRAFT_REPOSITORY, true]]) {
    const repo = repositories.find(item => item.full_name.toLowerCase() === name.toLowerCase());
    if (!repo || repo.private !== isPrivate || !repo.permissions?.push) throw new Problem(403, "repository");
  }
}

export function repoClient(token, repository, branch) {
  async function read(path, ref, missing = false) {
    const file = await github(token, `/repos/${repository}/contents/${path}?ref=${encodeURIComponent(ref)}`, { missing });
    if (file && (file.type !== "file" || file.encoding !== "base64")) throw new Problem(502, "github");
    return file ? decode64(file.content) : null;
  }

  return {
    async head() {
      const result = await github(token, `/repos/${repository}/git/ref/heads/${encodeURIComponent(branch)}`);
      return result.object.sha;
    },
    async tree(ref) {
      const commit = await github(token, `/repos/${repository}/git/commits/${ref}`);
      const tree = await github(token, `/repos/${repository}/git/trees/${commit.tree.sha}?recursive=1`);
      if (tree.truncated) throw new Problem(502, "github");
      return new Set(tree.tree.filter(item => item.type === "blob").map(item => item.path));
    },
    read,
    async history(path) {
      const query = new URLSearchParams({ path, sha: branch, per_page: "30" });
      const commits = await github(token, `/repos/${repository}/commits?${query}`);
      return commits.map(item => ({ sha: item.sha, date: item.commit.committer.date, message: item.commit.message.split("\n")[0] }));
    },
    async json(path, ref, missing = false) {
      const bytes = await read(path, ref, missing);
      return bytes ? JSON.parse(new TextDecoder().decode(bytes)) : null;
    },
    async commit(expectedHeadOid, headline, files, deleted = []) {
      const additions = Object.entries(files).map(([path, contents]) => ({
        path, contents: base64(typeof contents === "string" ? new TextEncoder().encode(contents) : contents),
      }));
      const result = await github(token, "/graphql", {
        method: "POST",
        body: {
          query: `mutation Commit($input: CreateCommitOnBranchInput!) {
            createCommitOnBranch(input: $input) { commit { oid } }
          }`,
          variables: { input: {
            branch: { repositoryNameWithOwner: repository, branchName: branch },
            expectedHeadOid, message: { headline },
            fileChanges: { additions, deletions: deleted.map(path => ({ path })) },
          } },
        },
      });
      const oid = result.data?.createCommitOnBranch?.commit?.oid;
      if (oid) return oid;
      if (result.errors?.some(error => error.type === "STALE_DATA" ||
        /expected branch to point|expected head oid|head.*(changed|match)/i.test(error.message))) {
        throw new Problem(409, "conflict");
      }
      if (result.errors?.some(error => error.type === "RATE_LIMITED")) throw new Problem(429, "github-rate");
      throw new Problem(502, "github");
    },
  };
}

export async function deployment(token, path) {
  const repo = `/repos/${PUBLIC_REPO}`;
  const query = path ? new URLSearchParams({ path, sha: PUBLIC_BRANCH, per_page: "1" }) : null;
  const commits = query ? await github(token, `${repo}/commits?${query}`) : [];
  const sha = commits[0]?.sha;
  if (path && !sha) return { state: "requested" };
  const params = new URLSearchParams({ branch: PUBLIC_BRANCH, per_page: "1", ...(sha ? { head_sha: sha } : {}) });
  const [run] = (await github(token, `${repo}/actions/workflows/deploy.yml/runs?${params}`)).workflow_runs;
  if (!run) return { state: sha ? "requested" : "none", sha };
  let state = "requested";
  if (run.status === "completed") state = run.conclusion === "success" ? "deployed" : "deploy-failed";
  if (run.status === "in_progress") {
    const { jobs } = await github(token, `${repo}/actions/runs/${run.id}/jobs`);
    state = jobs.some(job => job.name === "deploy" && job.status !== "queued") ? "deploying" : "building";
  }
  return { state, sha: run.head_sha, url: run.html_url, id: run.id, updatedAt: run.updated_at };
}
