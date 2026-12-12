const UNIT_SUFFIX_REGEX =
  /\b(days?|hrs?|hours?|mins?|minutes?|secs?|seconds?|km\/hr|kmph|m\/s|cm|mm|km|kg|grams?|g|liters?|litres?|years?|yrs?|rs\.?|inr)\b/gi;

/**
 * Safely parses numeric, decimal, currency, percentage, or simple fraction (`a/b`) inputs
 * without using `eval()`. Returns `null` when the string is not a finite numeric expression.
 */
export function parseNumericToken(raw: string): number | null {
  if (typeof raw !== 'string') return null;

  let cleaned = raw
    .trim()
    .replace(/[₹$€£,%]/g, '')
    .replace(UNIT_SUFFIX_REGEX, '')
    .replace(/\s+/g, '');

  if (!cleaned) return null;

  if (/^[+-]?\d+(?:\.\d+)?\/[+-]?\d+(?:\.\d+)?$/.test(cleaned)) {
    const [numStr, denStr] = cleaned.split('/');
    const num = Number(numStr);
    const den = Number(denStr);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return null;
    }
    return num / den;
  }

  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(cleaned)) {
    return null;
  }

  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export interface FubGradeResult {
  valid: boolean;
  parsedUser: number | null;
  parsedCorrect: number | null;
  isCorrect: boolean;
}

/**
 * Grades a Fill-Up-the-Box (FUB) numeric answer within the configured tolerance.
 */
export function gradeFubResponse(
  userResponse: string,
  correctAnswer: string,
  tolerance = 0.01
): FubGradeResult {
  const parsedUser = parseNumericToken(userResponse);
  const parsedCorrect = parseNumericToken(correctAnswer);
  if (parsedUser === null || parsedCorrect === null) {
    return {
      valid: false,
      parsedUser,
      parsedCorrect,
      isCorrect: false,
    };
  }

  const safeTolerance = Math.max(0, Number.isFinite(tolerance) ? tolerance : 0.01);
  return {
    valid: true,
    parsedUser,
    parsedCorrect,
    isCorrect: Math.abs(parsedUser - parsedCorrect) <= safeTolerance,
  };
}
