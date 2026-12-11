import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getSafeRedirectTarget,
  resolveRouteRedirect,
} from '../dist-server/src/lib/auth/route-guard.js';

const UNAUTH = { authenticated: false, role: 'student', onboardingCompleted: false };
const STUDENT_PENDING = { authenticated: true, role: 'student', onboardingCompleted: false };
const STUDENT_READY = { authenticated: true, role: 'student', onboardingCompleted: true };
const ADMIN = { authenticated: true, role: 'admin', onboardingCompleted: false };
const SUSPENDED = { authenticated: true, role: 'student', onboardingCompleted: true, isActive: false };

test('proxy route-guard: unauthenticated visitors', () => {
  for (const path of ['/', '/login', '/signup', '/reset-password']) {
    assert.equal(resolveRouteRedirect(path, UNAUTH), null, `${path} should be public`);
  }
  for (const path of [
    '/dashboard',
    '/tracks/dsa',
    '/onboarding',
    '/projects',
    '/career',
    '/profile',
    '/admin/dashboard',
    '/admin/users',
  ]) {
    assert.equal(resolveRouteRedirect(path, UNAUTH), '/login', `${path} must redirect to /login`);
  }
});

test('proxy route-guard: admin role isolation and redirects', () => {
  for (const path of ['/login', '/signup', '/onboarding', '/dashboard']) {
    assert.equal(
      resolveRouteRedirect(path, ADMIN),
      '/admin/dashboard',
      `Admin visiting ${path} must redirect to /admin/dashboard`
    );
  }
  for (const path of ['/admin/dashboard', '/admin/users', '/admin/curriculum', '/admin/projects', '/admin/jobs']) {
    assert.equal(resolveRouteRedirect(path, ADMIN), null, `Admin should access ${path}`);
  }
});

test('proxy route-guard: student with onboarding_completed = false', () => {
  assert.equal(resolveRouteRedirect('/onboarding', STUDENT_PENDING), null);
  for (const path of ['/dashboard', '/tracks/dsa', '/projects', '/career', '/profile', '/admin/dashboard', '/login', '/signup']) {
    assert.equal(
      resolveRouteRedirect(path, STUDENT_PENDING),
      '/onboarding',
      `Incomplete student visiting ${path} must redirect to /onboarding`
    );
  }
});

test('proxy route-guard: student with onboarding_completed = true', () => {
  for (const path of ['/dashboard', '/tracks/dsa', '/projects', '/career', '/profile']) {
    assert.equal(resolveRouteRedirect(path, STUDENT_READY), null, `Onboarded student should access ${path}`);
  }
  for (const path of ['/login', '/signup', '/onboarding', '/admin/dashboard', '/admin/users']) {
    assert.equal(
      resolveRouteRedirect(path, STUDENT_READY),
      '/dashboard',
      `Onboarded student visiting ${path} must redirect to /dashboard`
    );
  }
});

test('proxy route-guard: suspended accounts redirect to /login', () => {
  assert.equal(resolveRouteRedirect('/dashboard', SUSPENDED), '/login');
  assert.equal(resolveRouteRedirect('/login', SUSPENDED), null);
});

test('proxy route-guard: safe redirect targets block open redirects and admin escalation', () => {
  assert.equal(getSafeRedirectTarget('/tracks/dsa', 'student'), '/tracks/dsa');
  assert.equal(getSafeRedirectTarget('/admin/dashboard', 'student'), null);
  assert.equal(getSafeRedirectTarget('https://evil.com', 'student'), null);
  assert.equal(getSafeRedirectTarget('//evil.com', 'student'), null);
  assert.equal(getSafeRedirectTarget('/admin/users', 'admin'), '/admin/users');
  assert.equal(getSafeRedirectTarget('/dashboard', 'admin'), null);
});
