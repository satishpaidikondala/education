import {
  evaluateRepoTreeHygiene,
  isSafePublicUrl,
  parseGitHubUrl,
} from './parser.js';

export type AuditCheckId =
  | 'repo_public'
  | 'commit_history'
  | 'readme_quality'
  | 'hygiene_secrets'
  | 'live_url_health';

export interface AuditCheckResult {
  id: AuditCheckId;
  label: string;
  passed: boolean;
  message: string;
}

export interface CapstoneAuditReport {
  checked_at: string;
  default_branch: string;
  commit_count: number;
  primary_language: string | null;
  readme_chars: number;
  checks: AuditCheckResult[];
}

export type CapstoneSubmissionStatus =
  | 'in_progress'
  | 'audit_failed'
  | 'audit_passed'
  | 'verified';

const auditRateMap = new Map<string, number[]>();

/**
 * Rate limiter: 10 capstone audits per hour per user (Upstash Redis with in-memory fallback).
 */
export async function checkCapstoneAuditRateLimit(
  userId: string,
  maxRuns = 10,
  windowSec = 3600
): Promise<{ allowed: boolean; remaining: number }> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (redisUrl && redisToken) {
    try {
      const key = `capstone_audit:${userId}`;
      const incrResp = await fetch(`${redisUrl.replace(/\/$/, '')}/incr/${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redisToken}` },
        signal: AbortSignal.timeout(2000),
      });
      if (incrResp.ok) {
        const { result: count } = (await incrResp.json()) as { result: number };
        if (count === 1) {
          await fetch(
            `${redisUrl.replace(/\/$/, '')}/expire/${encodeURIComponent(key)}/${windowSec}`,
            {
              method: 'POST',
              headers: { Authorization: `Bearer ${redisToken}` },
              signal: AbortSignal.timeout(2000),
            }
          );
        }
        return { allowed: count <= maxRuns, remaining: Math.max(0, maxRuns - count) };
      }
    } catch {
      // fallback to memory window
    }
  }

  const now = Date.now();
  const cutoff = now - windowSec * 1000;
  const recent = (auditRateMap.get(userId) ?? []).filter((t) => t > cutoff);
  if (recent.length >= maxRuns) {
    auditRateMap.set(userId, recent);
    return { allowed: false, remaining: 0 };
  }
  recent.push(now);
  auditRateMap.set(userId, recent);
  return { allowed: true, remaining: maxRuns - recent.length };
}

async function probeLiveUrlWithRetry(url: string): Promise<{ ok: boolean; statusCode?: number }> {
  const attempt = async () => {
    const resp = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });
    return { ok: resp.status >= 200 && resp.status < 400, statusCode: resp.status };
  };

  try {
    const first = await attempt();
    if (first.ok) return first;
    // Wait 2000ms for free-tier cold start retry (Render / Koyeb / Railway)
    await new Promise((r) => setTimeout(r, 2000));
    return await attempt();
  } catch {
    try {
      await new Promise((r) => setTimeout(r, 2000));
      return await attempt();
    } catch {
      return { ok: false };
    }
  }
}

