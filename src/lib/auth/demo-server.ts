import { cookies } from 'next/headers';
import {
  DEMO_SESSION_COOKIE,
  parseDemoSession,
  type DemoSession,
} from './demo-session';

export async function getDemoSessionFromCookies(): Promise<DemoSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
  return parseDemoSession(raw);
}
