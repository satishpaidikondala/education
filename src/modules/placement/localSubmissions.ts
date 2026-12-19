import fs from 'node:fs';
import path from 'node:path';
import { writeJsonAtomicSync } from '../../lib/fs/atomic-json';
import type {
  CapstoneAuditReport,
  CapstoneSubmissionStatus,
} from '../../lib/github/auditor';

export interface StoredCapstoneSubmission {
  brief_id: string;
  github_repo_url: string;
  live_demo_url: string | null;
  status: CapstoneSubmissionStatus;
  repo_verified: boolean;
  live_url_verified: boolean;
  audit_report: CapstoneAuditReport | null;
  checklist_completed: string[];
  verified_at: string | null;
  updated_at: string;
}

const CAPSTONES_DB_PATH = path.resolve(process.cwd(), 'data', 'capstones.json');

export function loadLocalCapstoneSubmissions(): Record<string, StoredCapstoneSubmission> {
  try {
    if (!fs.existsSync(CAPSTONES_DB_PATH)) {
      return {};
    }
    const raw = fs.readFileSync(CAPSTONES_DB_PATH, 'utf8');
    return JSON.parse(raw) as Record<string, StoredCapstoneSubmission>;
  } catch {
    return {};
  }
}

export function saveLocalCapstoneSubmission(
  briefId: string,
  submission: StoredCapstoneSubmission
): StoredCapstoneSubmission {
  const all = loadLocalCapstoneSubmissions();
  all[briefId] = submission;
  writeJsonAtomicSync(CAPSTONES_DB_PATH, all);
  return submission;
}
