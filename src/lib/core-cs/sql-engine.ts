export type SqlDialect = 'sqlite' | 'postgresql' | 'mysql';

export interface SqlDataset {
  tables: Record<string, Array<Record<string, string | number | null>>>;
  indexedColumns?: string[];
}

export interface SqlExecutionOutput {
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
  explainPlan: string[];
  scanWarnings: string[];
  dialectNotes: string[];
  error?: string;
}

export interface SqlVerificationResult {
  passedSample: boolean;
  passedEdgeCases: boolean;
  studentSample: SqlExecutionOutput;
  expectedSample: SqlExecutionOutput;
  edgeCaseDiffSummary: string;
}

type Row = Record<string, string | number | null>;

function splitTopLevel(expr: string, delimiter = ','): string[] {
  const parts: string[] = [];
  let cur = '';
  let depth = 0;
  let quote: "'" | '"' | null = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i]!;
    if ((ch === "'" || ch === '"') && !quote) {
      quote = ch;
    } else if (ch === quote) {
      quote = null;
    } else if (!quote) {
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (depth === 0 && expr.slice(i, i + delimiter.length).toUpperCase() === delimiter.toUpperCase()) {
        parts.push(cur.trim());
        cur = '';
        i += delimiter.length - 1;
        continue;
      }
    }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function getColumnValue(row: Row, rawCol: string): string | number | null {
  const key = rawCol.trim().replace(/^["'`]|["'`]$/g, '');
  if (key in row) return row[key] ?? null;
  const bare = key.includes('.') ? key.split('.').pop()! : key;
  if (bare in row) return row[bare] ?? null;
  // Suffix match on alias.col
  const matchedKey = Object.keys(row).find(
    (k) => k.toLowerCase() === key.toLowerCase() || k.toLowerCase().endsWith(`.${bare.toLowerCase()}`)
  );
  return matchedKey ? row[matchedKey] ?? null : null;
}

function parseLiteral(raw: string): string | number | null {
  const trimmed = raw.trim();
  if (/^null$/i.test(trimmed)) return null;
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
  ) {
    return trimmed.slice(1, -1);
  }
  if (/^[+-]?\d+(?:\.\d+)?$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}

function evaluateCondition(row: Row, condText: string): boolean {
  const trimmed = condText.trim();
  if (!trimmed) return true;

  // Strip redundant outer parens
  if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
    return evaluateCondition(row, trimmed.slice(1, -1));
  }

  const orParts = splitTopLevel(trimmed, ' OR ');
  if (orParts.length > 1) {
    return orParts.some((p) => evaluateCondition(row, p));
  }

  const andParts = splitTopLevel(trimmed, ' AND ');
  if (andParts.length > 1) {
    return andParts.every((p) => evaluateCondition(row, p));
  }

  const isNullMatch = trimmed.match(/^(.+?)\s+IS\s+(NOT\s+)?NULL$/i);
  if (isNullMatch) {
    const val = getColumnValue(row, isNullMatch[1]!);
    const negated = Boolean(isNullMatch[2]);
    return negated ? val !== null && val !== undefined : val === null || val === undefined;
  }

  const inMatch = trimmed.match(/^(.+?)\s+(NOT\s+)?IN\s*\((.+)\)$/i);
  if (inMatch) {
    const val = getColumnValue(row, inMatch[1]!);
    const items = splitTopLevel(inMatch[3]!, ',').map(parseLiteral);
    const has = items.some((x) => x === val);
    return inMatch[2] ? !has : has;
  }

  const betweenMatch = trimmed.match(/^(.+?)\s+BETWEEN\s+(.+?)\s+AND\s+(.+?)$/i);
  if (betweenMatch) {
    const val = getColumnValue(row, betweenMatch[1]!);
    const low = parseLiteral(betweenMatch[2]!);
    const high = parseLiteral(betweenMatch[3]!);
    if (val === null || low === null || high === null) return false;
    return val >= low && val <= high;
  }

  const likeMatch = trimmed.match(/^(.+?)\s+LIKE\s+(['"].+['"])$/i);
  if (likeMatch) {
    const val = String(getColumnValue(row, likeMatch[1]!) ?? '');
    const pattern = String(parseLiteral(likeMatch[2]!) ?? '')
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/%/g, '.*')
      .replace(/_/g, '.');
    return new RegExp(`^${pattern}$`, 'i').test(val);
  }

  const cmpMatch = trimmed.match(/^(.+?)\s*(!=|<>|<=|>=|=|<|>)\s*(.+)$/);
  if (cmpMatch) {
    const lhsExpr = cmpMatch[1]!.trim();
    const op = cmpMatch[2]!;
    const rhsRaw = cmpMatch[3]!.trim();
    const lhsVal = getColumnValue(row, lhsExpr);
    const isRhsQuotedOrNum =
      rhsRaw.startsWith("'") || rhsRaw.startsWith('"') || /^[+-]?\d/.test(rhsRaw) || /^null$/i.test(rhsRaw);
    const rhsVal = isRhsQuotedOrNum ? parseLiteral(rhsRaw) : getColumnValue(row, rhsRaw);

    if (lhsVal === null || rhsVal === null) return false;
    if (op === '=') return lhsVal == rhsVal;
    if (op === '!=' || op === '<>') return lhsVal != rhsVal;
    if (op === '<') return lhsVal < rhsVal;
    if (op === '<=') return lhsVal <= rhsVal;
    if (op === '>') return lhsVal > rhsVal;
    if (op === '>=') return lhsVal >= rhsVal;
  }

  return true;
}

function resolveExpr(row: Row, expr: string, groupRows?: Row[]): string | number | null {
  const clean = expr.trim();

  // Window functions handled separately before final projection; fallback here if already attached
  if (clean in row) return row[clean] ?? null;

  const coalesceMatch = clean.match(/^COALESCE\s*\((.+)\)$/i);
  if (coalesceMatch) {
    const args = splitTopLevel(coalesceMatch[1]!, ',');
    for (const arg of args) {
      const val =
        arg.startsWith("'") || /^[+-]?\d/.test(arg)
          ? parseLiteral(arg)
          : getColumnValue(row, arg);
      if (val !== null && val !== undefined) return val;
    }
    return null;
  }

  const aggMatch = clean.match(/^(COUNT|SUM|AVG|MAX|MIN)\s*\((.+)\)$/i);
  if (aggMatch && groupRows) {
    const fn = aggMatch[1]!.toUpperCase();
    const inner = aggMatch[2]!.trim();
    if (fn === 'COUNT') {
      if (inner === '*') return groupRows.length;
      const distinctMatch = inner.match(/^DISTINCT\s+(.+)$/i);
      if (distinctMatch) {
        const vals = new Set(
          groupRows
            .map((r) => getColumnValue(r, distinctMatch[1]!))
            .filter((v) => v !== null && v !== undefined)
        );
        return vals.size;
      }
      return groupRows.filter((r) => getColumnValue(r, inner) !== null).length;
    }
    const nums = groupRows
      .map((r) => getColumnValue(r, inner))
      .filter((v): v is number => typeof v === 'number');
    if (nums.length === 0) return fn === 'SUM' ? 0 : null;
    if (fn === 'SUM') return Math.round(nums.reduce((a, b) => a + b, 0) * 100) / 100;
    if (fn === 'AVG') return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
    if (fn === 'MAX') return Math.max(...nums);
    if (fn === 'MIN') return Math.min(...nums);
  }

  // Binary arithmetic (e.g. a * b, total - discount)
  const arithMatch = clean.match(/^([A-Za-z_][A-Za-z0-9_.]*)\s*([+\-*/])\s*([A-Za-z_0-9.]+)$/);
  if (arithMatch) {
    const l = Number(getColumnValue(row, arithMatch[1]!));
    const rToken = arithMatch[3]!;
    const r = /^[+-]?\d/.test(rToken) ? Number(rToken) : Number(getColumnValue(row, rToken));
    if (Number.isFinite(l) && Number.isFinite(r)) {
      if (arithMatch[2] === '+') return l + r;
      if (arithMatch[2] === '-') return l - r;
      if (arithMatch[2] === '*') return Math.round(l * r * 100) / 100;
      if (arithMatch[2] === '/' && r !== 0) return Math.round((l / r) * 100) / 100;
    }
  }

  if (clean.startsWith("'") || clean.startsWith('"') || /^[+-]?\d+(?:\.\d+)?$/.test(clean)) {
    return parseLiteral(clean);
  }

  return getColumnValue(row, clean);
}

function prefixRow(row: Row, alias: string): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    out[`${alias}.${k}`] = v;
    if (!(k in out)) out[k] = v;
  }
  return out;
}

function findLastTopLevelClause(
  sql: string,
  keywordPattern: RegExp
): { before: string; after: string } | null {
  let depth = 0;
  let quote: "'" | '"' | null = null;
  let lastIdx = -1;
  let lastLen = 0;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i]!;
    if ((ch === "'" || ch === '"') && !quote) {
      quote = ch;
    } else if (ch === quote) {
      quote = null;
    } else if (!quote) {
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (depth === 0) {
        const prevCh = i > 0 ? sql[i - 1]! : ' ';
        if (/\s/.test(prevCh)) {
          const m = sql.slice(i).match(keywordPattern);
          if (m && m.index === 0) {
            lastIdx = i;
            lastLen = m[0].length;
          }
        }
      }
    }
  }

  if (lastIdx === -1) return null;
  return {
    before: sql.slice(0, lastIdx).trim(),
    after: sql.slice(lastIdx + lastLen).trim(),
  };
}

