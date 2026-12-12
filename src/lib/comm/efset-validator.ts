import type { CefrLevel } from './speech-evaluator.js';

export interface EfSetValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  error?: string;
}

/**
 * Validates that an EF SET certificate URL uses HTTPS on `cert.efset.org` with a certificate ID path.
 */
export function validateEfSetCertificateUrl(rawUrl: string): EfSetValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Certificate URL is required.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Invalid URL format.' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, error: 'EF SET certificate link must use HTTPS.' };
  }

  if (parsed.hostname.toLowerCase() !== 'cert.efset.org') {
    return { valid: false, error: 'URL must be hosted on cert.efset.org.' };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length === 0 || segments[0]!.length < 4) {
    return { valid: false, error: 'Missing valid EF SET certificate identifier path.' };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
  };
}

export function cefrScoreToGse(cefr: CefrLevel, efSetScore100?: number): number {
  if (typeof efSetScore100 === 'number' && Number.isFinite(efSetScore100)) {
    return Math.max(10, Math.min(90, Math.round(10 + (efSetScore100 / 100) * 78)));
  }
  const map: Record<CefrLevel, number> = {
    A1: 24,
    A2: 36,
    B1: 50,
    B2: 65,
    C1: 79,
    C2: 88,
  };
  return map[cefr];
}
