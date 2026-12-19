import type { VisualizerType } from '../../shared/types';

export type PointerColor = 'blue' | 'emerald' | 'amber' | 'rose';

export interface ArrayCell {
  value: string | number;
  highlight?: 'active' | 'match' | 'muted' | 'window' | 'sorted_prefix' | 'pivot';
}

export interface AuxEntry {
  key: string;
  val: string;
  highlight?: boolean;
}

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  state: 'unvisited' | 'visiting' | 'visited';
}

export interface GraphEdge {
  from: string;
  to: string;
  active?: boolean;
}

export interface DryRunFrame {
  step: number;
  description: string;
  actionLabel?: string;
  algoStepIndex?: number;
  comparisonArc?: {
    fromIndex: number;
    toIndex: number;
    kind: 'swap' | 'compare';
    label?: string;
  };
  variables: Record<string, string | number>;
  cells?: ArrayCell[];
  pointers?: Array<{ index: number; label: string; color: PointerColor }>;
  stackItems?: string[];
  auxTitle?: string;
  auxEntries?: AuxEntry[];
  dpGrid?: Array<Array<{ value: string | number; active?: boolean }>>;
  gridCells?: Array<Array<{ value: string | number; state: 'empty' | 'land' | 'visiting' | 'visited' }>>;
  nodes?: GraphNode[];
  edges?: GraphEdge[];
  intervals?: Array<{ start: number; end: number; state: 'pending' | 'active' | 'merged' }>;
}

export interface DryRunExampleInput {
  input: string;
  output: string;
  explanation?: string;
}

export interface VisualizerBuildResult {
  sourceMode: 'example' | 'pattern_model';
  inputSummary: string;
  frames: DryRunFrame[];
}

export function parseExampleIntArray(input?: string): number[] | null {
  if (!input) return null;
  // Avoid matching nested 2D arrays here
  if (input.includes('[[')) return null;
  const match = input.match(/\[\s*(-?\d+(?:\s*,\s*-?\d+)*)\s*\]/);
  if (!match) return null;
  const nums = match[1]
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  return nums.length >= 2 && nums.length <= 10 ? nums : null;
}

export function parseExampleIntervals(input?: string): Array<[number, number]> | null {
  if (!input) return null;
  const outer = input.match(/\[\s*(\[.*?\])\s*\]/);
  if (!outer) return null;
  const pairs = Array.from(outer[1].matchAll(/\[\s*(-?\d+)\s*,\s*(-?\d+)\s*\]/g)).map(
    (m): [number, number] => [Number(m[1]), Number(m[2])]
  );
  return pairs.length >= 2 && pairs.length <= 6 ? pairs : null;
}