function executeSingleSelect(rawSql: string, tables: Record<string, Row[]>): {
  columns: string[];
  rows: Row[];
  explainPlan: string[];
  scanWarnings: string[];
} {
  let sql = rawSql.trim().replace(/;+\s*$/, '');
  const explainPlan: string[] = [];
  const scanWarnings: string[] = [];

  // 1. Parse optional LIMIT
  let limitCount: number | null = null;
  const limitSplit = findLastTopLevelClause(sql, /^LIMIT\s+/i);
  if (limitSplit && /^\d+$/.test(limitSplit.after)) {
    limitCount = Number(limitSplit.after);
    sql = limitSplit.before;
  }

  // 2. Parse optional ORDER BY
  let orderSpec: Array<{ expr: string; desc: boolean }> = [];
  const orderSplit = findLastTopLevelClause(sql, /^ORDER\s+BY\s+/i);
  if (orderSplit) {
    orderSpec = splitTopLevel(orderSplit.after, ',').map((part) => {
      const m = part.trim().match(/^(.+?)\s+(ASC|DESC)$/i);
      return m
        ? { expr: m[1]!.trim(), desc: m[2]!.toUpperCase() === 'DESC' }
        : { expr: part.trim(), desc: false };
    });
    sql = orderSplit.before;
  }

  // 3. Parse optional HAVING
  let havingClause: string | null = null;
  const havingSplit = findLastTopLevelClause(sql, /^HAVING\s+/i);
  if (havingSplit) {
    havingClause = havingSplit.after;
    sql = havingSplit.before;
  }

  // 4. Parse optional GROUP BY
  let groupByCols: string[] = [];
  const groupSplit = findLastTopLevelClause(sql, /^GROUP\s+BY\s+/i);
  if (groupSplit) {
    groupByCols = splitTopLevel(groupSplit.after, ',').map((s) => s.trim());
    sql = groupSplit.before;
  }

  // 5. Parse optional WHERE
  let whereClause: string | null = null;
  const whereSplit = findLastTopLevelClause(sql, /^WHERE\s+/i);
  if (whereSplit) {
    whereClause = whereSplit.after;
    sql = whereSplit.before;
  }

  // 6. Parse SELECT ... FROM ... (+ JOINs)
  const selectFromMatch = sql.match(/^SELECT\s+(DISTINCT\s+)?([\s\S]+?)\s+FROM\s+([\s\S]+)$/i);
  if (!selectFromMatch) {
    throw new Error('Syntax error: expected SELECT ... FROM <table_name>.');
  }

  const distinct = Boolean(selectFromMatch[1]);
  const selectListRaw = selectFromMatch[2]!.trim();
  const fromRaw = selectFromMatch[3]!.trim();

  // Split base table + JOIN clauses
  const joinRegex = /\b(INNER\s+JOIN|LEFT\s+(?:OUTER\s+)?JOIN|JOIN)\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s+(?:AS\s+)?([A-Za-z_][A-Za-z0-9_]*))?\s+ON\s+([\s\S]+?)(?=\s+(?:INNER\s+JOIN|LEFT\s+(?:OUTER\s+)?JOIN|JOIN)\b|$)/gi;
  const firstJoinIdx = fromRaw.search(/\b(INNER\s+JOIN|LEFT\s+(?:OUTER\s+)?JOIN|JOIN)\b/i);
  const basePart = (firstJoinIdx === -1 ? fromRaw : fromRaw.slice(0, firstJoinIdx)).trim();
  const baseMatch = basePart.match(/^([A-Za-z_][A-Za-z0-9_]*)(?:\s+(?:AS\s+)?([A-Za-z_][A-Za-z0-9_]*))?$/i);
  if (!baseMatch) throw new Error(`Invalid FROM clause: ${basePart}`);

  const baseTableName = baseMatch[1]!;
  const baseAlias = baseMatch[2] ?? baseTableName;
  const baseRows = tables[baseTableName] ?? tables[baseTableName.toLowerCase()];
  if (!baseRows) throw new Error(`Table "${baseTableName}" does not exist in schema.`);

  let workingRows: Row[] = baseRows.map((r) => prefixRow(r, baseAlias));
  explainPlan.push(`SCAN TABLE ${baseTableName} AS ${baseAlias}`);

  if (!whereClause && firstJoinIdx === -1 && baseRows.length > 5) {
    scanWarnings.push(`Sequential scan on ${baseTableName} without WHERE filter.`);
  }
  if (selectListRaw.trim() === '*') {
    scanWarnings.push('Avoid SELECT * in production queries; select explicit columns.');
  }

  if (firstJoinIdx !== -1) {
    const joinsPart = fromRaw.slice(firstJoinIdx);
    let m: RegExpExecArray | null;
    while ((m = joinRegex.exec(joinsPart)) !== null) {
      const joinKind = m[1]!.toUpperCase();
      const jTable = m[2]!;
      const jAlias = m[3] ?? jTable;
      const onClause = m[4]!.trim();
      const jRows = tables[jTable] ?? tables[jTable.toLowerCase()];
      if (!jRows) throw new Error(`Joined table "${jTable}" does not exist.`);

      const isLeft = joinKind.startsWith('LEFT');
      const nextRows: Row[] = [];
      const jCols = jRows[0] ? Object.keys(jRows[0]) : [];
      explainPlan.push(`${isLeft ? 'LEFT ' : ''}HASH JOIN ${jTable} AS ${jAlias} ON ${onClause}`);

      for (const leftRow of workingRows) {
        let matchedAny = false;
        for (const rRaw of jRows) {
          const combined: Row = { ...leftRow };
          for (const [k, v] of Object.entries(rRaw)) {
            combined[`${jAlias}.${k}`] = v;
            if (!(k in combined)) combined[k] = v;
          }
          if (evaluateCondition(combined, onClause)) {
            nextRows.push(combined);
            matchedAny = true;
          }
        }
        if (isLeft && !matchedAny) {
          const padded: Row = { ...leftRow };
          for (const c of jCols) {
            padded[`${jAlias}.${c}`] = null;
          }
          nextRows.push(padded);
        }
      }
      workingRows = nextRows;
    }
  }

  if (whereClause) {
    workingRows = workingRows.filter((r) => evaluateCondition(r, whereClause!));
    explainPlan.push(`FILTER WHERE ${whereClause}`);
  }

  // Projection items
  const selectItems =
    selectListRaw === '*'
      ? (workingRows[0]
          ? Object.keys(workingRows[0]).filter((k) => !k.includes('.'))
          : [])
      : splitTopLevel(selectListRaw, ',');

  const parsedItems = selectItems.map((item) => {
    const aliasMatch = item.match(/^([\s\S]+?)\s+AS\s+([A-Za-z_][A-Za-z0-9_]*)$/i);
    if (aliasMatch) {
      return { expr: aliasMatch[1]!.trim(), alias: aliasMatch[2]!.trim() };
    }
    const bare = item.includes('.') && !item.includes('(') ? item.split('.').pop()! : item;
    return { expr: item.trim(), alias: bare };
  });

  const hasAgg = parsedItems.some((it) =>
    /^(COUNT|SUM|AVG|MAX|MIN)\s*\(/i.test(it.expr)
  );

  let projectedRows: Row[] = [];

  if (groupByCols.length > 0 || hasAgg) {
    const groups = new Map<string, Row[]>();
    for (const row of workingRows) {
      const key =
        groupByCols.length > 0
          ? JSON.stringify(groupByCols.map((c) => getColumnValue(row, c)))
          : '__ALL__';
      const bucket = groups.get(key) ?? [];
      bucket.push(row);
      groups.set(key, bucket);
    }

    for (const bucket of groups.values()) {
      const rep = bucket[0];
      if (!rep && groupByCols.length > 0) continue;
      if (havingClause && !evaluateConditionWithAgg(bucket, havingClause)) {
        continue;
      }
      const outRow: Row = {};
      for (const item of parsedItems) {
        outRow[item.alias] = resolveExpr(rep ?? {}, item.expr, bucket);
      }
      projectedRows.push(outRow);
    }
  } else {
    // Handle Window Functions if any (ROW_NUMBER / RANK / DENSE_RANK)
    const windowItems = parsedItems.filter((it) =>
      /^(ROW_NUMBER|RANK|DENSE_RANK)\s*\(\s*\)\s*OVER\s*\(/i.test(it.expr)
    );

    let enriched = workingRows.map((r) => ({ ...r }));
    for (const win of windowItems) {
      const m = win.expr.match(
        /^(ROW_NUMBER|RANK|DENSE_RANK)\s*\(\s*\)\s*OVER\s*\(\s*(?:PARTITION\s+BY\s+(.+?)\s+)?ORDER\s+BY\s+(.+?)\s*\)$/i
      );
      if (!m) continue;
      const fn = m[1]!.toUpperCase();
      const partCols = m[2] ? splitTopLevel(m[2], ',').map((s) => s.trim()) : [];
      const winOrders = splitTopLevel(m[3]!, ',').map((part) => {
        const om = part.trim().match(/^(.+?)\s+(ASC|DESC)$/i);
        return om
          ? { expr: om[1]!.trim(), desc: om[2]!.toUpperCase() === 'DESC' }
          : { expr: part.trim(), desc: false };
      });

      const partBuckets = new Map<string, Row[]>();
      for (const r of enriched) {
        const pk = JSON.stringify(partCols.map((c) => getColumnValue(r, c)));
        const list = partBuckets.get(pk) ?? [];
        list.push(r);
        partBuckets.set(pk, list);
      }

      for (const list of partBuckets.values()) {
        list.sort((a, b) => compareRows(a, b, winOrders));
        let rankVal = 1;
        let denseVal = 1;
        for (let i = 0; i < list.length; i++) {
          const cur = list[i]!;
          if (i > 0) {
            const cmp = compareRows(list[i - 1]!, cur, winOrders);
            if (cmp !== 0) {
              rankVal = i + 1;
              denseVal += 1;
            }
          }
          cur[win.alias] = fn === 'ROW_NUMBER' ? i + 1 : fn === 'RANK' ? rankVal : denseVal;
        }
      }
      enriched = Array.from(partBuckets.values()).flat();
    }

    const windowAliases = new Set(windowItems.map((w) => w.alias));
    projectedRows = enriched.map((row) => {
      const outRow: Row = {};
      for (const item of parsedItems) {
        outRow[item.alias] = windowAliases.has(item.alias)
          ? (row[item.alias] ?? null)
          : resolveExpr(row, item.expr);
      }
      return outRow;
    });
  }

  if (distinct) {
    const seen = new Set<string>();
    projectedRows = projectedRows.filter((row) => {
      const k = JSON.stringify(row);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  if (orderSpec.length > 0) {
    projectedRows.sort((a, b) => compareRows(a, b, orderSpec));
  }

  if (limitCount !== null) {
    projectedRows = projectedRows.slice(0, Math.max(0, limitCount));
  }

  return {
    columns: parsedItems.map((i) => i.alias),
    rows: projectedRows,
    explainPlan,
    scanWarnings,
  };
}

function evaluateConditionWithAgg(groupRows: Row[], cond: string): boolean {
  const rep = groupRows[0] ?? {};
  const m = cond.match(/^((?:COUNT|SUM|AVG|MAX|MIN)\s*\([^)]+\))\s*(!=|<>|<=|>=|=|<|>)\s*(.+)$/i);
  if (!m) return evaluateCondition(rep, cond);
  const lhsVal = resolveExpr(rep, m[1]!, groupRows);
  const rhsVal = parseLiteral(m[3]!);
  if (lhsVal === null || rhsVal === null) return false;
  const op = m[2]!;
  if (op === '=') return lhsVal == rhsVal;
  if (op === '!=' || op === '<>') return lhsVal != rhsVal;
  if (op === '<') return lhsVal < rhsVal;
  if (op === '<=') return lhsVal <= rhsVal;
  if (op === '>') return lhsVal > rhsVal;
  if (op === '>=') return lhsVal >= rhsVal;
  return true;
}

function compareRows(
  a: Row,
  b: Row,
  orders: Array<{ expr: string; desc: boolean }>
): number {
  for (const ord of orders) {
    const va = getColumnValue(a, ord.expr);
    const vb = getColumnValue(b, ord.expr);
    if (va === vb) continue;
    if (va === null || va === undefined) return ord.desc ? 1 : -1;
    if (vb === null || vb === undefined) return ord.desc ? -1 : 1;
    const cmp = va < vb ? -1 : 1;
    return ord.desc ? -cmp : cmp;
  }
  return 0;
}

function stripSqlComments(rawSql: string): string {
  let out = '';
  let quote: "'" | '"' | null = null;
  for (let i = 0; i < rawSql.length; i++) {
    const ch = rawSql[i]!;
    const next = rawSql[i + 1] ?? '';

    if (quote) {
      out += ch;
      if (ch === quote) {
        if (next === quote) {
          out += next;
          i++;
        } else {
          quote = null;
        }
      }
      continue;
    }

    if (ch === "'" || ch === '"') {
      quote = ch;
      out += ch;
      continue;
    }

    // -- line comment
    if (ch === '-' && next === '-') {
      i += 2;
      while (i < rawSql.length && rawSql[i] !== '\n') i++;
      out += '\n';
      continue;
    }

    // /* block comment */
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < rawSql.length && !(rawSql[i] === '*' && rawSql[i + 1] === '/')) {
        i++;
      }
      i++;
      out += ' ';
      continue;
    }

    out += ch;
  }
  return out;
}

/**
 * Executes a SQL query (including WITH CTEs) against an isolated in-memory dataset.
 */
export function executeSqlAgainstDataset(
  rawSql: string,
  dataset: SqlDataset,
  dialect: SqlDialect = 'postgresql'
): SqlExecutionOutput {
  const dialectNotes: string[] = [];
  const cleanedRaw = stripSqlComments(rawSql);
  if (/\bTOP\s+\d+/i.test(cleanedRaw) && dialect !== 'mysql') {
    dialectNotes.push('Use standard LIMIT N instead of T-SQL TOP N for SQLite/PostgreSQL portability.');
  }
  if (/\bNVL\s*\(/i.test(cleanedRaw)) {
    dialectNotes.push('Prefer ANSI COALESCE(a, b) instead of Oracle NVL().');
  }

  let sql = cleanedRaw.trim();
  if (!sql) {
    return {
      columns: [],
      rows: [],
      explainPlan: [],
      scanWarnings: [],
      dialectNotes,
      error: 'Write a SQL SELECT query before running.',
    };
  }

  const workingTables: Record<string, Row[]> = { ...dataset.tables };

  try {
    // Handle optional WITH cte1 AS (...), cte2 AS (...)
    if (/^WITH\s+/i.test(sql)) {
      const cteBody = sql.replace(/^WITH\s+/i, '');
      const cteRegex = /^([A-Za-z_][A-Za-z0-9_]*)\s+AS\s*\(/i;
      let rest = cteBody.trim();
      while (cteRegex.test(rest)) {
        const header = rest.match(cteRegex)!;
        const cteName = header[1]!;
        let idx = header[0].length;
        let depth = 1;
        while (idx < rest.length && depth > 0) {
          if (rest[idx] === '(') depth++;
          else if (rest[idx] === ')') depth--;
          idx++;
        }
        const innerSql = rest.slice(header[0].length, idx - 1);
        const cteRes = executeSingleSelect(innerSql, workingTables);
        workingTables[cteName] = cteRes.rows;
        rest = rest.slice(idx).trim();
        if (rest.startsWith(',')) rest = rest.slice(1).trim();
        else break;
      }
      sql = rest;
    }

    const result = executeSingleSelect(sql, workingTables);
    return {
      columns: result.columns,
      rows: result.rows,
      explainPlan: result.explainPlan,
      scanWarnings: result.scanWarnings,
      dialectNotes,
    };
  } catch (err) {
    return {
      columns: [],
      rows: [],
      explainPlan: [],
      scanWarnings: [],
      dialectNotes,
      error: err instanceof Error ? err.message : 'SQL execution failed.',
    };
  }
}

export function normalizeTableRows(output: SqlExecutionOutput): string {
  const canonicalRows = output.rows.map((r) =>
    output.columns.map((c) => r[c] ?? null)
  );
  return JSON.stringify(canonicalRows);
}

export function verifySqlSubmission(params: {
  studentSql: string;
  referenceSql: string;
  sampleDataset: SqlDataset;
  edgeCaseDataset: SqlDataset;
  dialect?: SqlDialect;
}): SqlVerificationResult {
  const dialect = params.dialect ?? 'postgresql';
  const studentSample = executeSqlAgainstDataset(params.studentSql, params.sampleDataset, dialect);
  const expectedSample = executeSqlAgainstDataset(
    params.referenceSql,
    params.sampleDataset,
    dialect
  );

  const passedSample =
    !studentSample.error &&
    studentSample.columns.length === expectedSample.columns.length &&
    normalizeTableRows(studentSample) === normalizeTableRows(expectedSample);

  const studentEdge = executeSqlAgainstDataset(
    params.studentSql,
    params.edgeCaseDataset,
    dialect
  );
  const expectedEdge = executeSqlAgainstDataset(
    params.referenceSql,
    params.edgeCaseDataset,
    dialect
  );

  const passedEdgeCases =
    !studentEdge.error &&
    studentEdge.columns.length === expectedEdge.columns.length &&
    normalizeTableRows(studentEdge) === normalizeTableRows(expectedEdge);

  const edgeCaseDiffSummary = !passedSample
    ? 'Sample dataset output does not match expected rows/columns.'
    : passedEdgeCases
      ? 'Passed both standard dataset and hidden NULL/duplicate-tie edge cases.'
      : `Passed sample data, but failed hidden edge cases (expected ${expectedEdge.rows.length} rows vs got ${studentEdge.rows.length}). Check NULLs, LEFT JOINs, or ties.`;

  return {
    passedSample,
    passedEdgeCases,
    studentSample,
    expectedSample,
    edgeCaseDiffSummary,
  };
}
