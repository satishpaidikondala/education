import {
  evaluateRepoTreeHygiene,
  isSafePublicUrl,
  parseGitHubUrl,
} from '../github/parser';

export type RoleTrackSlug =
  | 'fullstack-ai'
  | 'java-springboot'
  | 'python-genai'
  | 'cloud-devops'
  | 'data-analytics';

export interface RoleAuditCheck {
  id:
    | 'repo_public'
    | 'commit_history'
    | 'readme_and_secrets'
    | 'stack_artifacts'
    | 'live_url_health';
  label: string;
  passed: boolean;
  message: string;
}

export interface RoleCapstoneAuditReport {
  checked_at: string;
  readme_ok: boolean;
  commits_count: number;
  docker_ok: boolean;
  stack_ok: boolean;
  http_status: number | null;
  checks: RoleAuditCheck[];
}

export function checkStackSpecificArtifacts(
  roleSlug: RoleTrackSlug,
  filePaths: string[]
): { passed: boolean; dockerOk: boolean; message: string } {
  const lower = filePaths.map((p) => p.toLowerCase());
  const hasDocker = lower.some(
    (p) => p.endsWith('dockerfile') || p.includes('docker-compose')
  );
  const hasCi = lower.some(
    (p) => p.startsWith('.github/workflows/') && (p.endsWith('.yml') || p.endsWith('.yaml'))
  );

  if (roleSlug === 'fullstack-ai') {
    const hasPkg = lower.some((p) => p.endsWith('package.json'));
    const passed = hasPkg && (hasDocker || hasCi);
    return {
      passed,
      dockerOk: hasDocker,
      message: passed
        ? 'Verified package.json + Docker/GitHub Actions CI config.'
        : 'Expected package.json and a Dockerfile or .github/workflows/*.yml pipeline.',
    };
  }

  if (roleSlug === 'java-springboot') {
    const hasBuild = lower.some((p) => p.endsWith('pom.xml') || p.endsWith('build.gradle'));
    const passed = hasBuild && (hasDocker || hasCi);
    return {
      passed,
      dockerOk: hasDocker,
      message: passed
        ? 'Verified Maven/Gradle manifest + Docker/CI workflow.'
        : 'Expected pom.xml or build.gradle plus Dockerfile or CI workflow.',
    };
  }

  if (roleSlug === 'python-genai') {
    const hasPy = lower.some(
      (p) => p.endsWith('requirements.txt') || p.endsWith('pyproject.toml')
    );
    const passed = hasPy && (hasDocker || hasCi);
    return {
      passed,
      dockerOk: hasDocker,
      message: passed
        ? 'Verified Python dependencies + Docker/CI setup.'
        : 'Expected requirements.txt or pyproject.toml plus Dockerfile or CI workflow.',
    };
  }

  if (roleSlug === 'cloud-devops') {
    const hasTfOrK8s = lower.some(
      (p) => p.endsWith('.tf') || p.includes('k8s') || p.includes('kubernetes')
    );
    const passed = hasDocker && hasCi && hasTfOrK8s;
    return {
      passed,
      dockerOk: hasDocker,
      message: passed
        ? 'Verified Dockerfile, CI/CD workflow, and Terraform/Kubernetes manifests.'
        : 'Expected Dockerfile, .github/workflows/*.yml, and Terraform (.tf) or K8s manifests.',
    };
  }

  // data-analytics
  const hasAnalysis = lower.some(
    (p) => p.endsWith('.sql') || p.endsWith('.ipynb') || p.endsWith('.py')
  );
  const hasBiOrDocs = lower.some(
    (p) => p.endsWith('.pbix') || p.endsWith('.twbx') || p.endsWith('.pdf') || p.endsWith('.md')
  );
  const passed = hasAnalysis && hasBiOrDocs;
  return {
    passed,
    dockerOk: true,
    message: passed
      ? 'Verified SQL/Python analytics scripts and BI/case-study artifacts.'
      : 'Expected SQL/Python/Notebook analysis scripts plus .pbix/.twbx/PDF case study.',
  };
}

/**
 * Pure deterministic evaluator combining GitHub repo inspection + live URL status into 5 checks.
 */
