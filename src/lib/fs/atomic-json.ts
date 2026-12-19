import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Writes JSON atomically with a Windows-safe fallback when Defender or concurrent
 * file handles transiently lock renameSync targets with EPERM/EBUSY.
 */
export function writeJsonAtomicSync(filePath: string, data: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const serialized = JSON.stringify(data, null, 2);
  const nonce = crypto.randomBytes(4).toString('hex');
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${nonce}.tmp`;

  try {
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, filePath);
  } catch {
    fs.writeFileSync(filePath, serialized, 'utf8');
  } finally {
    if (fs.existsSync(tmpPath)) {
      try {
        fs.rmSync(tmpPath, { force: true });
      } catch {
        // Ignore cleanup failure if handle closed right after fallback write
      }
    }
  }
}