export function parseExampleString(input?: string): string | null {
  if (!input) return null;
  const match = input.match(/["']([A-Za-z0-9_]{3,12})["']/);
  return match ? match[1] : null;
}

export function parseExampleNamedInt(input?: string, names: string[] = ['target', 'k', 'amount']): number | null {
  if (!input) return null;
  for (const name of names) {
    const match = input.match(new RegExp(`\\b${name}\\s*=\\s*(-?\\d+)`, 'i'));
    if (match) {
      const val = Number(match[1]);
      if (Number.isFinite(val)) return val;
    }
  }
  return null;
}

function buildHashingMapFrames(
  problemTitle: string,
  examples?: DryRunExampleInput[]
): VisualizerBuildResult {
  const rawInput = examples?.[0]?.input;
  const parsedArr = parseExampleIntArray(rawInput);
  const parsedTarget = parseExampleNamedInt(rawInput, ['target', 'k']);
  const arr = parsedArr ?? [2, 7, 11, 15];
  const isPairSum = parsedTarget !== null && /two sum|pair|sum/i.test(problemTitle);
  const target = parsedTarget ?? 9;
  const sourceMode: 'example' | 'pattern_model' = parsedArr ? 'example' : 'pattern_model';
  const inputSummary = parsedArr
    ? `nums = [${arr.join(', ')}]${parsedTarget !== null ? `, target = ${target}` : ''}`
    : `nums = [${arr.join(', ')}], target = ${target}`;

  if (isPairSum || !parsedArr) {
    const seen = new Map<number, number>();
    const frames: DryRunFrame[] = [];

    for (let i = 0; i < arr.length; i++) {
      const x = arr[i];
      const need = target - x;
      const hitIdx = seen.get(need);

      if (hitIdx !== undefined) {
        frames.push({
          step: frames.length + 1,
          description: `At i=${i} (x=${x}): complement need=${need} FOUND in HashMap at index ${hitIdx}! Return [${hitIdx}, ${i}].`,
          variables: { i, x, need, match: `[${hitIdx}, ${i}]` },
          cells: arr.map((v, idx) => ({
            value: v,
            highlight: idx === i || idx === hitIdx ? 'match' : 'muted',
          })),
          pointers: [
            { index: hitIdx, label: 'seen', color: 'emerald' },
            { index: i, label: 'i', color: 'blue' },
          ],
          auxTitle: 'HashMap { value -> index }',
          auxEntries: Array.from(seen.entries()).map(([k, v]) => ({
            key: String(k),
            val: String(v),
            highlight: k === need,
          })),
        });
        break;
      }

      seen.set(x, i);
      frames.push({
        step: frames.length + 1,
        description: `At i=${i} (x=${x}): need=${need} not in map. Insert seen[${x}] = ${i} for O(1) future lookup.`,
        variables: { i, x, need, mapSize: seen.size },
        cells: arr.map((v, idx) => ({
          value: v,
          highlight: idx === i ? 'active' : idx < i ? 'window' : undefined,
        })),
        pointers: [{ index: i, label: 'i', color: 'blue' }],
        auxTitle: 'HashMap { value -> index }',
        auxEntries: Array.from(seen.entries()).map(([k, v]) => ({
          key: String(k),
          val: String(v),
          highlight: k === x,
        })),
      });
    }

    return { sourceMode, inputSummary, frames };
  }

  // Frequency / membership HashMap trace for non-target array problems
  const freq = new Map<number, number>();
  const frames: DryRunFrame[] = arr.slice(0, 6).map((x, i) => {
    const nextCount = (freq.get(x) ?? 0) + 1;
    freq.set(x, nextCount);
    const isDup = nextCount > 1;
    return {
      step: i + 1,
      description: isDup
        ? `At i=${i} (x=${x}): key already in HashMap -> count becomes ${nextCount} (collision/duplicate detected).`
        : `At i=${i} (x=${x}): first occurrence -> record map[${x}] = 1 in O(1).`,
      variables: { i, x, count: nextCount, uniqueKeys: freq.size },
      cells: arr.map((v, idx) => ({
        value: v,
        highlight: idx === i ? (isDup ? 'match' : 'active') : idx < i ? 'window' : undefined,
      })),
      pointers: [{ index: i, label: 'i', color: isDup ? 'emerald' : 'blue' }],
      auxTitle: 'Frequency Map { value -> count }',
      auxEntries: Array.from(freq.entries()).map(([k, v]) => ({
        key: String(k),
        val: String(v),
        highlight: k === x,
      })),
    };
  });

  return { sourceMode, inputSummary, frames };
}

function toBin(n: number): string {
  const abs = Math.abs(n);
  return (n < 0 ? '-' : '') + abs.toString(2).padStart(4, '0');
}

function buildBitXorFrames(examples?: DryRunExampleInput[]): VisualizerBuildResult {
  const parsedArr = parseExampleIntArray(examples?.[0]?.input);
  const arr = parsedArr ?? [4, 1, 2, 1, 2];
  const sourceMode: 'example' | 'pattern_model' = parsedArr ? 'example' : 'pattern_model';
  const inputSummary = `nums = [${arr.join(', ')}], acc = 0`;

  let acc = 0;
  const frames: DryRunFrame[] = [
    {
      step: 1,
      description: 'Initialize xorAcc = 0 (identity: x ^ 0 = x). Identical pairs will cancel via x ^ x = 0.',
      variables: { i: '-', xorAcc: 0, binary: toBin(0) },
      cells: arr.map((v) => ({ value: v })),
      auxTitle: 'Bit Register Trace',
      auxEntries: [{ key: 'acc', val: `0 (${toBin(0)})`, highlight: true }],
    },
  ];

  for (let i = 0; i < Math.min(arr.length, 6); i++) {
    const prev = acc;
    const val = arr[i];
    acc = prev ^ val;
    frames.push({
      step: frames.length + 1,
      description: `xorAcc = ${prev} (${toBin(prev)}) ^ ${val} (${toBin(val)}) -> ${acc} (${toBin(acc)}).`,
      variables: { i, val, prevAcc: prev, xorAcc: acc },
      cells: arr.map((v, idx) => ({
        value: v,
        highlight: idx === i ? 'active' : idx < i ? 'muted' : undefined,
      })),
      pointers: [{ index: i, label: 'i', color: 'blue' }],
      auxTitle: 'Bit Register Trace',
      auxEntries: [
        { key: 'prev', val: `${prev} (${toBin(prev)})` },
        { key: 'nums[i]', val: `${val} (${toBin(val)})` },
        { key: 'next acc', val: `${acc} (${toBin(acc)})`, highlight: i === arr.length - 1 },
      ],
    });
  }

  return { sourceMode, inputSummary, frames };
}

function buildIntervalsFrames(examples?: DryRunExampleInput[]): VisualizerBuildResult {
  const parsed = parseExampleIntervals(examples?.[0]?.input);
  const raw = parsed ?? [
    [1, 3],
    [2, 6],
    [8, 10],
    [15, 18],
  ];
  const sorted = [...raw].sort((a, b) => a[0] - b[0]);
  const sourceMode: 'example' | 'pattern_model' = parsed ? 'example' : 'pattern_model';
  const inputSummary = `intervals = [${sorted.map(([s, e]) => `[${s},${e}]`).join(', ')}]`;

  const merged: Array<[number, number]> = [sorted[0]];
  const frames: DryRunFrame[] = [
    {
      step: 1,
      description: `Sort intervals by start time and seed active range [${sorted[0][0]}, ${sorted[0][1]}].`,
      variables: { cur: `[${sorted[0][0]},${sorted[0][1]}]`, mergedCount: 1 },
      intervals: sorted.map(([start, end], idx) => ({
        start,
        end,
        state: idx === 0 ? 'merged' : 'pending',
      })),
    },
  ];

  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    const top = merged[merged.length - 1];
    const overlaps = s <= top[1];
    if (overlaps) {
      top[1] = Math.max(top[1], e);
    } else {
      merged.push([s, e]);
    }
    frames.push({
      step: frames.length + 1,
      description: overlaps
        ? `[${s},${e}] overlaps last [${top[0]},${top[1]}] (${s} <= prevEnd) -> extend end to ${top[1]}.`
        : `[${s},${e}] is disjoint (${s} > ${top[1]}) -> start a new merged interval.`,
      variables: { i, checking: `[${s},${e}]`, mergedCount: merged.length },
      intervals: merged.map(([start, end], idx) => ({
        start,
        end,
        state: idx === merged.length - 1 ? 'active' : 'merged',
      })),
    });
  }

  return { sourceMode, inputSummary, frames };
}

function buildTwoPointersFrames(
  problemTitle: string,
  examples?: DryRunExampleInput[]
): VisualizerBuildResult {
  const rawInput = examples?.[0]?.input;
  const parsedArr = parseExampleIntArray(rawInput);

  // Selection Sort boundary -> minIndex -> swap trace
  if (/Selection Sort/i.test(problemTitle)) {
    const a = [...(parsedArr ?? [29, 10, 14, 37, 13])].slice(0, 7);
    const frames: DryRunFrame[] = [];
    for (let boundary = 0; boundary < a.length - 1 && frames.length < 7; boundary++) {
      let minIdx = boundary;
      for (let cur = boundary + 1; cur < a.length; cur++) {
        if (a[cur] < a[minIdx]) minIdx = cur;
      }
      const didSwap = minIdx !== boundary;
      const beforeVal = a[boundary];
      const minVal = a[minIdx];
      if (didSwap) [a[boundary], a[minIdx]] = [a[minIdx], a[boundary]];
      frames.push({
        step: frames.length + 1,
        algoStepIndex: didSwap ? 3 : 2,
        actionLabel: didSwap
          ? `Pass ${boundary + 1}: swap arr[${boundary}]=${beforeVal} with min arr[${minIdx}]=${minVal}`
          : `Pass ${boundary + 1}: arr[${boundary}]=${beforeVal} already smallest`,
        comparisonArc: {
          fromIndex: boundary,
          toIndex: minIdx,
          kind: didSwap ? 'swap' : 'compare',
          label: didSwap ? `swap(${boundary}, ${minIdx})` : `min(${boundary})`,
        },
        description: `Sorted prefix expands to [0..${boundary}]. Unsorted suffix [${boundary + 1}..${a.length - 1}] remains.`,
        variables: { boundary, minIdx, placed: a[boundary] },
        cells: a.map((v, idx) => ({
          value: v,
          highlight: idx <= boundary ? 'sorted_prefix' : idx === minIdx ? 'pivot' : undefined,
        })),
        pointers: [
          { index: boundary, label: 'bound', color: 'emerald' },
          ...(didSwap ? [{ index: minIdx, label: 'swapped', color: 'amber' as const }] : []),
        ],
      });
    }
    return {
      sourceMode: parsedArr ? 'example' : 'pattern_model',
      inputSummary: `arr = [${(parsedArr ?? [29, 10, 14, 37, 13]).join(', ')}]`,
      frames,
    };
  }

  // Bubble / Insertion Sort pass trace
  if (/Bubble Sort|Insertion Sort/i.test(problemTitle)) {
    const isInsertion = /Insertion Sort/i.test(problemTitle);
    const a = [...(parsedArr ?? [12, 11, 13, 5, 6])].slice(0, 7);
    const frames: DryRunFrame[] = [];
    if (isInsertion) {
      for (let i = 1; i < a.length && frames.length < 7; i++) {
        const key = a[i];
        let j = i - 1;
        while (j >= 0 && a[j] > key) {
          a[j + 1] = a[j];
          j--;
        }
        a[j + 1] = key;
        frames.push({
          step: frames.length + 1,
          algoStepIndex: 2,
          actionLabel: `Insert key=${key} at index ${j + 1}`,
          comparisonArc: {
            fromIndex: j + 1,
            toIndex: i,
            kind: j + 1 !== i ? 'swap' : 'compare',
            label: `shift -> idx ${j + 1}`,
          },
          description: `Shifted elements > ${key} right; sorted prefix is now [0..${i}].`,
          variables: { i, key, insertedAt: j + 1 },
          cells: a.map((v, idx) => ({
            value: v,
            highlight: idx === j + 1 ? 'match' : idx <= i ? 'sorted_prefix' : undefined,
          })),
          pointers: [{ index: j + 1, label: 'key', color: 'blue' }],
        });
      }
    } else {
      for (let pass = 0; pass < a.length - 1 && frames.length < 7; pass++) {
        let swaps = 0;
        let lastSwapIdx = 0;
        for (let j = 0; j < a.length - 1 - pass; j++) {
          if (a[j] > a[j + 1]) {
            [a[j], a[j + 1]] = [a[j + 1], a[j]];
            swaps++;
            lastSwapIdx = j;
          }
        }
        frames.push({
          step: frames.length + 1,
          algoStepIndex: swaps === 0 ? 3 : 2,
          actionLabel:
            swaps === 0
              ? `Pass ${pass + 1}: 0 swaps -> early exit`
              : `Pass ${pass + 1}: ${swaps} swaps -> locked max ${a[a.length - 1 - pass]}`,
          comparisonArc: {
            fromIndex: lastSwapIdx,
            toIndex: Math.min(a.length - 1, lastSwapIdx + 1),
            kind: swaps > 0 ? 'swap' : 'compare',
            label: swaps > 0 ? `${swaps} swaps` : 'sorted',
          },
          description: `Largest remaining value bubbled to index ${a.length - 1 - pass}.`,
          variables: { pass: pass + 1, swaps, fixedEnd: a.length - 1 - pass },
          cells: a.map((v, idx) => ({
            value: v,
            highlight: idx >= a.length - 1 - pass ? 'sorted_prefix' : undefined,
          })),
          pointers: [{ index: a.length - 1 - pass, label: 'fixed', color: 'emerald' }],
        });
        if (swaps === 0) break;
      }
    }
    return {
      sourceMode: parsedArr ? 'example' : 'pattern_model',
      inputSummary: `arr = [${(parsedArr ?? [12, 11, 13, 5, 6]).join(', ')}]`,
      frames,
    };
  }

  // Merge Sort divide & merge pass trace
  if (/Merge Sort/i.test(problemTitle)) {
    const a = [...(parsedArr ?? [38, 27, 43, 3, 9, 82, 10])].slice(0, 7);
    const frames: DryRunFrame[] = [];
    const mergeSub = (l: number, m: number, r: number) => {
      const left = a.slice(l, m + 1);
      const right = a.slice(m + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) a[k++] = left[i++];
        else a[k++] = right[j++];
      }
      while (i < left.length) a[k++] = left[i++];
      while (j < right.length) a[k++] = right[j++];
      if (frames.length < 7) {
        frames.push({
          step: frames.length + 1,
          algoStepIndex: 2,
          actionLabel: `Merge [${l}..${m}] + [${m + 1}..${r}] -> [${a.slice(l, r + 1).join(', ')}]`,
          comparisonArc: {
            fromIndex: l,
            toIndex: r,
            kind: 'compare',
            label: `merge(${l}..${r})`,
          },
          description: `Merged sorted halves into contiguous segment [${l}..${r}] preserving stability (left <= right).`,
          variables: { lo: l, mid: m, hi: r },
          cells: a.map((v, idx) => ({
            value: v,
            highlight: idx >= l && idx <= r ? 'sorted_prefix' : undefined,
          })),
          pointers: [
            { index: l, label: 'lo', color: 'blue' },
            { index: r, label: 'hi', color: 'emerald' },
          ],
        });
      }
    };
    const sortRange = (l: number, r: number) => {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      sortRange(l, m);
      sortRange(m + 1, r);
      mergeSub(l, m, r);
    };
    sortRange(0, a.length - 1);
    return {
      sourceMode: parsedArr ? 'example' : 'pattern_model',
      inputSummary: `arr = [${(parsedArr ?? [38, 27, 43, 3, 9, 82, 10]).join(', ')}]`,
      frames,
    };
  }

  // Quick Sort Lomuto partition trace
  if (/Quick Sort/i.test(problemTitle)) {
    const a = [...(parsedArr ?? [10, 7, 8, 9, 1, 5])].slice(0, 7);
    const frames: DryRunFrame[] = [];
    const fixed = new Set<number>();
    const partition = (lo: number, hi: number): number => {
      const pivotVal = a[hi];
      let store = lo;
      for (let j = lo; j < hi; j++) {
        if (a[j] <= pivotVal) {
          if (store !== j) [a[store], a[j]] = [a[j], a[store]];
          store++;
        }
      }
      if (store !== hi) [a[store], a[hi]] = [a[hi], a[store]];
      fixed.add(store);
      if (frames.length < 7) {
        frames.push({
          step: frames.length + 1,
          algoStepIndex: 2,
          actionLabel: `Pivot ${pivotVal} settles at final index ${store}`,
          comparisonArc: {
            fromIndex: store,
            toIndex: hi,
            kind: store !== hi ? 'swap' : 'compare',
            label: `pivot -> ${store}`,
          },
          description: `Elements <= ${pivotVal} sit in [${lo}..${Math.max(lo, store - 1)}]; elements > ${pivotVal} sit in [${Math.min(hi, store + 1)}..${hi}].`,
          variables: { lo, hi, pivot: pivotVal, pivotIdx: store },
          cells: a.map((v, idx) => ({
            value: v,
            highlight: idx === store ? 'match' : fixed.has(idx) ? 'sorted_prefix' : idx >= lo && idx <= hi ? 'window' : undefined,
          })),
          pointers: [{ index: store, label: 'pivot', color: 'amber' }],
        });
      }
      return store;
    };
    const qs = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) {
        fixed.add(lo);
        return;
      }
      const p = partition(lo, hi);
      qs(lo, p - 1);
      qs(p + 1, hi);
    };
    qs(0, a.length - 1);
    return {
      sourceMode: parsedArr ? 'example' : 'pattern_model',
      inputSummary: `arr = [${(parsedArr ?? [10, 7, 8, 9, 1, 5]).join(', ')}]`,
      frames,
    };
  }

  // Dutch National Flag / Sort Colors 3-way partition trace
  if (/Sort Colors|Dutch National Flag/i.test(problemTitle)) {
    const a = [...(parsedArr ?? [2, 0, 2, 1, 1, 0])].slice(0, 7);
    let low = 0;
    let mid = 0;
    let high = a.length - 1;
    const frames: DryRunFrame[] = [];

    while (mid <= high && frames.length < 7) {
      const val = a[mid];
      if (val === 0) {
        [a[low], a[mid]] = [a[mid], a[low]];
        frames.push({
          step: frames.length + 1,
          algoStepIndex: 1,
          actionLabel: `nums[mid]=0 -> swap(low=${low}, mid=${mid}), low++, mid++`,
          comparisonArc: {
            fromIndex: low,
            toIndex: mid,
            kind: 'swap',
            label: low === mid ? `keep(${low})` : `swap(${low}, ${mid})`,
          },
          description: `Placed 0 into sorted prefix [0..${low}]. Advance low=${low + 1}, mid=${mid + 1}.`,
          variables: { low: low + 1, mid: mid + 1, high },
          cells: a.map((v, idx) => ({
            value: v,
            highlight: idx <= low ? 'sorted_prefix' : idx > high ? 'pivot' : idx === mid ? 'active' : undefined,
          })),
          pointers: [
            { index: Math.min(low + 1, a.length - 1), label: 'low', color: 'emerald' },
            { index: Math.min(mid + 1, a.length - 1), label: 'mid', color: 'blue' },
            { index: Math.max(0, high), label: 'high', color: 'amber' },
          ],
        });
        low++;
        mid++;
      } else if (val === 1) {
        frames.push({
          step: frames.length + 1,
          algoStepIndex: 2,
          actionLabel: `nums[mid]=1 -> sits cleanly in middle zone, mid++`,
          description: `Value 1 at index ${mid} already belongs in [low..mid]; advance mid=${mid + 1}.`,
          variables: { low, mid: mid + 1, high },
          cells: a.map((v, idx) => ({
            value: v,
            highlight: idx < low ? 'sorted_prefix' : idx === mid ? 'active' : idx > high ? 'pivot' : undefined,
          })),
          pointers: [
            { index: low, label: 'low', color: 'emerald' },
            { index: Math.min(mid + 1, a.length - 1), label: 'mid', color: 'blue' },
            { index: Math.max(0, high), label: 'high', color: 'amber' },
          ],
        });
        mid++;
      } else {
        [a[mid], a[high]] = [a[high], a[mid]];
        frames.push({
          step: frames.length + 1,
          algoStepIndex: 3,
          actionLabel: `nums[mid]=2 -> swap(mid=${mid}, high=${high}), high-- (keep mid!)`,
          comparisonArc: {
            fromIndex: mid,
            toIndex: high,
            kind: 'swap',
            label: mid === high ? `fix(${mid})` : `swap(${mid}, ${high})`,
          },
          description: `Moved 2 to suffix [high..n-1]. Keep mid=${mid} to inspect swapped element.`,
          variables: { low, mid, high: high - 1 },
          cells: a.map((v, idx) => ({
            value: v,
            highlight: idx < low ? 'sorted_prefix' : idx >= high ? 'pivot' : idx === mid ? 'active' : undefined,
          })),
          pointers: [
            { index: low, label: 'low', color: 'emerald' },
            { index: mid, label: 'mid', color: 'blue' },
            { index: Math.max(0, high - 1), label: 'high', color: 'amber' },
          ],
        });
        high--;
      }
    }
    return {
      sourceMode: parsedArr ? 'example' : 'pattern_model',
      inputSummary: `nums = [${(parsedArr ?? [2, 0, 2, 1, 1, 0]).join(', ')}]`,
      frames,
    };
  }

  // Stock Buy/Sell single-pass minBuy -> maxProfit trace
  if (/Buy and Sell Stock|Stock/i.test(problemTitle)) {
    const prices = (parsedArr ?? [7, 1, 5, 3, 6, 4]).slice(0, 7);
    let minIdx = 0;
    let best = 0;
    const frames: DryRunFrame[] = [];

    for (let i = 1; i < prices.length; i++) {
      const prevMin = minIdx;
      const profit = prices[i] - prices[minIdx];
      if (profit > best) best = profit;
      if (prices[i] < prices[minIdx]) minIdx = i;
      frames.push({
        step: i,
        algoStepIndex: Math.min(i - 1, 2),
        actionLabel:
          prices[i] < prices[prevMin]
            ? `New lowest buy price ${prices[i]} at day ${i}`
            : `Profit if sold at day ${i}: ${prices[i]} - ${prices[prevMin]} = ${profit} (best=${best})`,
        description: `Day ${i} (price=${prices[i]}): minBuy=${prices[minIdx]} (day ${minIdx}), bestProfit=${best}.`,
        variables: { day: i, price: prices[i], minBuy: prices[minIdx], bestProfit: best },
        cells: prices.map((v, idx) => ({
          value: v,
          highlight: idx === minIdx ? 'pivot' : idx === i ? (profit >= best && profit > 0 ? 'match' : 'active') : undefined,
        })),
        pointers: [
          { index: minIdx, label: 'minBuy', color: 'amber' },
          { index: i, label: 'day', color: 'blue' },
        ],
      });
    }
    return {
      sourceMode: parsedArr ? 'example' : 'pattern_model',
      inputSummary: `prices = [${prices.join(', ')}]`,
      frames,
    };
  }

  // Kadane Maximum Subarray trace
  if (/Maximum Subarray|Kadane/i.test(problemTitle)) {
    const nums = (parsedArr ?? [-2, 1, -3, 4, -1, 2, 1]).slice(0, 7);
    let cur = nums[0];
    let best = nums[0];
    const frames: DryRunFrame[] = [
      {
        step: 1,
        algoStepIndex: 0,
        actionLabel: `Seed cur = best = ${nums[0]}`,
        description: `Initialize cur=${cur} and best=${best} at index 0.`,
        variables: { i: 0, cur, best },
        cells: nums.map((v, idx) => ({ value: v, highlight: idx === 0 ? 'active' : undefined })),
        pointers: [{ index: 0, label: 'i', color: 'blue' }],
      },
    ];
    for (let i = 1; i < nums.length; i++) {
      const restarted = nums[i] > cur + nums[i];
      cur = Math.max(nums[i], cur + nums[i]);
      if (cur > best) best = cur;
      frames.push({
        step: i + 1,
        algoStepIndex: restarted ? 2 : 3,
        actionLabel: restarted
          ? `Restart fresh subarray at ${nums[i]} (beats negative prefix)`
          : `Extend subarray: cur = ${cur}, best = ${best}`,
        description: `At i=${i} (${nums[i]}): cur = max(${nums[i]}, prev+${nums[i]}) = ${cur}; best = ${best}.`,
        variables: { i, cur, best },
        cells: nums.map((v, idx) => ({
          value: v,
          highlight: idx === i ? (cur === best ? 'match' : 'active') : idx < i ? 'window' : undefined,
        })),
        pointers: [{ index: i, label: 'i', color: 'blue' }],
      });
    }
    return {
      sourceMode: parsedArr ? 'example' : 'pattern_model',
      inputSummary: `nums = [${nums.join(', ')}]`,
      frames,
    };
  }

  const parsedTarget = parseExampleNamedInt(rawInput, ['target']);
  const arr = parsedArr ? [...parsedArr].sort((a, b) => a - b) : [2, 4, 7, 11, 15, 19];
  const target = parsedTarget ?? arr[0] + arr[arr.length - 1];
  const sourceMode: 'example' | 'pattern_model' = parsedArr ? 'example' : 'pattern_model';
  const inputSummary = `sorted = [${arr.join(', ')}], target = ${target}`;

  let l = 0;
  let r = arr.length - 1;
  const frames: DryRunFrame[] = [];

  while (l < r && frames.length < 6) {
    const sum = arr[l] + arr[r];
    if (sum === target) {
      frames.push({
        step: frames.length + 1,
        algoStepIndex: 2,
        actionLabel: `Match: ${arr[l]} + ${arr[r]} == ${target}`,
        comparisonArc: {
          fromIndex: l,
          toIndex: r,
          kind: 'compare',
          label: `${arr[l]} + ${arr[r]} == ${target}`,
        },
        description: `nums[${l}] (${arr[l]}) + nums[${r}] (${arr[r]}) == ${target}. Exact target matched!`,
        variables: { L: l, R: r, sum, target },
        cells: arr.map((v, idx) => ({
          value: v,
          highlight: idx === l || idx === r ? 'match' : 'muted',
        })),
        pointers: [
          { index: l, label: 'L', color: 'emerald' },
          { index: r, label: 'R', color: 'emerald' },
        ],
      });
      break;
    }

    frames.push({
      step: frames.length + 1,
      algoStepIndex: 3,
      actionLabel: sum < target ? `${sum} < ${target} -> advance L` : `${sum} > ${target} -> retreat R`,
      comparisonArc: {
        fromIndex: l,
        toIndex: r,
        kind: 'compare',
        label: `compare(${l}, ${r})`,
      },
      description:
        sum < target
          ? `nums[${l}] (${arr[l]}) + nums[${r}] (${arr[r]}) = ${sum} < ${target}. Advance L -> ${l + 1} to increase sum.`
          : `nums[${l}] (${arr[l]}) + nums[${r}] (${arr[r]}) = ${sum} > ${target}. Retreat R -> ${r - 1} to decrease sum.`,
      variables: { L: l, R: r, sum, target },
      cells: arr.map((v, idx) => ({
        value: v,
        highlight: idx === l || idx === r ? 'active' : idx < l || idx > r ? 'muted' : undefined,
      })),
      pointers: [
        { index: l, label: 'L', color: 'blue' },
        { index: r, label: 'R', color: 'amber' },
      ],
    });
    if (sum < target) l++;
    else r--;
  }

  return { sourceMode, inputSummary, frames };
}