export function evaluateRoleRepoSnapshot(params: {
  roleSlug: RoleTrackSlug;
  repoPublic: boolean;
  isFork?: boolean;
  commitCount: number;
  readmeChars: number;
  treePaths: string[];
  httpStatus: number | null;
}): { passed: boolean; report: RoleCapstoneAuditReport } {
  const treeHygiene = evaluateRepoTreeHygiene(params.treePaths);
  const hasEnvExample = params.treePaths.some((p) =>
    p.toLowerCase().endsWith('.env.example')
  );
  const stackCheck = checkStackSpecificArtifacts(params.roleSlug, params.treePaths);

  const hasLeakedEnv = treeHygiene.leakedEnvFiles.length > 0;
  const commitsOk = params.commitCount >= 8;
  const readmeOk =
    params.readmeChars >= 800 &&
    !hasLeakedEnv &&
    (params.roleSlug === 'data-analytics' || hasEnvExample || treeHygiene.hasGitignore);
  const httpOk =
    params.httpStatus !== null && params.httpStatus >= 200 && params.httpStatus < 400;

  const checks: RoleAuditCheck[] = [
    {
      id: 'repo_public',
      label: 'Public GitHub Repository',
      passed: params.repoPublic && !params.isFork,
      message:
        params.repoPublic && !params.isFork
          ? 'Public non-fork repository confirmed.'
          : 'Repository must be public and non-forked.',
    },
    {
      id: 'commit_history',
      label: 'Incremental Commits (>= 8 commits)',
      passed: commitsOk,
      message: commitsOk
        ? `${params.commitCount} commits verified across project build.`
        : `Found ${params.commitCount} commits; ship >= 8 incremental milestone commits.`,
    },
    {
      id: 'readme_and_secrets',
      label: 'Architecture README (> 800 chars) & Secret Hygiene',
      passed: readmeOk,
      message: hasLeakedEnv
        ? 'Detected committed .env secrets! Remove .env and keep .env.example.'
        : readmeOk
          ? `README verified (${params.readmeChars} chars) with clean secret hygiene.`
          : `README (${params.readmeChars} chars) must exceed 800 chars with .env.example/.gitignore.`,
    },
    {
      id: 'stack_artifacts',
      label: 'Role Stack Artifacts (Docker / CI / Manifests)',
      passed: stackCheck.passed,
      message: stackCheck.message,
    },
    {
      id: 'live_url_health',
      label: 'Live Deployment Health Check (HTTP 200 OK)',
      passed: httpOk,
      message: httpOk
        ? `Live endpoint responded with HTTP ${params.httpStatus}.`
        : 'Live URL did not return HTTP 200-399 within 6 seconds.',
    },
  ];

  const passed = checks.every((c) => c.passed);
  return {
    passed,
    report: {
      checked_at: new Date().toISOString(),
      readme_ok: readmeOk,
      commits_count: params.commitCount,
      docker_ok: stackCheck.dockerOk,
      stack_ok: stackCheck.passed,
      http_status: params.httpStatus,
      checks,
    },
  };
}

export async function runRoleCapstoneVerification(params: {
  roleSlug: RoleTrackSlug;
  githubRepoUrl: string;
  liveDemoUrl: string;
}): Promise<{
  normalizedRepoUrl: string;
  passed: boolean;
  report: RoleCapstoneAuditReport;
}> {
  const parsed = parseGitHubUrl(params.githubRepoUrl);
  if (!parsed) {
    throw new Error('Invalid GitHub repository URL.');
  }
  if (!isSafePublicUrl(params.liveDemoUrl)) {
    throw new Error('Live deployment URL must be a public http:// or https:// address.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'PlacementPrep-Track05-Auditor',
  };
  if (process.env.GITHUB_READ_TOKEN?.trim()) {
    headers.Authorization = `Bearer ${process.env.GITHUB_READ_TOKEN.trim()}`;
  }

  let repoPublic = false;
  let isFork = false;
  let defaultBranch = 'main';
  let commitCount = 0;
  let readmeChars = 0;
  let treePaths: string[] = [];
  let httpStatus: number | null = null;

  try {
    const repoRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`,
      { headers, signal: AbortSignal.timeout(6000) }
    );
    if (repoRes.ok) {
      const repoJson = (await repoRes.json()) as {
        private?: boolean;
        fork?: boolean;
        default_branch?: string;
      };
      repoPublic = repoJson.private === false;
      isFork = Boolean(repoJson.fork);
      defaultBranch = repoJson.default_branch || 'main';
    }

    if (repoPublic) {
      const [commitsRes, readmeRes, treeRes] = await Promise.all([
        fetch(
          `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/commits?per_page=25`,
          { headers, signal: AbortSignal.timeout(6000) }
        ),
        fetch(
          `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/contents/README.md`,
          { headers, signal: AbortSignal.timeout(6000) }
        ),
        fetch(
          `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`,
          { headers, signal: AbortSignal.timeout(6000) }
        ),
      ]);

      if (commitsRes.ok) {
        const commits = (await commitsRes.json()) as unknown[];
        if (Array.isArray(commits)) commitCount = commits.length;
      }
      if (readmeRes.ok) {
        const rJson = (await readmeRes.json()) as { content?: string; size?: number };
        if (rJson.content) {
          readmeChars = Buffer.from(rJson.content, 'base64').toString('utf8').trim().length;
        } else {
          readmeChars = rJson.size ?? 0;
        }
      }
      if (treeRes.ok) {
        const tJson = (await treeRes.json()) as { tree?: Array<{ path?: string }> };
        treePaths = (tJson.tree ?? []).map((n) => n.path ?? '').filter(Boolean);
      }
    }
  } catch {
    // Graceful network failure handled by failed check statuses
  }

  try {
    const liveRes = await fetch(params.liveDemoUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(6000),
    });
    httpStatus = liveRes.status;
  } catch {
    httpStatus = null;
  }

  const evalResult = evaluateRoleRepoSnapshot({
    roleSlug: params.roleSlug,
    repoPublic,
    isFork,
    commitCount,
    readmeChars,
    treePaths,
    httpStatus,
  });

  return {
    normalizedRepoUrl: parsed.normalizedUrl,
    passed: evalResult.passed,
    report: evalResult.report,
  };
}
