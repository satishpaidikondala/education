export interface ParsedGitHubRepo {
  owner: string;
  repo: string;
  normalizedUrl: string;
}

/**
 * Safely parses and normalizes a GitHub repository URL.
 * Supports trailing slashes, `.git` suffixes, and subpaths (`/tree/main`),
 * rejecting non-GitHub hosts or malformed URLs.
 */
export function parseGitHubUrl(rawUrl: string): ParsedGitHubRepo | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;

    const host = parsed.hostname.toLowerCase();
    if (host !== 'github.com' && host !== 'www.github.com') return null;

    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;

    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    if (!owner || !repo) return null;
    if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) {
      return null;
    }

    return {
      owner,
      repo,
      normalizedUrl: `https://github.com/${owner}/${repo}`,
    };
  } catch {
    return null;
  }
}

export function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.')
  ) {
    return true;
  }
  const match172 = /^172\.(\d+)\./.exec(host);
  if (match172) {
    const secondOctet = Number(match172[1]);
    if (secondOctet >= 16 && secondOctet <= 31) return true;
  }
  return false;
}

export function isSafePublicUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    return !isPrivateOrLocalHostname(parsed.hostname);
  } catch {
    return false;
  }
}

/**
 * Pure check inspecting a Git tree file list for .gitignore and leaked .env files
 * (excluding harmless templates such as .env.example / .env.sample / .env.template).
 */
export function evaluateRepoTreeHygiene(treePaths: string[]): {
  passed: boolean;
  hasGitignore: boolean;
  leakedEnvFiles: string[];
} {
  const hasGitignore = treePaths.some((p) => p === '.gitignore');
  const leakedEnvFiles = treePaths.filter((p) => {
    const base = p.split('/').pop()?.toLowerCase() ?? '';
    if (!base.startsWith('.env')) return false;
    if (
      base === '.env.example' ||
      base === '.env.sample' ||
      base === '.env.template' ||
      base === '.env.schema'
    ) {
      return false;
    }
    return base === '.env' || base.startsWith('.env.');
  });

  return {
    passed: hasGitignore && leakedEnvFiles.length === 0,
    hasGitignore,
    leakedEnvFiles,
  };
}

export type CapstoneState = 'in_progress' | 'audit_failed' | 'audit_passed' | 'verified';

export function computeSubmissionStatusAfterAudit(params: {
  auditPassed: boolean;
  requiredChecklistIds: string[];
  completedChecklistIds: string[];
}): { status: CapstoneState; allChecklistDone: boolean } {
  const completedSet = new Set(params.completedChecklistIds);
  const allChecklistDone =
    params.requiredChecklistIds.length > 0 &&
    params.requiredChecklistIds.every((id) => completedSet.has(id));

  if (!params.auditPassed) {
    return { status: 'audit_failed', allChecklistDone };
  }

  return {
    status: allChecklistDone ? 'verified' : 'audit_passed',
    allChecklistDone,
  };
}

export function computeSubmissionStatusAfterChecklist(params: {
  auditPassed: boolean;
  requiredChecklistIds: string[];
  completedChecklistIds: string[];
}): { status: CapstoneState; allChecklistDone: boolean } {
  const completedSet = new Set(params.completedChecklistIds);
  const allChecklistDone =
    params.requiredChecklistIds.length > 0 &&
    params.requiredChecklistIds.every((id) => completedSet.has(id));

  if (!params.auditPassed) {
    return { status: 'in_progress', allChecklistDone };
  }

  return {
    status: allChecklistDone ? 'verified' : 'audit_passed',
    allChecklistDone,
  };
}