function buildSlidingWindowFrames(examples?: DryRunExampleInput[]): VisualizerBuildResult {
  const parsedStr = parseExampleString(examples?.[0]?.input);
  const chars = (parsedStr ?? 'abcabcbb').slice(0, 8).split('');
  const sourceMode: 'example' | 'pattern_model' = parsedStr ? 'example' : 'pattern_model';
  const inputSummary = `s = "${chars.join('')}"`;

  const lastSeen = new Map<string, number>();
  let left = 0;
  let best = 0;
  const frames: DryRunFrame[] = [];

  for (let right = 0; right < Math.min(chars.length, 6); right++) {
    const ch = chars[right];
    const prevIdx = lastSeen.get(ch);
    if (prevIdx !== undefined && prevIdx >= left) {
      left = prevIdx + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);

    frames.push({
      step: frames.length + 1,
      description:
        prevIdx !== undefined && prevIdx >= 0
          ? `Process '${ch}' at R=${right}: adjust L=${left} so window [${left}..${right}] holds no duplicates. best=${best}.`
          : `Expand R=${right} ('${ch}'): window [${left}..${right}] invariant holds. best=${best}.`,
      variables: { L: left, R: right, windowLen: right - left + 1, best },
      cells: chars.map((c, idx) => ({
        value: c,
        highlight:
          idx >= left && idx <= right ? (idx === right ? 'active' : 'window') : 'muted',
      })),
      pointers: [
        { index: left, label: 'L', color: 'amber' },
        { index: right, label: 'R', color: 'blue' },
      ],
    });
  }

  return { sourceMode, inputSummary, frames };
}

