import fs from 'node:fs';
import path from 'node:path';
import type {
  UserAptitudeAttempt,
  UserAptitudeMock,
  UserAptitudeProgress,
} from './types.js';

interface AptitudeLocalDb {
  progress: Record<string, UserAptitudeProgress>;
  attempts: UserAptitudeAttempt[];
  mocks: Record<string, UserAptitudeMock>;
}

const APTITUDE_DB_PATH = path.resolve(process.cwd(), 'data', 'aptitude.json');

const EMPTY_DB: AptitudeLocalDb = {
  progress: {},
  attempts: [],
  mocks: {},
};

export function loadLocalAptitudeDb(): AptitudeLocalDb {
  try {
    if (!fs.existsSync(APTITUDE_DB_PATH)) {
      return { progress: {}, attempts: [], mocks: {} };
    }
    const raw = fs.readFileSync(APTITUDE_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AptitudeLocalDb>;
    return {
      progress: parsed.progress ?? {},
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      mocks: parsed.mocks ?? {},
    };
  } catch {
    return { ...EMPTY_DB, progress: {}, attempts: [], mocks: {} };
  }
}

export function saveLocalAptitudeDb(next: AptitudeLocalDb): void {
  const dir = path.dirname(APTITUDE_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(APTITUDE_DB_PATH, JSON.stringify(next, null, 2), 'utf8');
}