export async function runAutomatedCapstoneAudit(params: {
  githubRepoUrl: string;
  liveDemoUrl?: string;
  requiresLiveUrl: boolean;
}): Promise<{
  normalizedRepoUrl: string;
  repoVerified: boolean;
  liveUrlVerified: boolean;
  auditPassed: boolean;
  auditReport: CapstoneAuditReport;
}> {
  const parsed = parseGitHubUrl(params.githubRepoUrl);
  if (!parsed) {
    throw new Error(
      'Invalid GitHub repository URL. Expected https://github.com/username/repository'
    );
  }

  if (params.liveDemoUrl && !isSafePublicUrl(params.liveDemoUrl)) {
    throw new Error('Live Demo URL must be a publicly accessible http:// or https:// URL.');
  }

  const ghHeaders: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'PlacementPrep-Capstone-Auditor',
  };
  if (process.env.GITHUB_READ_TOKEN?.trim()) {
    ghHeaders.Authorization = `Bearer ${process.env.GITHUB_READ_TOKEN.trim()}`;
  }

  const checks: AuditCheckResult[] = [];
  let defaultBranch = 'main';
  let primaryLanguage: string | null = null;
  let repoPublic = false;
  let commitCount = 0;
  let readmeChars = 0;
  let liveUrlOk = !params.requiresLiveUrl && !params.liveDemoUrl;

  try {
    // 1. repo_public
    const repoResp = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`,
      { headers: ghHeaders, signal: AbortSignal.timeout(7000) }
    );

    if (repoResp.ok) {
      const repoJson = (await repoResp.json()) as {
        private?: boolean;
        size?: number;
        default_branch?: string;
        language?: string | null;
      };
      defaultBranch = repoJson.default_branch || 'main';
      primaryLanguage = repoJson.language ?? null;
      repoPublic = repoJson.private === false && (repoJson.size ?? 0) > 0;
    }

    checks.push({
      id: 'repo_public',
      label: 'Public GitHub Repository',
      passed: repoPublic,
      message: repoPublic
        ? 'Public repository verified.'
        : 'Repository not found, empty, or set to Private. Switch visibility to Public in GitHub Settings.',
    });

    if (repoPublic) {
      // 2. commit_history, 3. readme_quality, 4. hygiene_secrets in parallel
      const [commitsResp, readmeResp, treeResp] = await Promise.all([
        fetch(
          `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/commits?per_page=15`,
          { headers: ghHeaders, signal: AbortSignal.timeout(7000) }
        ),
        fetch(
          `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/contents/README.md`,
          { headers: ghHeaders, signal: AbortSignal.timeout(7000) }
        ),
        fetch(
          `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`,
          { headers: ghHeaders, signal: AbortSignal.timeout(7000) }
        ),
      ]);

      // Commit count (non-merge commits >= 5)
      if (commitsResp.ok) {
        const commitsJson = (await commitsResp.json()) as Array<{ parents?: unknown[] }>;
        if (Array.isArray(commitsJson)) {
          commitCount = commitsJson.filter((c) => (c.parents?.length ?? 1) <= 1).length;
        }
      }
      const commitsPassed = commitCount >= 5;
      checks.push({
        id: 'commit_history',
        label: 'Commit Milestones (>= 5 commits)',
        passed: commitsPassed,
        message: commitsPassed
          ? `${commitCount} non-merge commits found (minimum 5).`
          : `Only ${commitCount} non-merge commits detected. Build iteratively with meaningful commit milestones (minimum 5 commits).`,
      });

      // README quality (>= 500 decoded chars)
      if (readmeResp.ok) {
        const readmeJson = (await readmeResp.json()) as {
          content?: string;
          encoding?: string;
          size?: number;
        };
        if (readmeJson.content && readmeJson.encoding === 'base64') {
          const decoded = Buffer.from(readmeJson.content, 'base64').toString('utf8');
          readmeChars = decoded.trim().length;
        } else {
          readmeChars = readmeJson.size ?? 0;
        }
      }
      const readmePassed = readmeChars >= 500;
      checks.push({
        id: 'readme_quality',
        label: 'README Documentation (>= 500 chars)',
        passed: readmePassed,
        message: readmePassed
          ? `README.md verified (${readmeChars} chars).`
          : `README.md is missing or too brief (${readmeChars} chars). Document features, architecture, and local setup instructions (>= 500 chars).`,
      });

      // Hygiene & Secrets check (.gitignore present AND zero leaked .env files)
      let treePaths: string[] = [];
      if (treeResp.ok) {
        const treeJson = (await treeResp.json()) as { tree?: Array<{ path?: string }> };
        treePaths = (treeJson.tree ?? []).map((t) => t.path ?? '').filter(Boolean);
      }
      const hygiene = evaluateRepoTreeHygiene(treePaths);
      checks.push({
        id: 'hygiene_secrets',
        label: 'Repo Hygiene & Secret Safety',
        passed: hygiene.passed,
        message: hygiene.passed
          ? '.gitignore present and no .env files exposed.'
          : !hygiene.hasGitignore
            ? 'Missing root .gitignore file. Add a .gitignore before submitting.'
            : `Tracked secret file(s) detected (${hygiene.leakedEnvFiles.join(', ')}). Untrack .env files and rotate exposed keys.`,
      });
    } else {
      checks.push(
        {
          id: 'commit_history',
          label: 'Commit Milestones (>= 5 commits)',
          passed: false,
          message: 'Skipped because repository is unreachable or private.',
        },
        {
          id: 'readme_quality',
          label: 'README Documentation (>= 500 chars)',
          passed: false,
          message: 'Skipped because repository is unreachable or private.',
        },
        {
          id: 'hygiene_secrets',
          label: 'Repo Hygiene & Secret Safety',
          passed: false,
          message: 'Skipped because repository is unreachable or private.',
        }
      );
    }
  } catch {
    checks.push(
      {
        id: 'repo_public',
        label: 'Public GitHub Repository',
        passed: false,
        message:
          'Unable to reach api.github.com from the current runtime environment.',
      },
      {
        id: 'commit_history',
        label: 'Commit Milestones (>= 5 commits)',
        passed: false,
        message: 'Could not verify commits while GitHub API is unreachable.',
      },
      {
        id: 'readme_quality',
        label: 'README Documentation (>= 500 chars)',
        passed: false,
        message: 'Could not inspect README.md while GitHub API is unreachable.',
      },
      {
        id: 'hygiene_secrets',
        label: 'Repo Hygiene & Secret Safety',
        passed: false,
        message: 'Could not inspect Git tree while GitHub API is unreachable.',
      }
    );
  }

  // 5. live_url_health
  if (params.liveDemoUrl) {
    const probe = await probeLiveUrlWithRetry(params.liveDemoUrl);
    liveUrlOk = probe.ok;
    checks.push({
      id: 'live_url_health',
      label: 'Live Deployment Health',
      passed: liveUrlOk,
      message: liveUrlOk
        ? `Live URL responded with HTTP ${probe.statusCode ?? 200}.`
        : `Live URL ${probe.statusCode ? `returned HTTP ${probe.statusCode}` : 'timed out or could not be reached'}. Verify your deployment is awake and publicly accessible.`,
    });
  } else if (!params.requiresLiveUrl) {
    liveUrlOk = true;
    checks.push({
      id: 'live_url_health',
      label: 'Live Deployment Health',
      passed: true,
      message: 'Live deployment URL not required for this infrastructure capstone.',
    });
  } else {
    liveUrlOk = false;
    checks.push({
      id: 'live_url_health',
      label: 'Live Deployment Health',
      passed: false,
      message: 'A public Live Demo / Swagger / Dashboard URL is required for this brief.',
    });
  }

  const repoChecksPassed = checks
    .filter((c) => c.id !== 'live_url_health')
    .every((c) => c.passed);
  const auditPassed = repoChecksPassed && liveUrlOk;

  return {
    normalizedRepoUrl: parsed.normalizedUrl,
    repoVerified: repoChecksPassed,
    liveUrlVerified: liveUrlOk,
    auditPassed,
    auditReport: {
      checked_at: new Date().toISOString(),
      default_branch: defaultBranch,
      commit_count: commitCount,
      primary_language: primaryLanguage,
      readme_chars: readmeChars,
      checks,
    },
  };
}