function buildBinarySearchFrames(examples?: DryRunExampleInput[]): VisualizerBuildResult {
  const rawInput = examples?.[0]?.input;
  const parsedArr = parseExampleIntArray(rawInput);
  const parsedTarget = parseExampleNamedInt(rawInput, ['target']);
  const arr = parsedArr ? [...parsedArr].sort((a, b) => a - b) : [1, 3, 5, 7, 9, 11, 13, 15];
  const target = parsedTarget ?? arr[Math.floor(arr.length * 0.6)] ?? 9;
  const sourceMode: 'example' | 'pattern_model' = parsedArr ? 'example' : 'pattern_model';
  const inputSummary = `nums = [${arr.join(', ')}], target = ${target}`;

  let lo = 0;
  let hi = arr.length - 1;
  const frames: DryRunFrame[] = [];

  while (lo <= hi && frames.length < 5) {
    const mid = Math.floor((lo + hi) / 2);
    const val = arr[mid];
    if (val === target) {
      frames.push({
        step: frames.length + 1,
        description: `mid = ${mid} -> nums[${mid}] = ${val} == target (${target}). Return index ${mid}.`,
        variables: { lo, mid, hi, target },
        cells: arr.map((v, idx) => ({
          value: v,
          highlight: idx === mid ? 'match' : 'muted',
        })),
        pointers: [{ index: mid, label: 'mid', color: 'emerald' }],
      });
      break;
    }

    frames.push({
      step: frames.length + 1,
      description:
        val < target
          ? `mid=${mid} (${val}) < ${target}: discard left half -> lo = ${mid + 1}.`
          : `mid=${mid} (${val}) > ${target}: discard right half -> hi = ${mid - 1}.`,
      variables: { lo, mid, hi, target },
      cells: arr.map((v, idx) => ({
        value: v,
        highlight: idx === mid ? 'active' : idx >= lo && idx <= hi ? 'window' : 'muted',
      })),
      pointers: [
        { index: lo, label: 'lo', color: 'amber' },
        { index: mid, label: 'mid', color: 'blue' },
        { index: hi, label: 'hi', color: 'rose' },
      ],
    });
    if (val < target) lo = mid + 1;
    else hi = mid - 1;
  }

  return { sourceMode, inputSummary, frames };
}

