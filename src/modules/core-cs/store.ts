import fs from 'node:fs';
import path from 'node:path';
import type {
  CoreCsProblem,
  CoreCsSqlSchema,
  UserCoreCsProgress,
} from './types.js';

export interface CoreCsLocalDb {
  progress: Record<string, UserCoreCsProgress>;
  custom_problems: CoreCsProblem[];
  custom_schemas: CoreCsSqlSchema[];
}

const CORE_CS_DB_PATH = path.resolve(process.cwd(), 'data', 'core-cs.json');

const EMPTY_DB: CoreCsLocalDb = {
  progress: {},
  custom_problems: [],
  custom_schemas: [],
};

export function loadLocalCoreCsDb(): CoreCsLocalDb {
  try {
    if (!fs.existsSync(CORE_CS_DB_PATH)) {
      return { progress: {}, custom_problems: [], custom_schemas: [] };
    }
    const raw = fs.readFileSync(CORE_CS_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CoreCsLocalDb>;
    return {
      progress: parsed.progress ?? {},
      custom_problems: Array.isArray(parsed.custom_problems) ? parsed.custom_problems : [],
      custom_schemas: Array.isArray(parsed.custom_schemas) ? parsed.custom_schemas : [],
    };
  } catch {
    return { ...EMPTY_DB, progress: {}, custom_problems: [], custom_schemas: [] };
  }
}

export function saveLocalCoreCsDb(next: CoreCsLocalDb): void {
  const dir = path.dirname(CORE_CS_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(CORE_CS_DB_PATH, JSON.stringify(next, null, 2), 'utf8');
}
