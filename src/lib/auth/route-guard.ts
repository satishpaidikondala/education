export type AppRole = 'student' | 'admin';

export interface RouteAuthContext {
  authenticated: boolean;
  role: AppRole;
  onboardingCompleted: boolean;
  isActive?: boolean;
}

const PROTECTED_STUDENT_PREFIXES = ['/dashboard', '/tracks', '/projects', '/career', '/profile'];

export function isStudentProtectedPath(pathname: string): boolean {
  return PROTECTED_STUDENT_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export function isOnboardingPath(pathname: string): boolean {
  return pathname === '/onboarding' || pathname.startsWith('/onboarding/');
}

export function isAuthEntryPath(pathname: string): boolean {
  return pathname === '/login' || pathname === '/signup';
}

export function isProtectedPath(pathname: string): boolean {
  return isStudentProtectedPath(pathname) || isAdminPath(pathname) || isOnboardingPath(pathname);
}

/**
 * Validates that a redirect target is a safe local path allowed for the user's role.
 */
export function getSafeRedirectTarget(
  rawTarget: string | null | undefined,
  role: AppRole
): string | null {
  if (!rawTarget) return null;
  const trimmed = rawTarget.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return null;
  }
  const pathname = trimmed.split('?')[0] ?? trimmed;
  if (isAuthEntryPath(pathname) || isOnboardingPath(pathname)) {
    return null;
  }
  if (role === 'student' && isAdminPath(pathname)) {
    return null;
  }
  if (role === 'admin' && !isAdminPath(pathname)) {
    return null;
  }
  return trimmed;
}

/**
 * Pure 2-role + onboarding route-guard policy shared by proxy.ts and unit tests.
 * Returns the destination pathname to redirect to, or null when access is allowed.
 */
export function resolveRouteRedirect(pathname: string, auth: RouteAuthContext): string | null {
  if (!auth.authenticated) {
    if (isProtectedPath(pathname)) {
      return '/login';
    }
    return null;
  }

  if (auth.isActive === false) {
    if (pathname !== '/login') {
      return '/login';
    }
    return null;
  }

  if (auth.role === 'admin') {
    if (
      isAuthEntryPath(pathname) ||
      isOnboardingPath(pathname) ||
      pathname === '/dashboard' ||
      pathname.startsWith('/dashboard/')
    ) {
      return '/admin/dashboard';
    }
    return null;
  }

  // Student role
  if (!auth.onboardingCompleted) {
    if (
      isStudentProtectedPath(pathname) ||
      isAdminPath(pathname) ||
      isAuthEntryPath(pathname)
    ) {
      return '/onboarding';
    }
    return null;
  }

  // Student with onboarding_completed = true
  if (isAuthEntryPath(pathname) || isOnboardingPath(pathname) || isAdminPath(pathname)) {
    return '/dashboard';
  }

  return null;
}