export function parseExampleTreeArray(input?: string): Array<number | null> | null {
  if (!input || input.includes('[[')) return null;
  const match = input.match(/\[\s*((?:-?\d+|null)(?:\s*,\s*(?:-?\d+|null))*)\s*\]/i);
  if (!match) return null;
  const tokens = match[1]
    .split(',')
    .map((s) => {
      const t = s.trim().toLowerCase();
      return t === 'null' ? null : Number(t);
    });
  if (tokens.length < 2 || tokens[0] === null) return null;
  return tokens.slice(0, 15);
}

export function parseExampleCharGrid(input?: string): Array<Array<string | number>> | null {
  if (!input) return null;
  const rowsMatch = Array.from(input.matchAll(/\[\s*(["'][^[\]]*["'](?:\s*,\s*["'][^[\]]*["'])*|\d+(?:\s*,\s*\d+)*)\s*\]/g));
  if (rowsMatch.length < 2) return null;
  const grid = rowsMatch.slice(0, 5).map((m) =>
    m[1].split(',').slice(0, 6).map((cell) => {
      const clean = cell.trim().replace(/^["']|["']$/g, '');
      return /^-?\d+$/.test(clean) ? Number(clean) : clean;
    })
  );
  if (grid.length < 2 || grid[0].length < 2) return null;
  return grid;
}

function buildDynamicRecursionFrames(
  problemTitle: string,
  examples?: DryRunExampleInput[]
): VisualizerBuildResult {
  const parsedArr = parseExampleIntArray(examples?.[0]?.input);
  const parsedStr = parseExampleString(examples?.[0]?.input);
  const items = parsedArr
    ? parsedArr.slice(0, 3).map(String)
    : parsedStr
      ? parsedStr.slice(0, 3).split('')
      : ['1', '2', '3'];
  const sourceMode: 'example' | 'pattern_model' =
    parsedArr || parsedStr ? 'example' : 'pattern_model';
  const inputSummary = parsedArr
    ? `nums = [${parsedArr.join(', ')}]`
    : parsedStr
      ? `s = "${parsedStr}"`
      : `${problemTitle} — branch/prune recursion state`;

  const v0 = items[0] ?? '1';
  const v1 = items[1] ?? '2';
  const baseNodes: GraphNode[] = [
    { id: 'r', label: '[]', x: 160, y: 26, state: 'unvisited' },
    { id: 'a', label: `[${v0}]`, x: 82, y: 92, state: 'unvisited' },
    { id: 'b', label: 'skip', x: 238, y: 92, state: 'unvisited' },
    { id: 'c', label: `[${v0},${v1}]`, x: 42, y: 158, state: 'unvisited' },
    { id: 'd', label: `[${v0}]✓`, x: 122, y: 158, state: 'unvisited' },
  ];
  const baseEdges: GraphEdge[] = [
    { from: 'r', to: 'a' },
    { from: 'r', to: 'b' },
    { from: 'a', to: 'c' },
    { from: 'a', to: 'd' },
  ];

  return {
    sourceMode,
    inputSummary,
    frames: [
      {
        step: 1,
        algoStepIndex: 0,
        actionLabel: `Start at root [] and branch on '${v0}'`,
        description: `Initialize path = []; branch between taking '${v0}' or skipping it.`,
        variables: { depth: 0, choice: v0, path: '[]' },
        nodes: baseNodes.map((n) => (n.id === 'r' ? { ...n, state: 'visiting' } : n)),
        edges: baseEdges,
      },
      {
        step: 2,
        algoStepIndex: 1,
        actionLabel: `Choose '${v0}' -> '${v1}' and recurse`,
        description: `Push '${v0}' then '${v1}' onto active recursion path -> emit leaf candidate [${v0}, ${v1}].`,
        variables: { depth: 2, path: `[${v0}, ${v1}]`, action: 'explore' },
        nodes: baseNodes.map((n) => ({
          ...n,
          state: n.id === 'c' ? 'visiting' : n.id === 'r' || n.id === 'a' ? 'visited' : 'unvisited',
        })),
        edges: baseEdges.map((e) => ({
          ...e,
          active: (e.from === 'r' && e.to === 'a') || (e.from === 'a' && e.to === 'c'),
        })),
      },
      {
        step: 3,
        algoStepIndex: 2,
        actionLabel: `Pop '${v1}' & backtrack to explore '${v1}' alone`,
        description: `Pop decision after leaf returns, prune duplicates if needed, and recurse on sibling branch.`,
        variables: { depth: 1, path: `[${v1}]`, action: 'backtrack' },
        nodes: baseNodes.map((n) => ({
          ...n,
          state: n.id === 'b' ? 'visiting' : n.id === 'c' ? 'visited' : n.id === 'r' || n.id === 'a' ? 'visited' : 'unvisited',
        })),
        edges: baseEdges.map((e) => ({
          ...e,
          active: e.from === 'r' && e.to === 'b',
        })),
      },
    ],
  };
}

function buildDynamicTreeFrames(
  problemTitle: string,
  examples?: DryRunExampleInput[]
): VisualizerBuildResult {
  const arr = parseExampleTreeArray(examples?.[0]?.input);
  const tokens = arr ?? [4, 2, 7, 1, 3, 6, 9];
  const sourceMode: 'example' | 'pattern_model' = arr ? 'example' : 'pattern_model';
  const inputSummary = arr
    ? `root = [${arr.map((v) => (v === null ? 'null' : v)).join(', ')}]`
    : `${problemTitle} — binary tree traversal`;

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const maxNodes = Math.min(tokens.length, 7);

  for (let i = 0; i < maxNodes; i++) {
    const val = tokens[i];
    if (val === null) continue;
    const depth = Math.floor(Math.log2(i + 1));
    const levelStart = (1 << depth) - 1;
    const posInLevel = i - levelStart;
    const levelSlots = 1 << depth;
    const x = Math.round(((posInLevel + 0.5) / levelSlots) * 280 + 20);
    const y = depth * 64 + 26;
    nodes.push({ id: String(i), label: String(val), x, y, state: 'unvisited' });
    if (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (tokens[parent] !== null) {
        edges.push({ from: String(parent), to: String(i) });
      }
    }
  }

  const visitOrder = nodes.map((n) => n.id);
  const midIdx = Math.min(1, Math.max(0, visitOrder.length - 1));

  return {
    sourceMode,
    inputSummary,
    frames: [
      {
        step: 1,
        algoStepIndex: 0,
        actionLabel: `Inspect root node ${nodes[0]?.label ?? ''}`,
        description: `Enter root node (${nodes[0]?.label}) and dispatch recursion onto left and right children.`,
        variables: { node: nodes[0]?.label ?? 'root', depth: 0, visited: 1 },
        nodes: nodes.map((n, idx) => ({ ...n, state: idx === 0 ? 'visiting' : 'unvisited' })),
        edges,
      },
      {
        step: 2,
        algoStepIndex: 1,
        actionLabel: `Process left subtree at ${nodes[midIdx]?.label ?? ''}`,
        description: `Traverse child subtrees and pass local depth/value invariant upward.`,
        variables: {
          node: nodes[midIdx]?.label ?? '-',
          depth: 1,
          order: `[${nodes.slice(0, midIdx + 2).map((n) => n.label).join(', ')}]`,
        },
        nodes: nodes.map((n, idx) => ({
          ...n,
          state: idx === midIdx ? 'visiting' : idx < midIdx ? 'visited' : 'unvisited',
        })),
        edges: edges.map((e) => ({ ...e, active: e.from === '0' })),
      },
      {
        step: 3,
        algoStepIndex: 2,
        actionLabel: 'Combine left & right subtree results',
        description: `All ${nodes.length} nodes visited cleanly; merge subtree return values in O(N) time.`,
        variables: {
          visitedCount: nodes.length,
          order: `[${nodes.map((n) => n.label).join(', ')}]`,
        },
        nodes: nodes.map((n, idx) => ({
          ...n,
          state: idx === nodes.length - 1 ? 'visiting' : 'visited',
        })),
        edges: edges.map((e) => ({ ...e, active: true })),
      },
    ],
  };
}

function buildDynamicGraphFrames(
  problemTitle: string,
  examples?: DryRunExampleInput[]
): VisualizerBuildResult {
  const grid = parseExampleCharGrid(examples?.[0]?.input);
  if (grid) {
    const activeCoords: Array<[number, number]> = [];
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (String(grid[r][c]) !== '0') activeCoords.push([r, c]);
      }
    }
    const seed = activeCoords[0] ?? [0, 0];
    const mid = activeCoords.slice(0, Math.min(3, activeCoords.length));

    const makeGrid = (visitingSet: Set<string>, visitedSet: Set<string>) =>
      grid.map((row, r) =>
        row.map((val, c) => {
          const key = `${r},${c}`;
          const isWater = String(val) === '0';
          return {
            value: val,
            state: visitingSet.has(key)
              ? ('visiting' as const)
              : visitedSet.has(key)
                ? ('visited' as const)
                : isWater
                  ? ('empty' as const)
                  : ('land' as const),
          };
        })
      );

    return {
      sourceMode: 'example',
      inputSummary: `${grid.length}x${grid[0].length} matrix grid BFS/DFS`,
      frames: [
        {
          step: 1,
          algoStepIndex: 0,
          actionLabel: `Seed frontier at (${seed[0]}, ${seed[1]})`,
          description: `Start BFS/DFS wave at (${seed[0]}, ${seed[1]}) and mark it visited on enqueue.`,
          variables: { row: seed[0], col: seed[1], frontierSize: 1 },
          gridCells: makeGrid(new Set([`${seed[0]},${seed[1]}`]), new Set()),
        },
        {
          step: 2,
          algoStepIndex: 1,
          actionLabel: 'Expand 4-directional valid neighbors',
          description: `Visit adjacent reachable cells without revisiting out-of-bounds or '0' cells.`,
          variables: { expanded: mid.length, directions: 4 },
          gridCells: makeGrid(
            new Set(mid.slice(-1).map(([r, c]) => `${r},${c}`)),
            new Set([`${seed[0]},${seed[1]}`])
          ),
        },
        {
          step: 3,
          algoStepIndex: 2,
          actionLabel: 'Component / wave settled in O(R * C)',
          description: `All connected active cells processed; advance scan to next unvisited component.`,
          variables: { settled: activeCoords.length },
          gridCells: makeGrid(
            new Set(),
            new Set(activeCoords.map(([r, c]) => `${r},${c}`))
          ),
        },
      ],
    };
  }

  const parsedEdges = parseExampleIntervals(examples?.[0]?.input);
  if (parsedEdges) {
    const nodeIds = Array.from(new Set(parsedEdges.flatMap(([u, v]) => [u, v]))).slice(0, 6);
    const total = Math.max(2, nodeIds.length);
    const nodes: GraphNode[] = nodeIds.map((id, idx) => {
      const angle = (idx / total) * Math.PI * 2 - Math.PI / 2;
      return {
        id: String(id),
        label: String(id),
        x: Math.round(160 + 95 * Math.cos(angle)),
        y: Math.round(92 + 64 * Math.sin(angle)),
        state: 'unvisited',
      };
    });
    const edges: GraphEdge[] = parsedEdges
      .filter(([u, v]) => nodeIds.includes(u) && nodeIds.includes(v))
      .map(([u, v]) => ({ from: String(u), to: String(v) }));

    return {
      sourceMode: 'example',
      inputSummary: `nodes = [${nodeIds.join(', ')}], edges = ${edges.length}`,
      frames: [
        {
          step: 1,
          algoStepIndex: 0,
          actionLabel: `Initialize queue from node ${nodes[0]?.label}`,
          description: `Seed visited set & queue with start node ${nodes[0]?.label}.`,
          variables: { current: nodes[0]?.label ?? '0', visited: 1 },
          nodes: nodes.map((n, i) => ({ ...n, state: i === 0 ? 'visiting' : 'unvisited' })),
          edges,
        },
        {
          step: 2,
          algoStepIndex: 1,
          actionLabel: 'Relax outgoing neighbor edges',
          description: `Pop frontier node and enqueue unvisited neighbors across active edges.`,
          variables: { frontier: Math.min(2, nodes.length), visited: Math.min(2, nodes.length) },
          nodes: nodes.map((n, i) => ({
            ...n,
            state: i === 0 ? 'visited' : i === 1 ? 'visiting' : 'unvisited',
          })),
          edges: edges.map((e, i) => ({ ...e, active: i === 0 })),
        },
        {
          step: 3,
          algoStepIndex: 2,
          actionLabel: 'All reachable vertices settled',
          description: `Complete graph traversal in O(V + E) time.`,
          variables: { visited: nodes.length },
          nodes: nodes.map((n) => ({ ...n, state: 'visited' })),
          edges: edges.map((e) => ({ ...e, active: true })),
        },
      ],
    };
  }

  return {
    sourceMode: 'pattern_model',
    inputSummary: `${problemTitle} — visited set + frontier queue`,
    frames: [
      {
        step: 1,
        algoStepIndex: 0,
        actionLabel: 'Seed node A into frontier queue',
        description: 'Mark start node A visited and enqueue neighbors B and C.',
        variables: { current: 'A', frontier: '[B, C]', visited: 1 },
        nodes: [
          { id: 'A', label: 'A', x: 70, y: 40, state: 'visiting' },
          { id: 'B', label: 'B', x: 170, y: 30, state: 'unvisited' },
          { id: 'C', label: 'C', x: 130, y: 125, state: 'unvisited' },
          { id: 'D', label: 'D', x: 250, y: 90, state: 'unvisited' },
        ],
        edges: [
          { from: 'A', to: 'B', active: true },
          { from: 'A', to: 'C', active: true },
          { from: 'B', to: 'D' },
          { from: 'C', to: 'D' },
        ],
      },
      {
        step: 2,
        algoStepIndex: 1,
        actionLabel: 'Relax edge B -> D',
        description: 'Pop B, relax edge B -> D, and skip already-visited nodes.',
        variables: { current: 'B', frontier: '[C, D]', visited: 2 },
        nodes: [
          { id: 'A', label: 'A', x: 70, y: 40, state: 'visited' },
          { id: 'B', label: 'B', x: 170, y: 30, state: 'visiting' },
          { id: 'C', label: 'C', x: 130, y: 125, state: 'unvisited' },
          { id: 'D', label: 'D', x: 250, y: 90, state: 'unvisited' },
        ],
        edges: [
          { from: 'A', to: 'B' },
          { from: 'A', to: 'C' },
          { from: 'B', to: 'D', active: true },
          { from: 'C', to: 'D' },
        ],
      },
      {
        step: 3,
        algoStepIndex: 2,
        actionLabel: 'Graph frontier emptied in O(V + E)',
        description: 'Reach D across shortest frontier; all reachable states resolved.',
        variables: { current: 'D', frontier: '[]', visited: 4 },
        nodes: [
          { id: 'A', label: 'A', x: 70, y: 40, state: 'visited' },
          { id: 'B', label: 'B', x: 170, y: 30, state: 'visited' },
          { id: 'C', label: 'C', x: 130, y: 125, state: 'visited' },
          { id: 'D', label: 'D', x: 250, y: 90, state: 'visiting' },
        ],
        edges: [
          { from: 'A', to: 'B' },
          { from: 'A', to: 'C' },
          { from: 'B', to: 'D', active: true },
          { from: 'C', to: 'D', active: true },
        ],
      },
    ],
  };
}

function buildDynamicDpFrames(
  examples?: DryRunExampleInput[]
): VisualizerBuildResult {
  const parsedArr = parseExampleIntArray(examples?.[0]?.input);
  const parsedAmount = parseExampleNamedInt(examples?.[0]?.input, ['amount', 'n']);

  if (parsedArr && !parsedAmount) {
    const arr = parsedArr.slice(0, 7);
    const dp: number[] = Array(arr.length).fill(0);
    dp[0] = Math.max(0, arr[0]);
    if (arr.length > 1) dp[1] = Math.max(dp[0], arr[1]);

    const frames: DryRunFrame[] = [
      {
        step: 1,
        algoStepIndex: 0,
        actionLabel: 'Initialize base DP subproblems',
        description: `Seed base dp[0] = ${dp[0]} from input [${arr.join(', ')}].`,
        variables: { n: arr.length, 'dp[0]': dp[0] },
        cells: arr.map((v, idx) => ({ value: v, highlight: idx === 0 ? 'sorted_prefix' : undefined })),
        dpGrid: [dp.map((v, idx) => ({ value: idx <= 1 ? v : '?', active: idx === 0 }))],
      },
    ];

    for (let i = 2; i < arr.length; i++) {
      dp[i] = Math.max(dp[i - 1], arr[i] + dp[i - 2]);
      frames.push({
        step: frames.length + 1,
        algoStepIndex: Math.min(i - 1, 3),
        actionLabel: `dp[${i}] = max(${dp[i - 1]}, ${arr[i]} + ${dp[i - 2]}) = ${dp[i]}`,
        description: `Transition at i=${i} (val=${arr[i]}): best state is ${dp[i]}.`,
        variables: { i, curVal: arr[i], 'dp[i]': dp[i] },
        cells: arr.map((v, idx) => ({
          value: v,
          highlight: idx === i ? 'active' : idx < i ? 'sorted_prefix' : undefined,
        })),
        pointers: [{ index: i, label: 'i', color: 'blue' }],
        dpGrid: [dp.map((v, idx) => ({ value: idx <= i ? v : '?', active: idx === i }))],
      });
    }

    return {
      sourceMode: 'example',
      inputSummary: `input = [${arr.join(', ')}], dp[0..${arr.length - 1}]`,
      frames,
    };
  }

  const targetCap = parsedAmount && parsedAmount >= 3 && parsedAmount <= 8 ? parsedAmount : 6;
  const coins = [1, 2, 5];
  const dp = Array.from({ length: targetCap + 1 }, (_, idx) => (idx === 0 ? 0 : '∞'));
  const frames: DryRunFrame[] = [
    {
      step: 1,
      algoStepIndex: 0,
      actionLabel: `Base state dp[0] = 0`,
      description: `Base state: dp[0] = 0; fill optimal subproblems left-to-right up to target ${targetCap}.`,
      variables: { target: targetCap, state: 'base' },
      dpGrid: [dp.map((v, idx) => ({ value: v, active: idx === 0 }))],
    },
  ];

  const numDp: number[] = Array.from({ length: targetCap + 1 }, (_, idx) => (idx === 0 ? 0 : 99));
  for (let x = 1; x <= Math.min(targetCap, 6); x++) {
    for (const c of coins) {
      if (x >= c) numDp[x] = Math.min(numDp[x], 1 + numDp[x - c]);
    }
    frames.push({
      step: frames.length + 1,
      algoStepIndex: Math.min(x, 3),
      actionLabel: `Compute dp[${x}] = ${numDp[x]}`,
      description: `Transition dp[${x}] = 1 + min(dp[x - coin]) = ${numDp[x]}.`,
      variables: { x, 'dp[x]': numDp[x] },
      dpGrid: [
        numDp.map((v, idx) => ({
          value: v >= 99 ? '∞' : v,
          active: idx === x,
        })),
      ],
    });
  }
  return {
    sourceMode: parsedAmount ? 'example' : 'pattern_model',
    inputSummary: `dp[0..${targetCap}] state transition`,
    frames,
  };
}

export function buildVisualizerFrames(
  type: VisualizerType,
  problemTitle: string,
  examples?: DryRunExampleInput[]
): VisualizerBuildResult {
  switch (type) {
    case 'hashing_map':
      return buildHashingMapFrames(problemTitle, examples);
    case 'bit_xor':
      return buildBitXorFrames(examples);
    case 'intervals_sweep':
      return buildIntervalsFrames(examples);
    case 'two_pointers_array':
      return buildTwoPointersFrames(problemTitle, examples);
    case 'sliding_window_array':
      return buildSlidingWindowFrames(examples);
    case 'binary_search_bounds':
      return buildBinarySearchFrames(examples);

    case 'linked_list_stack': {
      const parsedArr = parseExampleIntArray(examples?.[0]?.input);
      const temps = parsedArr ?? [73, 74, 75, 71, 69, 72];
      const frames: DryRunFrame[] = [];
      const stack: number[] = [];

      for (let i = 0; i < Math.min(temps.length, 6); i++) {
        const popped: number[] = [];
        while (stack.length > 0 && temps[i] > temps[stack[stack.length - 1]]) {
          popped.push(stack.pop()!);
        }
        stack.push(i);
        frames.push({
          step: i + 1,
          description:
            popped.length > 0
              ? `Read ${temps[i]} at i=${i}: resolve smaller top(s) [${popped.map((idx) => temps[idx]).join(', ')}] and push i=${i}.`
              : `Read ${temps[i]} at i=${i}: push index ${i} (${temps[i]}) to maintain monotonic stack invariant.`,
          variables: { i, cur: temps[i], stackDepth: stack.length },
          cells: temps.map((v, idx) => ({
            value: v,
            highlight: idx === i ? 'active' : popped.includes(idx) ? 'match' : undefined,
          })),
          pointers: [{ index: i, label: 'cur', color: 'blue' }],
          stackItems: stack.map((idx) => `idx ${idx} (${temps[idx]})`),
        });
      }
      return {
        sourceMode: parsedArr ? 'example' : 'pattern_model',
        inputSummary: `arr = [${temps.join(', ')}]`,
        frames,
      };
    }


    case 'recursion_tree':
      return buildDynamicRecursionFrames(problemTitle, examples);

    case 'tree_traversal':
      return buildDynamicTreeFrames(problemTitle, examples);

    case 'graph_bfs_dfs':
      return buildDynamicGraphFrames(problemTitle, examples);

    case 'heap_priority_queue': {
      const parsedArr = parseExampleIntArray(examples?.[0]?.input);
      const stream = parsedArr ?? [3, 2, 1, 5, 6, 4];
      const k = parseExampleNamedInt(examples?.[0]?.input, ['k']) ?? 2;
      const heap: number[] = [];
      const frames: DryRunFrame[] = [];

      for (let i = 0; i < Math.min(stream.length, 6); i++) {
        heap.push(stream[i]);
        heap.sort((a, b) => a - b);
        let evicted: number | undefined;
        if (heap.length > k) {
          evicted = heap.shift();
        }
        frames.push({
          step: i + 1,
          algoStepIndex: Math.min(i, 3),
          actionLabel:
            evicted !== undefined
              ? `Push ${stream[i]} & evict min (${evicted})`
              : `Push ${stream[i]} onto Min-Heap`,
          description:
            evicted !== undefined
              ? `Push ${stream[i]} -> heap size > ${k}, pop min (${evicted}) so top = ${heap[0]}.`
              : `Push ${stream[i]} into size-${k} Min-Heap: [${heap.join(', ')}].`,
          variables: { pushed: stream[i], k, heapTop: heap[0] },
          cells: stream.map((v, idx) => ({
            value: v,
            highlight: idx === i ? 'active' : idx < i ? 'window' : undefined,
          })),
          pointers: [{ index: i, label: 'push', color: 'blue' }],
          stackItems: heap.map((val, idx) => `${idx === 0 ? 'top ' : ''}${val}`),
        });
      }
      return {
        sourceMode: parsedArr ? 'example' : 'pattern_model',
        inputSummary: `nums = [${stream.join(', ')}], k = ${k}`,
        frames,
      };
    }

    case 'dp_table':
    default:
      return buildDynamicDpFrames(examples);
  }
}
