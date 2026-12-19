import fs from 'node:fs';
import path from 'node:path';
import { writeJsonAtomicSync } from '../../lib/fs/atomic-json';
import type {
  UserAptitudeAttempt,
  UserAptitudeMock,
  UserAptitudeProgress,
} from './types';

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
  writeJsonAtomicSync(APTITUDE_DB_PATH, next);
}
