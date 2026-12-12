import fs from 'node:fs';
import path from 'node:path';
import type {
  CefrBenchmarkRecord,
  CommAttemptRecord,
  CommSrEntry,
} from './types.js';

export interface CommLocalDb {
  attempts: CommAttemptRecord[];
  benchmarks: CefrBenchmarkRecord[];
  sr_queue: Record<string, CommSrEntry>;
  drill_history: Record<string, { lastCorrect: boolean; attempts: number; lastAt: string }>;
}

const COMM_DB_PATH = path.resolve(process.cwd(), 'data', 'comm.json');

const EMPTY_DB: CommLocalDb = {
  attempts: [],
  benchmarks: [],
  sr_queue: {},
  drill_history: {},
};

export function loadLocalCommDb(): CommLocalDb {
  try {
    if (!fs.existsSync(COMM_DB_PATH)) {
      return { attempts: [], benchmarks: [], sr_queue: {}, drill_history: {} };
    }
    const raw = fs.readFileSync(COMM_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CommLocalDb>;
    return {
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      benchmarks: Array.isArray(parsed.benchmarks) ? parsed.benchmarks : [],
      sr_queue: parsed.sr_queue ?? {},
      drill_history: parsed.drill_history ?? {},
    };
  } catch {
    return { ...EMPTY_DB, attempts: [], benchmarks: [], sr_queue: {}, drill_history: {} };
  }
}

export function saveLocalCommDb(next: CommLocalDb): void {
  const dir = path.dirname(COMM_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(COMM_DB_PATH, JSON.stringify(next, null, 2), 'utf8');
}
