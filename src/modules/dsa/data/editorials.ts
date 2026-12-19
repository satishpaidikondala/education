import type { ProblemFaq, ProblemRecord } from '../../../shared/types';
import { OPTIMAL_SOLUTIONS_BY_ID } from './optimal-solutions';

export interface ProblemEditorialPatch {
  approaches?: Partial<
    Record<
      'brute' | 'better' | 'optimal',
      {
        approachProse?: string;
        algorithmSteps?: string[];
        timeReason?: string;
        spaceReason?: string;
      }
    >
  >;
  faqs?: ProblemFaq[];
}

export const DSA_EDITORIALS: Record<string, ProblemEditorialPatch> = {
  'dsa-fnd-01': {
    approaches: {
      brute: {
        approachProse:
          'Scan every distinct index pair (i, j) with j > i and test whether nums[i] + nums[j] equals target.',
        algorithmSteps: [
          'Iterate outer pointer i from 0 through n - 2.',
          'Iterate inner pointer j from i + 1 through n - 1.',
          'If nums[i] + nums[j] == target, immediately return [i, j].',
        ],
        timeReason: 'Double nested loop performs (n - 1) + (n - 2) + ... + 1 = n(n - 1)/2 pair checks -> O(N^2).',
        spaceReason: 'Only loop counters i and j are maintained -> O(1) auxiliary space.',
      },
      optimal: {
        approachProse:
          'Maintain a HashMap mapping previously visited array values to their index. At index i, ask in O(1): have we already seen (target - nums[i])?',
        algorithmSteps: [
          'Initialize an empty HashMap `seen` storing `{ value -> index }`.',
          'Scan each index i and value x = nums[i] from left to right.',
          'Compute complement `need = target - x`.',
          'If `need` exists in `seen`, return `[seen[need], i]` immediately.',
          'Otherwise insert `seen[x] = i` AFTER checking so an element is never paired with itself.',
        ],
        timeReason: 'Single pass of N elements with O(1) average HashMap lookup and insert per step -> O(N).',
        spaceReason: 'In the worst case (answer at last element), `seen` stores up to N - 1 values -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why must we check `need in seen` BEFORE inserting `seen[x] = i`?',
        answer:
          'If target = 6 and nums[i] = 3, inserting 3 before checking would match index i against itself ([i, i]), violating the distinct-index rule.',
      },
      {
        question: 'What if duplicate numbers exist like nums = [3, 3], target = 6?',
        answer:
          'Index 0 inserts seen[3] = 0. At index 1, need = 3 finds seen[3] = 0 cleanly and returns [0, 1].',
      },
    ],
  },
  'dsa-fnd-02': {
    approaches: {
      optimal: {
        approachProse:
          'Bitwise XOR cancels identical numbers because x ^ x = 0 and preserves order independence (commutative + associative).',
        algorithmSteps: [
          'Initialize accumulator `acc = 0` (since x ^ 0 = x).',
          'Iterate through each element x in `nums`.',
          'Update `acc = acc ^ x` so every duplicate pair cancels out to 0.',
          'Return `acc`, which equals the lone unpaired integer.',
        ],
        timeReason: 'One linear scan applying constant-time bitwise XOR per element -> O(N).',
        spaceReason: 'Uses only a single integer accumulator variable -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Does XOR still work when negative integers are present?',
        answer:
          'Yes! In two’s complement binary representation, identical negative numbers still have identical bit patterns and cancel cleanly (`-5 ^ -5 = 0`).',
      },
      {
        question: 'What breaks if duplicates appear 3 times instead of 2 times?',
        answer:
          'Plain XOR leaves x ^ x ^ x = x, so triples no longer vanish. You switch to modulo-3 bit counting (Single Number II).',
      },
    ],
  },
  'dsa-fnd-03': {
    approaches: {
      optimal: {
        approachProse:
          'Track every number encountered so far inside a HashSet; the moment a value already exists in the set, a duplicate is confirmed.',
        algorithmSteps: [
          'Initialize an empty HashSet `seen`.',
          'Iterate over each value x in `nums`.',
          'If x is already present in `seen`, return True early.',
          'Otherwise add x into `seen` and continue; return False if loop finishes.',
        ],
        timeReason: 'At most N O(1)-average HashSet membership checks and insertions -> O(N).',
        spaceReason: 'All N distinct elements live in `seen` when no duplicates exist -> O(N).',
      },
    },
    faqs: [
      {
        question: 'When would sorting be preferred over a HashSet?',
        answer:
          'When strict O(1) extra memory is required (and in-place mutation of `nums` is allowed), sorting takes O(N log N) time with O(1) heap space.',
      },
    ],
  },
  'dsa-fnd-05': {
    approaches: {
      optimal: {
        approachProse:
          'Compare the expected full sequence {0, 1, ..., n} against `nums` using XOR so every present index-value pair cancels out.',
        algorithmSteps: [
          'Initialize `ans = len(nums)` to include index n cleanly.',
          'Loop i from 0 through n - 1.',
          'XOR both index i and value nums[i] into `ans`: `ans ^= i ^ nums[i]`.',
          'Return `ans` — the sole uncancelled value from [0..n].',
        ],
        timeReason: 'Single pass of N iterations performing two O(1) XOR ops -> O(N).',
        spaceReason: 'Only scalar integer `ans` is maintained -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why prefer XOR over `n*(n+1)//2 - sum(nums)` in C++ or Java?',
        answer:
          'In 32-bit signed integers (`int`), `n*(n+1)` overflows once n >= 46,341 unless promoted to 64-bit `long`. Bitwise XOR stays bounded strictly by n.',
      },
    ],
  },
  'dsa-fnd-13': {
    approaches: {
      optimal: {
        approachProse:
          'Store all numbers in a HashSet, then start expanding a forward count ONLY from true sequence starts (numbers x where x - 1 is missing).',
        algorithmSteps: [
          'Insert every element of `nums` into HashSet `num_set` in O(N).',
          'Iterate each unique element x in `num_set`.',
          'Skip x if `x - 1` exists in `num_set` (meaning x is mid-sequence).',
          'When `x - 1` is absent, walk forward (`cur + 1 in num_set`) to measure sequence length and update `best`.',
        ],
        timeReason:
          'Each value is checked in the inner while loop at most ONCE across the entire algorithm -> amortized O(N) total work.',
        spaceReason: 'HashSet stores up to N unique integers -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why does the nested while loop still stay O(N) overall instead of O(N^2)?',
        answer:
          'The inner loop runs ONLY when `x - 1` is missing (sequence head). Thus every array element belongs to at most one expanding sequence walk.',
      },
    ],
  },
  'dsa-arr-01': {
    approaches: {
      optimal: {
        approachProse:
          'At each index, decide whether extending the previous running subarray helps (`cur + x`) or hurts compared to starting fresh at `x`.',
        algorithmSteps: [
          'Seed `cur = nums[0]` and `best = nums[0]` (handles all-negative inputs safely).',
          'Iterate x over `nums[1..]`.',
          'Set `cur = max(x, cur + x)` — reset if previous prefix turned negative.',
          'Update `best = max(best, cur)` at every position.',
        ],
        timeReason: 'Single linear pass over N elements -> O(N).',
        spaceReason: 'Maintains two scalar variables (`cur`, `best`) -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why must `best` start at `nums[0]` instead of `0`?',
        answer:
          'For an all-negative array like `[-5, -2, -8]`, initializing `best = 0` wrongly returns `0` even though a non-empty subarray is required (`-2`).',
      },
    ],
  },
  'dsa-arr-03': {
    approaches: {
      optimal: {
        approachProse:
          'Exploit sorted monotonicity from opposite ends: if sum < target we must move L right; if sum > target we must move R left.',
        algorithmSteps: [
          'Initialize left pointer `l = 0` and right pointer `r = n - 1`.',
          'While `l < r`, compute `s = numbers[l] + numbers[r]`.',
          'If `s == target`, return 1-based indices `[l + 1, r + 1]`.',
          'If `s < target`, increment `l += 1`; else decrement `r -= 1`.',
        ],
        timeReason: 'Every comparison advances `l` or retreats `r` by 1 -> at most N steps -> O(N).',
        spaceReason: 'Only two index pointers -> O(1) extra space.',
      },
    },
    faqs: [
      {
        question: 'Why do we never miss a valid pair when discarding `l` or `r`?',
        answer:
          'If `numbers[l] + numbers[r] < target`, then `numbers[l]` paired with ANY smaller element `< r` is also strictly `< target`, eliminating `l` safely.',
      },
    ],
  },
  'dsa-arr-06': {
    approaches: {
      optimal: {
        approachProse:
          'Since subarray(i..j) sums to `pref[j] - pref[i-1]`, count how many prior prefix sums equal `(currentPrefix - k)`.',
        algorithmSteps: [
          'Initialize `pref = 0`, `count = 0`, and frequency map `freq = { 0: 1 }`.',
          'Loop through each value x in `nums` and accumulate `pref += x`.',
          'Add `freq.get(pref - k, 0)` to `count`.',
          'Increment `freq[pref]` by 1 so later indices can pair with this prefix.',
        ],
        timeReason: 'One linear traversal with O(1) average HashMap lookup/insert -> O(N).',
        spaceReason: 'HashMap stores up to N distinct prefix sums -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why must we seed `freq = { 0: 1 }` before starting?',
        answer:
          'If a subarray starting from index 0 sums to `k`, then `pref == k` and `pref - k == 0` needs to match the empty prefix count of 1.',
      },
      {
        question: 'Why does Sliding Window fail here?',
        answer:
          'When `nums` contains negative integers or zeros, shrinking the left pointer no longer monotonically decreases the window sum.',
      },
    ],
  },
  'dsa-arr-11': {
    approaches: {
      optimal: {
        approachProse:
          'Water above bar i equals `min(leftMax, rightMax) - height[i]`. Advancing whichever side has the smaller running boundary guarantees its bottleneck is exact.',
        algorithmSteps: [
          'Initialize pointers `l = 0`, `r = n - 1` and boundaries `leftMax = 0`, `rightMax = 0`.',
          'While `l < r`, compare `height[l]` vs `height[r]`.',
          'If `height[l] <= height[r]`, update `leftMax`, add `leftMax - height[l]`, and move `l += 1`.',
          'Else update `rightMax`, add `rightMax - height[r]`, and move `r -= 1`.',
        ],
        timeReason: 'Pointers move strictly inward until meeting -> exactly N iterations -> O(N).',
        spaceReason: 'Uses only scalar variables -> O(1) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'How do we know `leftMax` is the true min boundary when `height[l] <= height[r]`?',
        answer:
          'Since `height[r]` is already >= every `leftMax` seen so far on the shorter side, `rightMax >= leftMax` is guaranteed without knowing middle peaks.',
      },
    ],
  },
  'dsa-str-01': {
    approaches: {
      optimal: {
        approachProse:
          'Grow a window with right pointer R; whenever `s[R]` repeats inside `[L..R]`, jump L straight past the character’s previous index.',
        algorithmSteps: [
          'Initialize `lastSeen` map `{ char -> index }`, `left = 0`, and `best = 0`.',
          'For each right index R and char `ch = s[R]`, check if `ch` appeared at `idx >= left`.',
          'If so, advance `left = idx + 1` so `[left..R]` stays duplicate-free.',
          'Record `lastSeen[ch] = R` and update `best = max(best, R - left + 1)`.',
        ],
        timeReason: 'Both R and L advance monotonically at most N times -> O(N).',
        spaceReason: 'Stores at most min(N, alphabet size) entries in `lastSeen` -> O(min(N, |Σ|)).',
      },
    },
    faqs: [
      {
        question: 'Why check `lastSeen[ch] >= left` instead of blindly doing `left = lastSeen[ch] + 1`?',
        answer:
          'Because `lastSeen` keeps stale indices left of `left` (e.g. `"abba"`). Moving `left` backward would re-introduce duplicates!',
      },
    ],
  },
  'dsa-bs-03': {
    approaches: {
      optimal: {
        approachProse:
          'Rotating a sorted array splits it around one pivot: at every midpoint `mid`, AT LEAST ONE of `[lo..mid]` or `[mid..hi]` remains strictly sorted.',
        algorithmSteps: [
          'Set binary search bounds `lo = 0`, `hi = n - 1`.',
          'Compute `mid = lo + (hi - lo) // 2`; return `mid` if `nums[mid] == target`.',
          'If `nums[lo] <= nums[mid]`, left half `[lo..mid]` is sorted — check if `nums[lo] <= target < nums[mid]` to go left, else go right.',
          'Otherwise right half `[mid..hi]` is sorted — check if `nums[mid] < target <= nums[hi]` to go right, else go left.',
        ],
        timeReason: 'Eliminates half the search space every iteration -> O(log N).',
        spaceReason: 'Iterative binary search uses O(1) index variables.',
      },
    },
    faqs: [
      {
        question: 'What changes if duplicate values are allowed (Search in Rotated Sorted Array II)?',
        answer:
          'When `nums[lo] == nums[mid] == nums[hi]`, we cannot tell which half is sorted, so we shrink `lo += 1; hi -= 1` (worst-case O(N)).',
      },
    ],
  },
  'dsa-fnd-04': {
    approaches: {
      optimal: {
        approachProse:
          'Anagrams contain identical character frequencies. Increment a 26-slot balance array on `s` and decrement on `t`; valid anagrams cancel every slot back to 0.',
        algorithmSteps: [
          'If `len(s) != len(t)`, immediately return False.',
          'Allocate fixed 26-integer balance array initialized to 0.',
          'At each index i, increment `counts[s[i] - a]` and decrement `counts[t[i] - a]`.',
          'Verify all 26 entries equal 0 at the end.',
        ],
        timeReason: 'Single pass of N characters + 26-slot verification -> O(N).',
        spaceReason: 'Fixed 26-bucket array regardless of N -> O(1) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'What if the input contains full Unicode characters instead of lowercase ASCII?',
        answer: 'Replace `int[26]` with a HashMap (`Counter` / `unordered_map<char, int>`) mapping codepoints to counts.',
      },
    ],
  },
  'dsa-arr-02': {
    approaches: {
      optimal: {
        approachProse:
          'Partition `nums` in a single pass using three boundaries: `[0..low-1]` holds 0s, `[low..mid-1]` holds 1s, `[mid..high]` is unexplored, and `[high+1..n-1]` holds 2s.',
        algorithmSteps: [
          'Initialize `low = 0`, `mid = 0`, `high = n - 1`.',
          'If `nums[mid] == 0`, swap `nums[low]` and `nums[mid]` and advance both `low++`, `mid++`.',
          'If `nums[mid] == 1`, it already sits in the middle zone -> `mid++`.',
          'If `nums[mid] == 2`, swap `nums[mid]` and `nums[high]` and decrement `high--` WITHOUT advancing `mid` (the swapped value from `high` is unexplored).',
        ],
        timeReason: 'Each step increases `mid` or decreases `high` by 1 -> strictly <= N iterations -> O(N).',
        spaceReason: 'In-place pointer swaps use O(1) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'Why do we NOT increment `mid` when swapping `nums[mid] == 2` with `nums[high]`?',
        answer:
          'Because `nums[high]` has not been inspected yet — it could be 0 or 2, so `mid` must stay put to inspect it on the next iteration.',
      },
    ],
  },
  'dsa-arr-04': {
    approaches: {
      optimal: {
        approachProse:
          'Sort `nums` first so duplicates sit adjacent, fix the smallest element `nums[i]`, and run converging two-pointer Two Sum on `[i+1..n-1]` while skipping repeated anchors and matches.',
        algorithmSteps: [
          'Sort `nums` in ascending order in O(N log N).',
          'Iterate anchor index i from 0 through n - 3; skip if `i > 0 and nums[i] == nums[i-1]`.',
          'Run `l = i + 1`, `r = n - 1`: adjust pointers based on `nums[i] + nums[l] + nums[r] <=> 0`.',
          'On a match, push triplet and advance `l`/`r` past duplicate neighbors.',
        ],
        timeReason: 'Sorting takes O(N log N) plus N * O(N) two-pointer sweeps -> O(N^2).',
        spaceReason: 'Excludes output list; sorting takes O(log N) to O(N) internal stack/timsort space.',
      },
    },
    faqs: [
      {
        question: 'Why skip `i > 0 && nums[i] == nums[i - 1]` instead of `nums[i] == nums[i + 1]`?',
        answer:
          'Skipping `nums[i + 1]` could forbid valid triplets using two copies of the same number like `[-1, -1, 2]`. Comparing against `i - 1` keeps the first anchor and drops later duplicates.',
      },
    ],
  },
  'dsa-arr-08': {
    approaches: {
      optimal: {
        approachProse:
          'Maximize `sellPrice - minBuyBeforeToday` by keeping a single running minimum buy price as you scan days left to right.',
        algorithmSteps: [
          'Initialize `minBuy = prices[0]` and `best = 0`.',
          'For each subsequent day price p, test selling today (`best = max(best, p - minBuy)`).',
          'Update `minBuy = min(minBuy, p)` for future days.',
        ],
        timeReason: 'Single pass over `prices` -> O(N).',
        spaceReason: 'Tracks two scalar integers (`minBuy`, `best`) -> O(1).',
      },
    },
    faqs: [
      {
        question: 'What happens if prices strictly fall every day like `[7, 6, 4, 3, 1]`?',
        answer: '`best` stays at `0`, correctly representing executing zero transactions.',
      },
    ],
  },
  'dsa-bs-01': {
    approaches: {
      optimal: {
        approachProse:
          'Compare midpoint `nums[mid]` against `target` to eliminate half of `[lo..hi]` on every comparison until found or `lo > hi`.',
        algorithmSteps: [
          'Initialize inclusive bounds `lo = 0`, `hi = n - 1`.',
          'While `lo <= hi`, compute overflow-safe `mid = lo + (hi - lo) // 2`.',
          'Return `mid` if matched; move `lo = mid + 1` if `nums[mid] < target`, else `hi = mid - 1`.',
        ],
        timeReason: 'Halving range N -> N/2 -> N/4 -> ... takes at most log2(N) + 1 steps -> O(log N).',
        spaceReason: 'Iterative pointers use O(1) extra space.',
      },
    },
    faqs: [
      {
        question: 'Why compute `lo + (hi - lo) / 2` instead of `(lo + hi) / 2`?',
        answer:
          'In C++ and Java 32-bit ints, `lo + hi` overflows when both are near `INT_MAX`. `lo + (hi - lo) / 2` never overflows.',
      },
    ],
  },
  'dsa-llq-05': {
    approaches: {
      optimal: {
        approachProse:
          'Push opening brackets onto a LIFO stack; every closing bracket must match the most recent unclosed opening bracket on top of the stack.',
        algorithmSteps: [
          'Map each closing bracket to its matching opening bracket.',
          'Iterate through characters: push opening delimiters onto stack.',
          'When seeing a closing delimiter, verify stack is non-empty and top matches; else return False.',
          'Return True only if stack finishes completely empty.',
        ],
        timeReason: 'Single pass pushing/popping each delimiter at most once -> O(N).',
        spaceReason: 'Worst-case stack depth holds N opening delimiters -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why must we check `st.length === 0` at the end?',
        answer: 'Inputs like `"((("` never trigger a mismatch inside the loop but leave unclosed brackets on the stack.',
      },
    ],
  },
  'dsa-heap-03': {
    approaches: {
      optimal: {
        approachProse:
          'Sorting intervals by start time puts every potentially overlapping pair adjacent. Keep extending `last.end` while `next.start <= last.end`.',
        algorithmSteps: [
          'Sort intervals ascending by start value `interval[0]`.',
          'Initialize merged result list with first interval.',
          'For each interval `[s, e]`, if `s <= merged[-1][1]`, extend `merged[-1][1] = max(merged[-1][1], e)`.',
          'Otherwise append `[s, e]` as a disjoint interval.',
        ],
        timeReason: 'Sorting dominates at O(N log N); merging sweep runs in O(N).',
        spaceReason: 'Sorting auxiliary space O(log N) to O(N) excluding output list.',
      },
    },
    faqs: [
      {
        question: 'Do intervals `[1, 4]` and `[4, 5]` merge?',
        answer: 'Yes — touching endpoints satisfy `4 <= 4` and combine into `[1, 5]`.',
      },
    ],
  },
  'dsa-dp-02': {
    approaches: {
      optimal: {
        approachProse:
          'At house i, decide between skipping it (`dp[i-1]`) or robbing it (`nums[i] + dp[i-2]`). Since only the last two states matter, compress DP into O(1) space.',
        algorithmSteps: [
          'Initialize `prev2 = 0` and `prev1 = 0`.',
          'For each house value x, compute `cur = max(prev1, prev2 + x)`.',
          'Shift `prev2 = prev1`, `prev1 = cur`.',
          'Return `prev1` after scanning all houses.',
        ],
        timeReason: 'Single linear pass updating two variables per house -> O(N).',
        spaceReason: 'Space-compressed DP keeps O(1) extra space.',
      },
    },
    faqs: [
      {
        question: 'What changes in House Robber II when houses form a circle?',
        answer:
          'House 0 and House n-1 cannot both be robbed, so take `max(robLinear(nums[:-1]), robLinear(nums[1:]))`.',
      },
    ],
  },
  'dsa-dp-03': {
    approaches: {
      optimal: {
        approachProse:
          'Compute minimum coins for every amount `1..amount` bottom-up: `dp[a] = 1 + min(dp[a - coin])` over all valid coins `<= a`.',
        algorithmSteps: [
          'Initialize `dp` array of size `amount + 1` filled with `amount + 1` (sentinel INF) and `dp[0] = 0`.',
          'Iterate target sub-amount `a` from 1 through `amount`.',
          'For each coin `c <= a`, update `dp[a] = min(dp[a], 1 + dp[a - c])`.',
          'Return `-1` if `dp[amount] > amount`, else `dp[amount]`.',
        ],
        timeReason: 'Nested loops run `amount * len(coins)` transitions -> O(amount * K).',
        spaceReason: '1D table stores `amount + 1` states -> O(amount).',
      },
    },
    faqs: [
      {
        question: 'Why does a greedy biggest-coin-first approach fail?',
        answer: 'For `coins = [1, 3, 4], amount = 6`, greedy picks `4+1+1` (3 coins), whereas optimal DP picks `3+3` (2 coins).',
      },
    ],
  },
  'dsa-str-03': {
    approaches: {
      optimal: {
        approachProse:
          'A window `[left..right]` is valid iff replacing every non-majority character takes `<= k` edits (`windowLen - maxFreq <= k`). Since we only care about strictly larger windows, `maxFreq` only ever increases monotonically.',
        algorithmSteps: [
          'Maintain `freq[26]`, left boundary `left = 0`, historical `maxFreq = 0`, and `best = 0`.',
          'Advance `right` across `s`, incrementing `freq[s[right]]` and updating `maxFreq = max(maxFreq, freq[s[right]])`.',
          'While `(right - left + 1) - maxFreq > k`, decrement `freq[s[left]]` and slide `left += 1`.',
          'Record `best = max(best, right - left + 1)`.',
        ],
        timeReason: 'Each index enters at `right` and exits at `left` at most once -> O(n) single pass.',
        spaceReason: 'Fixed 26-slot uppercase frequency table uses constant memory -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why do we not recompute maxFreq when shrinking left?',
        answer: 'Shrinking the window only lowers the true max frequency, which can never produce a valid window wider than the `best` we already found.',
      },
    ],
  },
  'dsa-bs-04': {
    approaches: {
      optimal: {
        approachProse:
          'In a rotated sorted array with unique values, comparing `nums[mid]` to `nums[r]` reveals which side holds the inflection point: if `nums[mid] > nums[r]`, the drop is strictly right of `mid`; otherwise `mid` lies on the upper-min slope.',
        algorithmSteps: [
          'Initialize `l = 0, r = nums.length - 1` so the search range always includes the minimum.',
          'Loop while `l < r` and compute `mid = l + ((r - l) >> 1)`.',
          'If `nums[mid] > nums[r]`, discard `[l..mid]` by setting `l = mid + 1`.',
          'Else keep `mid` as a minimum candidate by setting `r = mid`; return `nums[l]` at convergence.',
        ],
        timeReason: 'Half of the candidate range is eliminated on every comparison -> O(log n).',
        spaceReason: 'Only index variables `l`, `r`, `mid` are maintained -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why compare against nums[r] instead of nums[0]?',
        answer: 'An unrotated array already satisfies `nums[mid] < nums[r]`, so `r = mid` naturally converges to index 0 without a separate unrotated check.',
      },
    ],
  },
  'dsa-bs-05': {
    approaches: {
      optimal: {
        approachProse:
          'Eating faster never increases total hours needed, making `canFinish(speed) = sum(ceil(p / speed)) <= h` monotonic. Binary search finds the smallest feasible speed in `[1..max(piles)]`.',
        algorithmSteps: [
          'Bound speed search space with `lo = 1` and `hi = max(piles)`.',
          'While `lo < hi`, test `mid = lo + ((hi - lo) >> 1)`.',
          'Sum `ceil(pile / mid)` via `(pile + mid - 1) // mid` across all piles.',
          'If `hours <= h`, tighten `hi = mid`; otherwise raise lower bound `lo = mid + 1`.',
        ],
        timeReason: 'Binary search takes `O(log M)` probes and each feasibility check scans `n` piles -> O(n log M).',
        spaceReason: 'Constant scalar accumulators regardless of pile count -> O(1).',
      },
    },
    faqs: [
      {
        question: 'How do we avoid floating-point rounding bugs in ceil(p / mid)?',
        answer: 'Use exact integer ceiling `(p + mid - 1) // mid` (or `Math.ceil` on safe numbers) so large inputs never lose precision.',
      },
    ],
  },
  'dsa-rec-03': {
    approaches: {
      optimal: {
        approachProse:
          'Build permutations position by position using a `used[]` boolean mask so every unpicked element can extend the current `path`, then pop and unmark on backtrack.',
        algorithmSteps: [
          'Allocate `res = []`, active partial list `path = []`, and `used = [false] * n`.',
          'Base case: when `path.length === n`, append a shallow copy `[...path]` to `res` and return.',
          'Iterate `i = 0..n-1`; skip indices where `used[i]` is true.',
          'Choose `nums[i]` (`used[i] = true`, `path.push`), recurse, then undo (`path.pop()`, `used[i] = false`).',
        ],
        timeReason: 'There are `n!` leaf permutations and each costs `O(n)` to copy -> O(n * n!).',
        spaceReason: 'Recursion stack + `used[]` + `path` use `O(n)` auxiliary memory excluding output.',
      },
    },
    faqs: [
      {
        question: 'When should swap-based permutation differ from used[]?',
        answer: 'Using `used[]` guarantees lexicographic order when input is sorted; in-place swap saves the `used` array when output order does not matter.',
      },
    ],
  },
  'dsa-tree-01': {
    approaches: {
      optimal: {
        approachProse:
          'Every subtree depth depends solely on its left and right child heights: `depth(u) = 1 + max(depth(left), depth(right))`, with null nodes contributing 0.',
        algorithmSteps: [
          'Decode the level-order array into child links (returning 0 immediately if root is null).',
          'Base case: an empty child (`null`) has height 0.',
          'Recursively compute `lh = dfs(left)` and `rh = dfs(right)`.',
          'Return `1 + max(lh, rh)` up to the root.',
        ],
        timeReason: 'Every node is visited once in post-order -> O(n).',
        spaceReason: 'Recursion call stack reaches tree height `h` (`O(log n)` balanced, `O(n)` skewed).',
      },
    },
    faqs: [
      {
        question: 'DFS vs BFS level counting — which uses less memory?',
        answer: 'On a wide balanced tree, DFS uses `O(log n)` stack while BFS queue holds up to `n/2` leaves; on a degenerate chain, BFS queue holds 1 node while DFS uses `O(n)` stack.',
      },
    ],
  },
  'dsa-tree-03': {
    approaches: {
      optimal: {
        approachProse:
          'The longest path in a tree bends through some highest ancestor node `u`, connecting `u`’s deepest left path (`lh` edges) and deepest right path (`rh` edges) -> `lh + rh`. Compute height bottom-up while updating global `best`.',
        algorithmSteps: [
          'Initialize global `best = 0` to record the maximum path length in edges.',
          'In post-order helper `height(u)`, return `0` for `null` nodes.',
          'Compute `lh = height(u.left)` and `rh = height(u.right)`, updating `best = max(best, lh + rh)`.',
          'Return `1 + max(lh, rh)` to parent so only a single-arm height is propagated upward.',
        ],
        timeReason: 'Single bottom-up post-order pass visits each node once -> O(n).',
        spaceReason: 'Recursion depth equals tree height `h` -> O(h).',
      },
    },
    faqs: [
      {
        question: 'Does the diameter always pass through the root?',
        answer: 'No! A deep subtree on one side can hold both endpoints, which is why `best` must be updated at every internal node.',
      },
    ],
  },
  'dsa-tree-04': {
    approaches: {
      optimal: {
        approachProse:
          'Standard FIFO queue BFS visits nodes level by level. Capturing `levelSize = queue.length` before popping ensures all nodes at depth `d` stay cleanly separated from depth `d + 1`.',
        algorithmSteps: [
          'Return `[]` if the tree is empty; otherwise push root onto FIFO queue.',
          'While queue is non-empty, snapshot `sz = queue.length` for the current depth.',
          'Pop `sz` nodes, append their values to `level[]`, and enqueue non-null left then right children.',
          'Append `level[]` to `res` after finishing the batch.',
        ],
        timeReason: 'Every node is enqueued and dequeued exactly once -> O(n).',
        spaceReason: 'Queue holds at most one full level (`<= n/2` nodes) -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Can level-order traversal also be done with DFS?',
        answer: 'Yes: pass `depth` recursively and push `node.val` into `res[depth]`, though iterative BFS avoids recursion stack limits.',
      },
    ],
  },
  'dsa-dsu-01': {
    approaches: {
      optimal: {
        approachProse:
          'Since all edge latencies `w >= 0`, Dijkstra greedily settles nodes in strictly non-decreasing arrival time via a min-heap. The last node settled defines the broadcast completion time.',
        algorithmSteps: [
          'Build adjacency list `adj[u] -> [(v, w)]` for `1..n` and push `(0, k)` onto min-heap.',
          'Pop `(d, u)` with minimum distance; ignore stale entries if `u` is already settled.',
          'Settle `dist[u] = d` and relax neighbors `(v, w)` with candidate `(d + w, v)`.',
          'After heap drains, return `max(dist.values())` if `len(dist) == n`, else `-1`.',
        ],
        timeReason: 'Min-heap relaxes `E` edges over `V` vertices -> O(E log V).',
        spaceReason: 'Adjacency list + distance table + heap store up to `O(V + E)` entries.',
      },
    },
    faqs: [
      {
        question: 'Why must Dijkstra fail on negative edge weights?',
        answer: 'Once a node is popped as settled, a later negative edge could shrink its path after neighbors were already finalized. Use Bellman-Ford (`dsa-dsu-03`) for negative weights.',
      },
    ],
  },
  'dsa-dsu-02': {
    approaches: {
      optimal: {
        approachProse:
          'Processing edges sequentially in a tree adds edges that always merge two disjoint components. The very first edge `[u, v]` where `find(u) == find(v)` creates a cycle and is the answer.',
        algorithmSteps: [
          'Initialize `parent[i] = i` for nodes `1..n`.',
          'Implement path-compressed `find(x)` (halving or full recursion).',
          'Scan each edge `[u, v]`: compute `pu = find(u)` and `pv = find(v)`.',
          'If `pu == pv`, return `[u, v]`; otherwise union via `parent[pu] = pv`.',
        ],
        timeReason: 'Path compression + union yields amortized `alpha(n)` per edge -> O(n * alpha(n)).',
        spaceReason: 'Parent array holds `n + 1` integers -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Why does returning the first edge with find(u) == find(v) also match the last edge in the input?',
        answer: 'With exactly `n` edges in a `n`-node connected tree + 1 cycle edge, only one edge in input ever connects already-united endpoints.',
      },
    ],
  },
  'dsa-adv-01': {
    approaches: {
      optimal: {
        approachProse:
          'A Trie shares common prefixes across stored words by branching one character per edge, with an explicit terminal `#` (or `isEnd`) flag separating full words from prefixes.',
        algorithmSteps: [
          'Create an empty root trie node (`children` map + `isEnd` boolean).',
          'For `insert(word)`: walk characters creating missing child nodes, then mark `isEnd = true` at the end.',
          'For `search(word)`: walk characters (failing fast if any edge is missing) and check `isEnd`.',
          'For `startsWith(prefix)`: walk characters and return `true` as soon as the path survives.',
        ],
        timeReason: 'Each operation walks at most word length `L` steps -> O(L) per call.',
        spaceReason: 'Stores shared prefix tree nodes bounded by total inserted characters -> O(sum(L)).',
      },
    },
    faqs: [
      {
        question: 'When is a 26-element array better than a HashMap per Trie node?',
        answer: 'For strictly lowercase `[a-z]` alphabets, fixed `[26]` arrays avoid hash overhead; HashMaps save space for large Unicode or sparse character sets.',
      },
    ],
  },
  'dsa-adv-02': {
    approaches: {
      optimal: {
        approachProse:
          'Since `intervals` is already sorted and non-overlapping, split the linear sweep into three clean phases: intervals ending strictly before `newInterval`, overlapping intervals merged into `[s, e]`, and intervals starting strictly after `e`.',
        algorithmSteps: [
          'While `intervals[i][1] < newInterval[0]`, push non-overlapping prefix intervals directly.',
          'While `intervals[i][0] <= newInterval[1]`, expand `s = min(s, start)` and `e = max(e, end)`.',
          'Push the single merged interval `[s, e]` once no more overlaps remain.',
          'Append all trailing non-overlapping intervals unchanged.',
        ],
        timeReason: 'Single left-to-right scan without re-sorting -> O(n).',
        spaceReason: 'Output list aside, only constant index/bound variables are used -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Why do we check intervals[i][0] <= e in Phase 2?',
        answer: 'Because Phase 1 already skipped every interval ending strictly before `s`, any remaining interval starting at or before `e` guarantees `[start, end]` overlaps `[s, e]`.',
      },
    ],
  },
  'dsa-llq-01': {
    approaches: {
      optimal: {
        approachProse:
          'Flip each node’s `.next` pointer iteratively using three pointers (`prev`, `curr`, `nxt`) so reversal happens in one pass without allocating a second list.',
        algorithmSteps: [
          'Initialize `prev = null` and `curr = head`.',
          'Before overwriting `curr.next`, save `nxt = curr.next` so the remaining suffix is not lost.',
          'Point `curr.next = prev`, then shift `prev = curr` and `curr = nxt`.',
          'When `curr` becomes `null`, return `prev` as the new head.',
        ],
        timeReason: 'Each node’s pointer is updated exactly once -> O(n).',
        spaceReason: 'Constant three pointer variables (`prev`, `curr`, `nxt`) -> O(1).',
      },
    },
    faqs: [
      {
        question: 'When is iterative reversal safer than recursive reversal?',
        answer: 'Iterative pointer flipping uses `O(1)` space, whereas recursive reversal uses `O(n)` call stack frames and risks stack overflow for `n >= 10^4`.',
      },
    ],
  },
  'dsa-llq-02': {
    approaches: {
      optimal: {
        approachProse:
          'Advance `slow` by 1 step and `fast` by 2 steps. Inside a cycle of length `C`, `fast` closes the relative gap by 1 node per iteration and is guaranteed to meet `slow`.',
        algorithmSteps: [
          'Handle empty list safely and start `slow = head, fast = head`.',
          'Loop while `fast != null && fast.next != null`.',
          'Move `slow = slow.next` and `fast = fast.next.next`.',
          'If `slow == fast`, return `true`; if `fast` reaches `null`, return `false`.',
        ],
        timeReason: 'Once inside the cycle, `fast` catches `slow` in `< C` steps -> O(n).',
        spaceReason: 'No visited HashSet needed; strictly two pointers -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why move fast by 2 steps instead of 3?',
        answer: 'Moving by 2 shrinks the relative gap by `2 - 1 = 1` each step so `fast` cannot jump past `slow` without colliding.',
      },
    ],
  },
  'dsa-llq-07': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain a monotonic decreasing stack of day indices waiting for a warmer temperature. Whenever today’s temperature exceeds the stack top, resolve that waiting day’s wait distance `i - prev`.',
        algorithmSteps: [
          'Initialize `ans = [0] * n` and empty index stack `st`.',
          'For each day `i`, check while `st` is non-empty and `temperatures[i] > temperatures[st.top()]`.',
          'Pop `prev = st.pop()` and set `ans[prev] = i - prev`.',
          'Push `i` onto `st`; unresolved indices naturally keep `0`.',
        ],
        timeReason: 'Each day index is pushed once and popped at most once -> amortized O(n).',
        spaceReason: 'Stack holds at most `n` strictly non-increasing indices -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Should ties (`temperatures[i] == temperatures[st.top()]`) trigger a pop?',
        answer: 'No — the problem requires a strictly warmer day (`>`), so equal temperatures wait together on the stack.',
      },
    ],
  },
  'dsa-rec-02': {
    approaches: {
      optimal: {
        approachProse:
          'Sort `nums` first so duplicate values sit adjacently. At any recursion depth `start`, skip `nums[i]` if `i > start && nums[i] == nums[i - 1]` so duplicate branches are explored once.',
        algorithmSteps: [
          'Sort `nums` in ascending order to group duplicate values.',
          'Record current `path` copy at every entry of `dfs(start)`.',
          'Loop `i` from `start` to `n - 1`; skip if `i > start && nums[i] == nums[i - 1]`.',
          'Append `nums[i]`, recurse `dfs(i + 1)`, and pop on backtrack.',
        ],
        timeReason: 'Up to `2^n` unique subsets, each copied in `O(n)` -> O(n * 2^n).',
        spaceReason: 'Recursion depth + current path buffer -> O(n) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'Why check `i > start` instead of `i > 0`?',
        answer: '`i == start` allows choosing the duplicate inside a deeper child call (`[2, 2]`), while `i > start` blocks starting a sibling duplicate branch at the same level.',
      },
    ],
  },
  'dsa-rec-05': {
    approaches: {
      optimal: {
        approachProse:
          'Sort candidates ascending, skip same-depth duplicates (`i > start && cand[i] == cand[i - 1]`), and break early whenever `cand[i] > rem` because later values are only larger.',
        algorithmSteps: [
          'Sort `candidates` ascending so duplicates cluster and pruning works cleanly.',
          'When `rem == 0`, push copy of `path` to `res`.',
          'Iterate `i = start..n-1`: `break` if `cand[i] > rem`, `continue` if `i > start && cand[i] == cand[i - 1]`.',
          'Recurse with `dfs(i + 1, rem - cand[i])` (strictly `i + 1` since each element is used once).',
        ],
        timeReason: 'Bounded subset search pruned by target sum -> O(2^n) worst-case.',
        spaceReason: 'Recursion stack depth up to `n` -> O(n).',
      },
    },
    faqs: [
      {
        question: 'What differentiates Combination Sum II from Combination Sum I?',
        answer: 'Combination Sum II allows each array element at most once (`dfs(i + 1, ...)`) and requires duplicate skipping on sorted input.',
      },
    ],
  },
  'dsa-heap-01': {
    approaches: {
      optimal: {
        approachProse:
          'Keep a min-heap capped at size `k` as you stream `nums`: whenever size exceeds `k`, evict the smallest item. After scanning all items, the root is the `k`-th largest.',
        algorithmSteps: [
          'Maintain a min-heap `pq` holding up to `k` largest elements seen so far.',
          'Push each `x` from `nums` onto `pq`.',
          'If `pq.size() > k`, pop the minimum element so only the top `k` remain.',
          'Return `pq.peek()` at the end of the array.',
        ],
        timeReason: 'Each of `n` elements takes `O(log k)` heap adjustment -> O(n log k).',
        spaceReason: 'Heap stores at most `k + 1` elements -> O(k).',
      },
    },
    faqs: [
      {
        question: 'When is Quickselect better than a size-k Min-Heap?',
        answer: 'Quickselect achieves `O(n)` average time in-place when mutating the input array is allowed; a size-`k` heap wins for streaming/immutable data.',
      },
    ],
  },
  'dsa-heap-04': {
    approaches: {
      optimal: {
        approachProse:
          'Sort intervals by end time ascending and greedily retain the interval that finishes earliest, leaving maximum timeline room for remaining intervals.',
        algorithmSteps: [
          'Sort intervals by `end` ascending (`iv[1]`).',
          'Keep `prevEnd = intervals[0][1]` and `removals = 0`.',
          'For each subsequent `[start, finish]`: if `start < prevEnd`, overlap forces `removals += 1` (drop the later-ending one).',
          'Otherwise accept it and update `prevEnd = finish`.',
        ],
        timeReason: 'Sorting intervals dominates runtime -> O(n log n).',
        spaceReason: 'Constant scalar trackers (or `O(log n)` sort stack) -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Why sort by end time instead of start time?',
        answer: 'A very long interval starting early can block ten short intervals after it; keeping the earliest-finishing interval is provably optimal via exchange argument.',
      },
    ],
  },
  'dsa-heap-05': {
    approaches: {
      optimal: {
        approachProse:
          'Track `reach`, the farthest index attainable from any prefix position `[0..i]`. Whenever `i > reach`, index `i` is unreachable; otherwise extend `reach = max(reach, i + nums[i])`.',
        algorithmSteps: [
          'Initialize `reach = 0`.',
          'Scan indices `i = 0..n-1`.',
          'If `i > reach`, return `false` immediately because a `0`-barrier blocked progress.',
          'Update `reach = max(reach, i + nums[i])` and return `true` after finishing.',
        ],
        timeReason: 'Single forward scan over `nums` -> O(n).',
        spaceReason: 'Only scalar `reach` is tracked -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why is greedy better than DP here?',
        answer: 'Every reachable prefix forms a contiguous range `[0..reach]`, collapsing quadratic DP transition checks into one scalar maximum.',
      },
    ],
  },
  'dsa-grp-01': {
    approaches: {
      optimal: {
        approachProse:
          'Scan the grid; every unvisited `"1"` launches a flood-fill DFS/BFS that sinks the entire connected land component to `"0"` so it is counted exactly once.',
        algorithmSteps: [
          'Loop over every cell `(r, c)` in the `rows x cols` grid.',
          'When `grid[r][c] == "1"`, increment `islands += 1` and invoke `dfs(r, c)`.',
          'Inside `dfs(r, c)`, stop on out-of-bounds or water (`!= "1"`), else mark `"0"`.',
          'Recurse across 4 cardinal neighbors `(r+1,c), (r-1,c), (r,c+1), (r,c-1)`.',
        ],
        timeReason: 'Each cell is visited once by the scan and once when sunk -> O(R * C).',
        spaceReason: 'DFS stack depth bounded by island size -> O(R * C) worst-case.',
      },
    },
    faqs: [
      {
        question: 'How do we handle read-only grids where mutating input is disallowed?',
        answer: 'Use a parallel `visited[R][C]` boolean matrix or a `Set` of encoded `(r * C + c)` keys instead of overwriting `"1"` with `"0"`.',
      },
    ],
  },
  'dsa-grp-02': {
    approaches: {
      optimal: {
        approachProse:
          'Seed a FIFO queue with ALL initially rotten oranges (`2`) simultaneously so BFS propagates minute-by-minute across adjacent fresh oranges (`1`) in shortest-path waves.',
        algorithmSteps: [
          'Scan grid to enqueue all `(r, c)` holding `2` and count total `fresh` oranges.',
          'While queue is non-empty and `fresh > 0`, process the current level snapshot `len(q)`.',
          'Rot any adjacent fresh neighbor (`grid[nr][nc] = 2`, `fresh--`) and enqueue it; increment `minutes` after each wave.',
          'Return `minutes` if `fresh == 0`, else `-1` (isolated fresh orange remains).',
        ],
        timeReason: 'Multi-source BFS relaxes each grid cell at most once -> O(R * C).',
        spaceReason: 'Queue holds at most all grid cells -> O(R * C).',
      },
    },
    faqs: [
      {
        question: 'Why must all initial rotten oranges enter the queue at step 0?',
        answer: 'Rot spreads concurrently from every rotten source at the same time; running sequential BFS per source would not track simultaneous earliest decay.',
      },
    ],
  },
  'dsa-grp-03': {
    approaches: {
      optimal: {
        approachProse:
          'Capture `orig = image[sr][sc]`. Guard immediately when `orig == color` (to prevent infinite self-recoloring), then DFS/BFS across 4-connected neighbors matching `orig`.',
        algorithmSteps: [
          'Read `orig = image[sr][sc]`; if `orig == color`, return `image` immediately.',
          'In `dfs(r, c)`, stop if out-of-bounds or `image[r][c] != orig`.',
          'Recolor `image[r][c] = color`.',
          'Explore 4 cardinal neighbors `(r±1, c), (r, c±1)`.',
        ],
        timeReason: 'Recolors each pixel in the starting connected component once -> O(R * C).',
        spaceReason: 'Recursion stack bounded by connected component size -> O(R * C).',
      },
    },
    faqs: [
      {
        question: 'What happens if you forget `if orig == color: return image`?',
        answer: 'Neighbors remain equal to `orig` forever, causing infinite recursion / StackOverflowError.',
      },
    ],
  },
  'dsa-grp-04': {
    approaches: {
      optimal: {
        approachProse:
          'Model courses as a directed graph (`prereq -> course`) and run Kahn’s BFS Topological Sort from `indegree == 0` nodes. If every course gets visited (`visited == numCourses`), no cycle exists.',
        algorithmSteps: [
          'Build directed adjacency list `adj[b].push(a)` and compute `indegree[a]++` for each `[a, b]`.',
          'Enqueue all vertices with `indegree == 0` (no prerequisites).',
          'Pop `u`, increment `visited`, and decrement `indegree[v]` for each outgoing `v`; enqueue `v` when `indegree[v] == 0`.',
          'Return `visited == numCourses` (`true` iff acyclic DAG).',
        ],
        timeReason: 'Every vertex and directed edge is processed once -> O(V + E).',
        spaceReason: 'Adjacency list + indegree array + BFS queue -> O(V + E).',
      },
    },
    faqs: [
      {
        question: 'When should you prefer Kahn’s BFS over 3-state DFS cycle detection?',
        answer: 'Kahn’s BFS avoids recursion depth limits and extends directly to Course Schedule II (`dsa-grp-05`) by returning the popped topological order.',
      },
    ],
  },
  'dsa-grp-05': {
    approaches: {
      optimal: {
        approachProse:
          'Extend Kahn’s algorithm by recording each popped `indegree == 0` course into `order[]`. If a cycle blocks some nodes from reaching `indegree == 0`, `order.length < numCourses` so return `[]`.',
        algorithmSteps: [
          'Construct `adj[prereq] -> course` and `indegree[]` array of length `numCourses`.',
          'Seed queue with all courses having `indegree == 0`.',
          'Pop `u`, append `u` to `order`, decrement neighbor indegrees, and push newly unlocked `0`-indegree courses.',
          'Return `order` if `order.length == numCourses`, otherwise return `[]`.',
        ],
        timeReason: 'Processes every node and prerequisite edge linearly -> O(V + E).',
        spaceReason: 'Graph adjacency + indegree + order output -> O(V + E).',
      },
    },
    faqs: [
      {
        question: 'Can multiple valid course orders exist?',
        answer: 'Yes — any topological order respecting prerequisites is valid; using a min-heap instead of a queue yields the lexicographically smallest order.',
      },
    ],
  },
  'dsa-grp-06': {
    approaches: {
      optimal: {
        approachProse:
          'Iterate through all grid cells; at every land cell (`1`), compute `1 + sum(4-direction DFS areas)` while marking visited land cells `0` so each cell is summed once.',
        algorithmSteps: [
          'Track global `best = 0` across all rows and columns.',
          'Whenever `grid[r][c] == 1`, run `area = dfs(r, c)`.',
          'Inside `dfs`, return `0` on out-of-bounds or water (`0`); otherwise set `grid[r][c] = 0` and return `1 + 4-neighbor sum`.',
          'Update `best = max(best, area)`.',
        ],
        timeReason: 'Visits each land cell once -> O(R * C).',
        spaceReason: 'DFS stack depth up to max island size -> O(R * C).',
      },
    },
    faqs: [
      {
        question: 'How does Max Area of Island differ from Number of Islands?',
        answer: 'Number of Islands returns `1` per DFS root component, while Max Area sums subtree sizes (`1 + 4 children`) to find the largest connected component.',
      },
    ],
  },
  'dsa-str-02': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain the running sum of a fixed `k`-element window: each slide adds `nums[i]` and subtracts `nums[i - k]` in `O(1)` instead of re-summing `k` items.',
        algorithmSteps: [
          'Sum the first `k` elements into `cur` and initialize `best = cur`.',
          'Slide `i` from `k` through `n - 1`.',
          'Update `cur += nums[i] - nums[i - k]` and `best = max(best, cur)`.',
          'Return `best / k` as a floating-point average.',
        ],
        timeReason: 'Each index joins once and leaves at most once -> O(n).',
        spaceReason: 'Constant scalar accumulators (`cur`, `best`) -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why track max sum rather than updating float averages inside the loop?',
        answer: 'Keeping exact integer sums avoids repeated floating-point rounding drift and executes a single division at return.',
      },
    ],
  },
  'dsa-str-04': {
    approaches: {
      optimal: {
        approachProse:
          'Any permutation of `s1` inside `s2` is a contiguous window of length `len(s1)` with identical 26-letter frequency counts.',
        algorithmSteps: [
          'If `s1.length > s2.length`, return `false`.',
          'Build `need[26]` for `s1` and `win[26]` for the initial prefix of `s2`.',
          'Slide a fixed window of size `len(s1)` across `s2`, incrementing incoming char and decrementing outgoing char.',
          'Return `true` as soon as `win` equals `need`.',
        ],
        timeReason: 'Linear slide comparing fixed 26-slot frequency vectors -> O(n).',
        spaceReason: 'Two 26-integer frequency arrays -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Can we optimize away the 26-element array comparison on every step?',
        answer: 'Yes: maintain a `matches` counter tracking how many of the 26 characters currently have `win[c] == need[c]`, yielding strict `O(1)` per slide.',
      },
    ],
  },
  'dsa-str-05': {
    approaches: {
      optimal: {
        approachProse:
          'Because all elements are positive, expanding `right` increases the sum monotonically and shrinking `left` strictly decreases it, letting two pointers visit every index at most twice.',
        algorithmSteps: [
          'Initialize `left = 0`, `sum = 0`, and `best = Infinity`.',
          'Add `nums[right]` at each step of the outer loop.',
          'While `sum >= target`, record `best = min(best, right - left + 1)`, subtract `nums[left]`, and advance `left`.',
          'Return `0` if `best` was never updated, otherwise `best`.',
        ],
        timeReason: '`right` and `left` each advance monotonically up to `n` steps -> O(n).',
        spaceReason: 'Constant scalar pointers -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Does this variable sliding window work if nums contains negative numbers?',
        answer: 'No! Negative values break monotonicity when shrinking `left`; you would instead combine prefix sums with a monotonic deque.',
      },
    ],
  },
  'dsa-str-06': {
    approaches: {
      optimal: {
        approachProse:
          'Place inward pointers `l` and `r` at string ends, skip non-alphanumeric noise on both sides, and verify lowercase character equality until pointers cross.',
        algorithmSteps: [
          'Initialize `l = 0` and `r = s.length - 1`.',
          'Advance `l` forward while `s[l]` is not alphanumeric; decrement `r` while `s[r]` is not alphanumeric.',
          'Compare `lower(s[l]) == lower(s[r])`; return `false` on mismatch.',
          'Move `l++`, `r--`; return `true` when `l >= r`.',
        ],
        timeReason: 'Each character is inspected once by `l` or `r` -> O(n).',
        spaceReason: 'No cleaned copy string allocated -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why prefer in-place two pointers over building a filtered string?',
        answer: 'Filtering allocates an `O(n)` copy, whereas inward skipping validates the string strictly in `O(1)` memory.',
      },
    ],
  },
  'dsa-str-07': {
    approaches: {
      optimal: {
        approachProse:
          'Rephrase "flip at most `k` zeros" as "longest subarray containing at most `k` zeros", maintained via a monotonic variable sliding window.',
        algorithmSteps: [
          'Initialize `left = 0`, `zeros = 0`, and `best = 0`.',
          'Advance `right`; if `nums[right] == 0`, increment `zeros`.',
          'While `zeros > k`, decrement `zeros` if `nums[left] == 0` and advance `left`.',
          'Update `best = max(best, right - left + 1)`.',
        ],
        timeReason: 'Single forward pass where `left` moves at most `n` times -> O(n).',
        spaceReason: 'Only counter variables (`left`, `zeros`, `best`) -> O(1).',
      },
    },
    faqs: [
      {
        question: 'When can `while zeros > k` be turned into `if zeros > k`?',
        answer: 'Just like Character Replacement, shifting the window by 1 when invalid preserves `best` length for non-shrinking windows, though `while` is clearer and stays `O(n)`.',
      },
    ],
  },
  'dsa-str-08': {
    approaches: {
      optimal: {
        approachProse:
          'Every palindrome mirrors around one center (`2n - 1` possible odd or even centers). Expanding outward from each center finds the longest substring in `O(1)` space.',
        algorithmSteps: [
          'For every index `i`, run `expand(i, i)` (odd length) and `expand(i, i + 1)` (even length).',
          'While `l >= 0 && r < n && s[l] == s[r]`, update `(bestL, bestR)` whenever `r - l` beats the previous span and widen `l--, r++`.',
          'Return `s[bestL .. bestR + 1]`.',
        ],
        timeReason: '`2n - 1` centers each expand at most `O(n)` steps -> O(n^2) worst-case.',
        spaceReason: 'Strictly index pointers (`bestL`, `bestR`, `l`, `r`) -> O(1) vs `O(n^2)` DP table.',
      },
    },
    faqs: [
      {
        question: 'Why test both `(i, i)` and `(i, i + 1)` centers?',
        answer: 'Odd palindromes like `"aba"` center on a single letter (`i, i`), while even palindromes like `"cbbd"` center between adjacent matching letters (`i, i + 1`).',
      },
    ],
  },
  'dsa-bs-02': {
    approaches: {
      optimal: {
        approachProse:
          'Run two separate binary searches: one continuing left (`r = m - 1`) after hitting `target` to locate the first occurrence, and one continuing right (`l = m + 1`) for the last.',
        algorithmSteps: [
          'Write helper `bound(isFirst)` returning `-1` if `target` is absent.',
          'When `nums[m] == target`, save `ans = m`, then search left (`r = m - 1`) for first or right (`l = m + 1`) for last.',
          'Call `[bound(true), bound(false)]`.',
        ],
        timeReason: 'Two standard binary searches -> O(log n).',
        spaceReason: 'Iterative pointers only -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Can this be solved using a single lowerBound helper?',
        answer: 'Yes: `first = lowerBound(target)`; if valid and `nums[first] == target`, `last = lowerBound(target + 1) - 1`.',
      },
    ],
  },
  'dsa-bs-06': {
    approaches: {
      optimal: {
        approachProse:
          'Shipping days decrease monotonically as ship capacity rises. Binary search capacity between `max(weights)` (must carry heaviest item) and `sum(weights)` (ship everything in 1 day).',
        algorithmSteps: [
          'Set `lo = max(weights)` and `hi = sum(weights)`.',
          'For midpoint `cap`, simulate greedy loading: reset `load = 0` and increment `usedDays` whenever `load + w > cap`.',
          'If `usedDays <= days`, try smaller capacity (`hi = cap`); else raise lower bound (`lo = cap + 1`).',
          'Return `lo`.',
        ],
        timeReason: '`O(log(sum - max))` capacity probes each scanning `n` packages -> O(n log S).',
        spaceReason: 'Constant scalar accumulators -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why cannot `lo` start below `max(weights)`?',
        answer: 'Packages cannot be split across days, so a capacity smaller than the heaviest package can never complete delivery.',
      },
    ],
  },
  'dsa-bs-07': {
    approaches: {
      optimal: {
        approachProse:
          'Since each row starts strictly greater than the previous row ended, flattening `[0 .. rows*cols - 1]` produces one sorted array mapped by `row = mid // cols` and `col = mid % cols`.',
        algorithmSteps: [
          'Initialize `lo = 0` and `hi = rows * cols - 1`.',
          'Compute `mid = (lo + hi) >> 1` and read `val = matrix[mid / cols][mid % cols]`.',
          'Return `true` on match; move `lo = mid + 1` if `val < target` else `hi = mid - 1`.',
          'Return `false` if loop exhausts.',
        ],
        timeReason: 'Single binary search over `R * C` entries -> O(log(R * C)).',
        spaceReason: 'No flattened array is allocated -> O(1).',
      },
    },
    faqs: [
      {
        question: 'How does Search a 2D Matrix II (row/col sorted only) differ?',
        answer: 'When rows are not globally ordered end-to-end, binary search cannot flatten; start at top-right staircase `(0, cols - 1)` in `O(R + C)`.',
      },
    ],
  },
  'dsa-bs-08': {
    approaches: {
      optimal: {
        approachProse:
          'If `nums[mid] > nums[mid + 1]`, you stand on a downward slope so a peak is guaranteed at `<= mid`; otherwise you stand on an upward slope so a peak lies strictly right (`>= mid + 1`).',
        algorithmSteps: [
          'Set `lo = 0, hi = nums.length - 1`.',
          'While `lo < hi`, compute `mid = (lo + hi) >> 1`.',
          'If `nums[mid] > nums[mid + 1]`, set `hi = mid`; else set `lo = mid + 1`.',
          'Return `lo` at convergence.',
        ],
        timeReason: 'Halves search window cleanly using local slope direction -> O(log n).',
        spaceReason: 'Constant index pointers -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Is `mid + 1` safe from out-of-bounds access inside `while lo < hi`?',
        answer: 'Yes: `lo < hi` guarantees `mid < hi <= n - 1`, so `mid + 1` is always a valid index.',
      },
    ],
  },
  'dsa-tree-05': {
    approaches: {
      optimal: {
        approachProse:
          'In post-order DFS, return `node` immediately when it matches `p` or `q`. If both left and right subtrees report non-null matches, the current node is their Lowest Common Ancestor.',
        algorithmSteps: [
          'Decode the level-order tree array into left/right child indices.',
          'Base case: return `null` on empty node, or `node.val` if `node.val == p || node.val == q`.',
          'Recurse `lh = lca(left)` and `rh = lca(right)`.',
          'If both `lh` and `rh` are non-null, return `node.val`; otherwise return whichever branch is non-null.',
        ],
        timeReason: 'Visits each tree node at most once -> O(n).',
        spaceReason: 'DFS stack bounded by tree height `h` -> O(h).',
      },
    },
    faqs: [
      {
        question: 'What if `p` is an ancestor of `q`?',
        answer: 'Returning `p` immediately still works because every node is an ancestor of itself and `q` lies inside `p`’s subtree.',
      },
    ],
  },
  'dsa-tree-06': {
    approaches: {
      optimal: {
        approachProse:
          'Checking `left.val < node.val < right.val` locally is NOT enough (a deep right grandchild could violate root bounds). Pass strict `(lo, hi)` interval bounds recursively down every path.',
        algorithmSteps: [
          'Decode the level-order tree array and launch `dfs(root, -Infinity, +Infinity)`.',
          'Return `true` on null child.',
          'Fail immediately (`return false`) if `val <= lo || val >= hi`.',
          'Recurse left with `(lo, val)` and right with `(val, hi)`.',
        ],
        timeReason: 'Each node checked once against its ancestor range -> O(n).',
        spaceReason: 'Recursion stack up to tree height `h` -> O(h).',
      },
    },
    faqs: [
      {
        question: 'Why must bounds use strict `<` (`lo < val < hi`)?',
        answer: 'Standard BST definitions forbid duplicate keys inside either subtree, requiring `lo < val < hi`.',
      },
    ],
  },
  'dsa-tree-07': {
    approaches: {
      optimal: {
        approachProse:
          'In-order traversal (`Left -> Node -> Right`) visits BST keys in strictly sorted ascending order, allowing early termination as soon as the `k`-th popped node is reached.',
        algorithmSteps: [
          'Maintain an explicit stack and walk down `cur.left` pushing ancestors.',
          'Pop top node `cur` and increment visited `count`.',
          'If `count == k`, return `cur.val` immediately without visiting the remaining tree.',
          'Otherwise step to `cur = cur.right`.',
        ],
        timeReason: 'Stops immediately after `k` smallest nodes -> O(H + k) where `H` is height.',
        spaceReason: 'Explicit stack holds at most tree height `H` ancestors -> O(H).',
      },
    },
    faqs: [
      {
        question: 'How would you answer frequent k-th queries on a mutating BST?',
        answer: 'Store `subtreeSize` at each node to navigate left or right in `O(H)` directly without scanning `k` elements.',
      },
    ],
  },
  'dsa-tree-08': {
    approaches: {
      optimal: {
        approachProse:
          'During left-to-right BFS level order traversal, the rightmost node visible at depth `d` is simply the final node popped in that level batch (`i == levelSize - 1`).',
        algorithmSteps: [
          'Handle empty tree cleanly and seed BFS queue with root.',
          'For each level, snapshot `sz = queue.length`.',
          'Pop `sz` nodes, enqueueing left then right children; when `i == sz - 1`, push `node.val` to output.',
        ],
        timeReason: 'Each node enters and leaves the BFS queue once -> O(n).',
        spaceReason: 'Queue holds at most one level (`<= n / 2`) -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Can Right Side View be written with DFS instead of BFS?',
        answer: 'Yes: traverse `Root -> Right -> Left` and record `node.val` the first time `depth == res.length`.',
      },
    ],
  },
  'dsa-dsu-03': {
    approaches: {
      optimal: {
        approachProse:
          'Standard Dijkstra skips revisiting expensive states that later take fewer stops. Running `k + 1` Bellman-Ford edge relaxation rounds on a frozen `dist` snapshot enforces at most `k` intermediate stops cleanly.',
        algorithmSteps: [
          'Initialize `dist = [INF] * n` with `dist[src] = 0`.',
          'Run `k + 1` outer rounds; copy `nxt = dist[:]` at the start of each round.',
          'For every flight `[u, v, w]`, relax `nxt[v] = min(nxt[v], dist[u] + w)`.',
          'Assign `dist = nxt` and return `-1` if `dist[dst] == INF`, else `dist[dst]`.',
        ],
        timeReason: '`k + 1` rounds relaxing `E` flight edges -> O((k + 1) * E).',
        spaceReason: 'Two length-`n` distance arrays -> O(V).',
      },
    },
    faqs: [
      {
        question: 'Why must you relax against a frozen `dist` copy rather than updating `dist` in place?',
        answer: 'Updating in place within one round lets later edges chain multiple hops during the same iteration, violating the `<= k` stop limit.',
      },
    ],
  },
  'dsa-dp-05': {
    approaches: {
      optimal: {
        approachProse:
          'Each item `(wt[i], val[i])` is either skipped or packed once if `cap >= wt[i]`. Iterating capacity **backward** from `W` down to `wt[i]` compresses the 2D DP table into 1D `dp[cap]` without reusing the same item.',
        algorithmSteps: [
          'Allocate 1D array `dp = [0] * (W + 1)` representing max value per weight budget.',
          'Iterate each item `(weight, value)`.',
          'Sweep `cap` backward from `W` down to `weight`.',
          'Update `dp[cap] = max(dp[cap], value + dp[cap - weight])` and return `dp[W]`.',
        ],
        timeReason: '`N` items times `W` capacities -> O(N * W) pseudo-polynomial time.',
        spaceReason: 'Single 1D array of size `W + 1` -> O(W).',
      },
    },
    faqs: [
      {
        question: 'What happens if you sweep `cap` forward from `weight` to `W` instead of backward?',
        answer: 'Sweeping forward reads updated `dp[cap - weight]` from the current item, turning 0/1 Knapsack into Unbounded Knapsack where items can be picked multiple times.',
      },
    ],
  },
  'dsa-fnd-06': {
    approaches: {
      optimal: {
        approachProse:
          'Subtracting 1 flips the rightmost `1`-bit to `0` and all trailing zeros to `1`, so `n &= (n - 1)` erases strictly one set bit per iteration without scanning zero bits.',
        algorithmSteps: [
          'Initialize `count = 0` and loop while `n != 0`.',
          'Apply `n &= (n - 1)` to clear the least-significant set bit.',
          'Increment `count += 1` per cleared bit and return `count`.',
        ],
        timeReason: 'Runs strictly `O(k)` loop iterations where `k <= 32` is the number of 1-bits -> O(1).',
        spaceReason: 'Single bit-counter variable -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why does `n & (n - 1)` clear ONLY the lowest set bit?',
        answer: 'Bits strictly left of the lowest `1` match in `n` and `n - 1` (preserving them under `&`), while the lowest `1` and its trailing zeros invert so `&` clears them.',
      },
    ],
  },
  'dsa-fnd-07': {
    approaches: {
      optimal: {
        approachProse:
          'Every positive power of two (`1, 2, 4, 8, ...`) has strictly one `1`-bit in binary. Clearing its lowest set bit yields `0`, whereas non-powers leave remaining `1`-bits.',
        algorithmSteps: [
          'Guard `n <= 0` immediately (`0` and negative integers cannot be powers of 2).',
          'Compute `n & (n - 1)` to strip the single lowest set `1`-bit.',
          'Return `true` iff the masked result equals `0` (indicating zero remaining `1`-bits).',
        ],
        timeReason: 'Single bitwise subtraction and AND check -> O(1).',
        spaceReason: 'Zero allocations -> O(1).',
      },
    },
    faqs: [
      {
        question: 'What happens if you omit the `n > 0` guard for `n = 0`?',
        answer: 'For `n = 0`, `0 & -1 == 0`, which would falsely return `true` without the `n > 0` check.',
      },
    ],
  },
  'dsa-fnd-08': {
    approaches: {
      optimal: {
        approachProse:
          'Instead of recomputing overlapping subproblems in `O(2^n)` recursion, track only the two previous Fibonacci states `(a, b)` bottom-up.',
        algorithmSteps: [
          'Return `n` directly when `n <= 1`.',
          'Initialize `a = 0, b = 1` for `F(0), F(1)`.',
          'For `i` from `2` to `n`, advance `(a, b) = (b, a + b)` and return `b`.',
        ],
        timeReason: 'Single bottom-up loop over `n - 1` steps -> O(n).',
        spaceReason: 'Two rolling scalar integers -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why is naive recursion `fib(n-1) + fib(n-2)` exponential?',
        answer: 'Each call branches twice without memoization, evaluating `fib(2)` and `fib(3)` exponentially many redundant times (`O(1.618^n)`).',
      },
    ],
  },
  'dsa-fnd-09': {
    approaches: {
      optimal: {
        approachProse:
          'Any common divisor of `(a, b)` also divides `a % b`. Replacing `(a, b)` with `(b, a % b)` shrinks the remainder exponentially until `b == 0`.',
        algorithmSteps: [
          'Normalize `(a, b)` to non-negative integers.',
          'While `b != 0`, set `(a, b) = (b, a % b)`.',
          'Return `a` when `b` reaches `0`.',
        ],
        timeReason: 'Remainder halves at least every two steps (Lamé’s theorem) -> O(log(min(a, b))).',
        spaceReason: 'Iterative modulo loop uses constant variables -> O(1).',
      },
    },
    faqs: [
      {
        question: 'What does `gcd(a, 0)` return?',
        answer: 'Every integer divides `0`, so the greatest divisor dividing both `a` and `0` is `|a|`.',
      },
    ],
  },
  'dsa-arr-05': {
    approaches: {
      optimal: {
        approachProse:
          'Start with widest container `[0..n-1]`. Water height is bottlenecked by `min(height[l], height[r])`, so advancing the taller side can never increase area while width shrinks — always step the shorter side inward.',
        algorithmSteps: [
          'Initialize `l = 0, r = n - 1, best = 0`.',
          'Compute `area = min(height[l], height[r]) * (r - l)` and update `best`.',
          'Move whichever boundary is shorter (`l++` if `height[l] < height[r]`, else `r--`).',
          'Stop when `l >= r` and return `best`.',
        ],
        timeReason: 'Each pointer advances at most `n` total steps -> O(n).',
        spaceReason: 'Only two inward pointers and `best` -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Is moving either side safe when `height[l] == height[r]`?',
        answer: 'Yes: neither `l` nor `r` can form a strictly taller container at smaller width, so any strictly larger future area requires BOTH indices inside `(l, r)`.',
      },
    ],
  },
  'dsa-arr-07': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain a `write` pointer marking the front partition of compacted non-zeros. Each non-zero seen by `read` swaps into `write` and increments `write`, pushing zeros automatically right without breaking order.',
        algorithmSteps: [
          'Initialize slow pointer `write = 0`.',
          'Scan `read = 0..n-1`: whenever `nums[read] != 0`, swap `nums[write]` with `nums[read]` and increment `write`.',
          'Return `nums` after finishing.',
        ],
        timeReason: 'Single forward scan performing at most one swap per element -> O(n).',
        spaceReason: 'Mutates array in-place using two index integers -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why does swapping work better than compacting first then zero-filling when few non-zeros exist?',
        answer: 'A swap-only snowball loop executes minimal writes when arrays contain mostly zeros.',
      },
    ],
  },
  'dsa-arr-09': {
    approaches: {
      optimal: {
        approachProse:
          'Every output `ans[i]` equals `(product of nums[0..i-1]) * (product of nums[i+1..n-1])`. Compute left prefix products into `ans[]` on a forward sweep, then multiply running right `suffix` on a backward sweep.',
        algorithmSteps: [
          'Initialize `ans = [1] * n` and `prefix = 1`.',
          'Left-to-right: set `ans[i] = prefix`, then `prefix *= nums[i]`.',
          'Right-to-left with `suffix = 1`: multiply `ans[i] *= suffix`, then `suffix *= nums[i]`.',
          'Return `ans` without ever using division.',
        ],
        timeReason: 'Two disjoint linear passes over `n` elements -> O(n).',
        spaceReason: 'Uses output array directly + scalar `prefix`/`suffix` -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Why avoid dividing total product by `nums[i]`?',
        answer: 'Zero elements break division (`0/0` or multiple zeros), whereas prefix × suffix handles any number of zeros naturally.',
      },
    ],
  },
  'dsa-arr-10': {
    approaches: {
      optimal: {
        approachProse:
          'Reversing the full array places the last `k % n` elements at the front in reversed order; reversing `[0..k-1]` and `[k..n-1]` restores exact order in `O(1)` space.',
        algorithmSteps: [
          'Normalize `k = k % n` (handle `n == 0`).',
          'Reverse entire array `[0 .. n - 1]`.',
          'Reverse prefix `[0 .. k - 1]` and suffix `[k .. n - 1]`.',
        ],
        timeReason: 'Each element moves at most twice across the 3 reversals -> O(n).',
        spaceReason: 'In-place two-pointer swaps -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why is `k %= n` critical before reversing?',
        answer: 'Rotating by `n` yields the same array, and if `k >= n` slicing without modulo causes out-of-bounds indices.',
      },
    ],
  },
  'dsa-dp-06': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain `tails[len]`, the smallest possible ending element of an increasing subsequence of length `len + 1`. Because `tails` stays strictly sorted, `lower_bound` places each `x` in `O(log n)`.',
        algorithmSteps: [
          'Initialize empty `tails = []`.',
          'For each `x` in `nums`, binary-search the leftmost index `idx` where `tails[idx] >= x`.',
          'If `idx == tails.length`, append `x`; otherwise replace `tails[idx] = x` to keep future extension easier.',
          'Return `tails.length`.',
        ],
        timeReason: '`n` elements each binary-searched in `tails` -> O(n log n).',
        spaceReason: 'Auxiliary `tails` list up to length `n` -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Does `tails` itself contain a valid LIS at the end?',
        answer: 'Not necessarily — overwriting earlier indices preserves optimal `length` by keeping minimal tail ceilings, though reconstructing the actual sequence requires parent pointers.',
      },
    ],
  },
  'dsa-dp-07': {
    approaches: {
      optimal: {
        approachProse:
          'Compare characters `text1[i]` and `text2[j]`: if they match, extend the diagonal `1 + dp[j]`; otherwise take the best prefix from dropping either character (`max(dp[j+1], nxt[j])`).',
        algorithmSteps: [
          'Maintain rolling 1D array `dp` of size `n + 1` initialized to `0`.',
          'For each row `i` in `text1`, allocate `nxt = [0] * (n + 1)`.',
          'If `text1[i] == text2[j]`, set `nxt[j + 1] = 1 + dp[j]`, else `max(dp[j + 1], nxt[j])`.',
          'Swap `dp = nxt` after each row and return `dp[n]`.',
        ],
        timeReason: 'Fills `m * n` DP cells -> O(m * n).',
        spaceReason: 'Rolling two rows compresses `O(m * n)` space to `O(min(m, n))`.',
      },
    },
    faqs: [
      {
        question: 'How does LCS differ from Longest Common Substring?',
        answer: 'Substring requires contiguous characters so mismatches reset `dp` to `0`, whereas subsequence carries forward `max(top, left)`.',
      },
    ],
  },
  'dsa-dp-08': {
    approaches: {
      optimal: {
        approachProse:
          'With only right and down moves, every cell `(r, c)` is reachable via `dp[r-1][c] + dp[r][c-1]`. Collapsing to a 1D row updates `dp[c] += dp[c - 1]` left-to-right.',
        algorithmSteps: [
          'Seed `dp = [1] * n` representing the top row (1 path rightwards).',
          'Repeat for `r = 1..m-1`: scan `c = 1..n-1` adding left neighbor `dp[c] += dp[c - 1]`.',
          'Return `dp[n - 1]`.',
        ],
        timeReason: 'Iterates `m * n` grid cells -> O(m * n).',
        spaceReason: 'Single 1D column buffer -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Is there an O(min(m, n)) combinatorics formula?',
        answer: 'Yes: any path chooses `m - 1` down moves among `m + n - 2` total steps -> `C(m + n - 2, m - 1)`.',
      },
    ],
  },
  'dsa-dp-09': {
    approaches: {
      optimal: {
        approachProse:
          'Minimum cumulative cost reaching cell `(r, c)` equals `grid[r][c] + min(cost from above, cost from left)`. Updating a 1D row `dp[c]` computes this cleanly without mutating the input matrix.',
        algorithmSteps: [
          'Seed first row prefix sums in `dp[0..cols-1]`.',
          'For each subsequent row `r`, update `dp[0] += grid[r][0]` (only down moves along col 0).',
          'For `c = 1..cols-1`, set `dp[c] = grid[r][c] + min(dp[c], dp[c - 1])`.',
          'Return `dp[cols - 1]`.',
        ],
        timeReason: 'Single pass across every grid cell -> O(R * C).',
        spaceReason: 'One 1D row vector -> O(C).',
      },
    },
    faqs: [
      {
        question: 'When would you need Dijkstra instead of Grid DP here?',
        answer: 'If movement allowed 4 directions (up/left in addition to down/right), cycles break DAG DP ordering and require Dijkstra (`dsa-dsu-04`).',
      },
    ],
  },
  'dsa-dp-10': {
    approaches: {
      optimal: {
        approachProse:
          'Let `dp[i]` mean prefix `s[0..i-1]` segments cleanly into dictionary words. `dp[i]` becomes `true` iff any earlier `dp[j]` is `true` and `s[j..i-1]` exists in `wordSet`.',
        algorithmSteps: [
          'Store `wordDict` in a HashSet for `O(L)` substring lookups.',
          'Initialize `dp = [false] * (n + 1)` with empty-prefix `dp[0] = true`.',
          'For each end index `i = 1..n`, check splits `j` where `dp[j]` is true and `s[j..i)` is in `words`.',
          'Return `dp[n]`.',
        ],
        timeReason: 'Up to `O(n^2)` substring splits bounded cleanly by `maxWordLen` -> O(n * L).',
        spaceReason: 'Boolean DP table + dictionary HashSet -> O(n + W).',
      },
    },
    faqs: [
      {
        question: 'Why skip splits longer than the longest word in `wordDict`?',
        answer: 'Bounding `j >= i - maxWordLen` prevents pointless long-slice hashing when words are short (`<= 20` chars).',
      },
    ],
  },
  'dsa-adv-05': {
    approaches: {
      optimal: {
        approachProse:
          'Shrink four boundary walls (`top`, `bottom`, `left`, `right`) clockwise layer by layer, guarding bottom/left sweeps with `top <= bottom` and `left <= right` to avoid double-reading thin `1 x N` or `N x 1` strips.',
        algorithmSteps: [
          'Initialize `top = 0, bottom = rows - 1, left = 0, right = cols - 1`.',
          'Sweep `left..right` along `top`, then `top++`; sweep `top..bottom` along `right`, then `right--`.',
          'If `top <= bottom`, sweep `right..left` along `bottom` and `bottom--`.',
          'If `left <= right`, sweep `bottom..top` along `left` and `left++`.',
        ],
        timeReason: 'Every matrix entry is appended once -> O(R * C).',
        spaceReason: 'Only four boundary integers besides output -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Why are `if top <= bottom` and `if left <= right` needed mid-loop?',
        answer: 'On non-square `3 x 1` or `1 x 4` matrices, incrementing `top` or decrementing `right` crosses boundaries mid-iteration, which would duplicate the same row/column backwards.',
      },
    ],
  },
  'dsa-adv-06': {
    approaches: {
      optimal: {
        approachProse:
          'A 90-degree clockwise rotation maps `(r, c) -> (c, n - 1 - r)`, which factors cleanly into two in-place matrix operations: transpose across the main diagonal, then reverse every row horizontally.',
        algorithmSteps: [
          'Loop `r = 0..n-1` and `c = r + 1..n-1` swapping `matrix[r][c]` with `matrix[c][r]`.',
          'Reverse every row left-to-right.',
          'Return rotated `matrix`.',
        ],
        timeReason: 'Touches each cell twice (transpose + row reverse) -> O(N^2).',
        spaceReason: 'Purely in-place element swaps -> O(1).',
      },
    },
    faqs: [
      {
        question: 'How would you rotate 90 degrees counter-clockwise instead?',
        answer: 'Either reverse each row first and then transpose, or transpose first and reverse each column vertically.',
      },
    ],
  },
  'dsa-adv-07': {
    approaches: {
      optimal: {
        approachProse:
          'Use row `0` and column `0` of the matrix itself as `O(1)` zero-flag markers for interior cells `(1..rows-1, 1..cols-1)`, backed by two booleans `row0` and `col0` for the outer border.',
        algorithmSteps: [
          'Scan row `0` and col `0` separately into booleans `row0` and `col0`.',
          'Scan interior `(r >= 1, c >= 1)`: if `matrix[r][c] == 0`, mark `matrix[r][0] = 0` and `matrix[0][c] = 0`.',
          'Second pass over interior cells: zero `matrix[r][c]` if either header marker is `0`.',
          'Finally zero row `0` if `row0` is true and col `0` if `col0` is true.',
        ],
        timeReason: 'Fixed passes over matrix cells -> O(R * C).',
        spaceReason: 'Markers live inside first row/col + 2 booleans -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why must row `0` and column `0` be zeroed LAST?',
        answer: 'Zeroing row `0` or col `0` before the interior pass destroys all column/row marker bits before interior cells read them.',
      },
    ],
  },
  'dsa-llq-06': {
    approaches: {
      optimal: {
        approachProse:
          'Store `(value, minSoFar)` together in every pushed stack frame so popping immediately restores the previous running minimum in `O(1)` without scanning.',
        algorithmSteps: [
          'On `push(v)`: compute `curMin = st.empty() ? v : min(v, st.top().min)`.',
          'Push `(v, curMin)` onto stack.',
          'On `pop()`, pop top tuple; on `top()`, read `.val`; on `getMin()`, read `.min`.',
        ],
        timeReason: 'Every stack method runs in strict `O(1)` worst-case time.',
        spaceReason: 'Paired min value adds `O(n)` overhead aligned 1:1 with pushed elements.',
      },
    },
    faqs: [
      {
        question: 'How can extra space be trimmed slightly when values repeat rarely?',
        answer: 'Keep a secondary min-only stack and push onto it only when `v <= minStack.top()`, popping when `pop() == minStack.top()`.',
      },
    ],
  },
  'dsa-llq-08': {
    approaches: {
      optimal: {
        approachProse:
          'Push integer operands onto an operand stack. When an operator arrives, pop the right operand `b` first and left operand `a` second (`a op b`), truncating division toward zero.',
        algorithmSteps: [
          'Initialize empty numeric stack.',
          'Scan tokens: push numbers directly.',
          'For operators `+ - * /`, pop `b = pop()` then `a = pop()`, apply `a op b` (with `trunc(a / b)` for division), and push result.',
          'Return remaining single element on stack.',
        ],
        timeReason: 'Single linear pass over `n` tokens -> O(n).',
        spaceReason: 'Stack holds at most `(n + 1) / 2` operands -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Why does `-13 / 5` fail in Python `//`?',
        answer: 'Python floor-divides `-13 // 5 == -3`, whereas Reverse Polish Notation specifies truncation toward zero (`int(-13 / 5) == -2`).',
      },
    ],
  },
  'dsa-llq-09': {
    approaches: {
      optimal: {
        approachProse:
          'Move `slow` 1 node per step while `fast` advances 2 nodes per step. When `fast` reaches the tail, `slow` lands at the exact middle (or second middle for even lengths).',
        algorithmSteps: [
          'Initialize `slow = head, fast = head`.',
          'Advance `slow += 1`, `fast += 2` while `fast` and `fast.next` are valid.',
          'Return suffix starting from `slow`.',
        ],
        timeReason: 'Single half-length traversal -> O(n).',
        spaceReason: 'Strictly two index pointers -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Does `fast` stop differently when finding the FIRST middle for merge sort split?',
        answer: 'Yes: for even lengths, checking `fast.next != null && fast.next.next != null` stops `slow` on the first middle.',
      },
    ],
  },
  'dsa-llq-10': {
    approaches: {
      optimal: {
        approachProse:
          'Buffer incoming pushes in `inStack` and lazily reverse into `outStack` ONLY when `outStack` becomes empty. Each element flips between stacks at most once, giving amortized `O(1)` per queue op.',
        algorithmSteps: [
          'On `push(x)`: append `x` to `inStack`.',
          'Write helper `move()`: if `outStack` is empty, pop all elements from `inStack` onto `outStack`.',
          'On `peek()` / `pop()`: invoke `move()`, then inspect/pop top of `outStack`.',
        ],
        timeReason: 'Each element transfers from `inStack` to `outStack` once -> amortized O(1) per call.',
        spaceReason: 'Two stacks store `n` active queue elements -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Why must `move()` check `if outStack is empty` first?',
        answer: 'Pouring new items onto a non-empty `outStack` buries older items underneath newer ones and breaks FIFO ordering.',
      },
    ],
  },
  'dsa-rec-06': {
    approaches: {
      optimal: {
        approachProse:
          'Build strings of length `2n` by tracking `open` and `close` counts: add `(` while `open < n`, and add `)` only while `close < open` so prefixes never turn invalid.',
        algorithmSteps: [
          'Start `dfs(open = 0, close = 0, path = [])`.',
          'Base case: when `path.length == 2 * n`, append joined string to `res`.',
          'Branch 1: if `open < n`, append `(`, recurse `(open + 1, close)`, pop.',
          'Branch 2: if `close < open`, append `)`, recurse `(open, close + 1)`, pop.',
        ],
        timeReason: 'Generates only valid Catalan sequences (`C_n ~ 4^n / (n^(3/2))`) without invalid pruning waste.',
        spaceReason: 'Recursion depth `2n` -> O(n) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'Why is `close < open` sufficient to guarantee validity?',
        answer: 'Because every `)` immediately pairs with an unmatched prior `(`, the running balance `open - close` never goes negative.',
      },
    ],
  },
  'dsa-rec-07': {
    approaches: {
      optimal: {
        approachProse:
          'Map each digit `2..9` to its keypad string and backtrack character-by-character across `digits[idx]`, emitting a complete string when `idx == digits.length`.',
        algorithmSteps: [
          'Return `[]` immediately if `digits` is empty.',
          'Recurse `dfs(idx)`: when `idx == digits.length`, push joined `path`.',
          'Loop over mapped keypad letters for `digits[idx]`, append, recurse `idx + 1`, and pop.',
        ],
        timeReason: 'Up to `4^N` combinations of length `N` -> O(N * 4^N).',
        spaceReason: 'Recursion call stack of depth `N` -> O(N).',
      },
    },
    faqs: [
      {
        question: 'What happens without the empty `digits` guard?',
        answer: 'Base case `idx == 0` would trigger immediately and return `[""]` instead of `[]`.',
      },
    ],
  },
  'dsa-rec-08': {
    approaches: {
      optimal: {
        approachProse:
          'Launch 4-way DFS from every grid cell matching `word[0]`, temporarily stamping `board[r][c] = "#"` to forbid reusing a cell along the active path and restoring it on backtrack.',
        algorithmSteps: [
          'Iterate all `(r, c)` grid cells calling `dfs(r, c, 0)`.',
          'Return `true` when `idx == word.length`.',
          'Return `false` if out-of-bounds or `board[r][c] != word[idx]`.',
          'Save cell char, mark `#`, recurse 4 neighbors (`idx + 1`), then restore original character.',
        ],
        timeReason: 'Each cell checks up to `3^L` non-backtracking branches -> O(R * C * 3^L).',
        spaceReason: 'Recursion depth bounded by word length `L` -> O(L).',
      },
    },
    faqs: [
      {
        question: 'Why must you restore `board[r][c] = saved` after DFS returns?',
        answer: 'A cell visited during an unsuccessful path might still be needed cleanly by another valid branch.',
      },
    ],
  },
  'dsa-tree-09': {
    approaches: {
      optimal: {
        approachProse:
          'Compute subtree height bottom-up in one post-order traversal returning sentinel `-1` immediately whenever a child is unbalanced or `|lh - rh| > 1`, avoiding `O(n^2)` top-down height recalculation.',
        algorithmSteps: [
          'Return `0` on null child.',
          'Compute `lh = height(left)`; return `-1` immediately if `lh == -1`.',
          'Compute `rh = height(right)`; return `-1` if `rh == -1 || abs(lh - rh) > 1`.',
          'Otherwise return `1 + max(lh, rh)`; root is balanced iff `height(root) != -1`.',
        ],
        timeReason: 'Single bottom-up post-order pass visits each node once -> O(n).',
        spaceReason: 'Call stack height -> O(h).',
      },
    },
    faqs: [
      {
        question: 'Why is top-down recursion checking `abs(h(left) - h(right)) <= 1 && isBalanced(left) && isBalanced(right)` slower?',
        answer: 'Top-down recomputes subtree heights repeatedly on skewed trees, degrading to `O(n^2)` time vs `O(n)` bottom-up.',
      },
    ],
  },
  'dsa-tree-10': {
    approaches: {
      optimal: {
        approachProse:
          'Two subtrees are mirror reflections iff their root values match, `a.left` mirrors `b.right`, and `a.right` mirrors `b.left`.',
        algorithmSteps: [
          'Define recursive `mirror(a, b)` starting at `(root.left, root.right)`.',
          'If both `a` and `b` are null, return `true`.',
          'If one is null or `val(a) != val(b)`, return `false`.',
          'Return `mirror(a.left, b.right) && mirror(a.right, b.left)`.',
        ],
        timeReason: 'Visits every symmetric node pair once -> O(n).',
        spaceReason: 'Recursion depth up to tree height `h` -> O(h).',
      },
    },
    faqs: [
      {
        question: 'Why test outer `(a.left, b.right)` and inner `(a.right, b.left)` pairs?',
        answer: 'Reflection across the vertical axis swaps left and right children at every depth symmetrically.',
      },
    ],
  },
  'dsa-heap-06': {
    approaches: {
      optimal: {
        approachProse:
          'Think of each jump as a BFS level `[prevEnd + 1 .. curEnd]`. Track `farthest` reachable from inside the current jump window; each time `i == curEnd`, commit one jump and extend `curEnd = farthest`.',
        algorithmSteps: [
          'Initialize `jumps = 0, curEnd = 0, farthest = 0`.',
          'Loop `i` from `0` to `n - 2` (never jump after reaching last index).',
          'Update `farthest = max(farthest, i + nums[i])`.',
          'When `i == curEnd`, increment `jumps++` and set `curEnd = farthest`.',
        ],
        timeReason: 'Single forward pass over `nums` -> O(n).',
        spaceReason: 'Three integer variables (`jumps`, `curEnd`, `farthest`) -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why stop the loop at `len(nums) - 2` instead of `len(nums) - 1`?',
        answer: 'If `curEnd` already reaches the last index `n - 1`, processing `i == n - 1` would wrongly trigger one unnecessary extra jump.',
      },
    ],
  },
  'dsa-heap-09': {
    approaches: {
      optimal: {
        approachProse:
          'Repeatedly pop the two heaviest stones `y >= x` from a max-heap and push back `y - x` whenever `y != x` until at most one stone survives.',
        algorithmSteps: [
          'Heapify `stones` into a max-heap.',
          'While heap size `> 1`, pop largest `y` then second largest `x`.',
          'If `y != x`, push remainder `y - x` back onto heap.',
          'Return last stone weight or `0` if empty.',
        ],
        timeReason: 'Each smash removes 1 or 2 stones using `O(log n)` heap ops -> O(n log n).',
        spaceReason: 'Max-heap storage for `n` weights -> O(n).',
      },
    },
    faqs: [
      {
        question: 'How do you simulate a max-heap in Python `heapq`?',
        answer: 'Store negated stone weights `-s` so Python’s min-heap pops the largest positive weight cleanly.',
      },
    ],
  },
  'dsa-heap-10': {
    approaches: {
      optimal: {
        approachProse:
          'If `sum(gas) < sum(cost)`, no round trip can ever succeed. Otherwise, whenever running `tank < 0` at station `i`, no index in `[start..i]` can complete the leg past `i`, so greedily reset `start = i + 1` and `tank = 0`.',
        algorithmSteps: [
          'Maintain `total = 0`, `tank = 0`, and candidate `start = 0`.',
          'At each station `i`, add `diff = gas[i] - cost[i]` to both `total` and `tank`.',
          'If `tank < 0`, reset `start = i + 1` and `tank = 0`.',
          'Return `start` if `total >= 0`, else `-1`.',
        ],
        timeReason: 'One linear pass over `n` stations -> O(n).',
        spaceReason: 'Constant scalar accumulators -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why don’t we need to wrap around to simulate from `start` back to `start - 1`?',
        answer: 'Since `total >= 0`, total surplus from `[start..n-1]` guarantees covering any net deficit from `[0..start-1]`.',
      },
    ],
  },
  'dsa-dsu-04': {
    approaches: {
      optimal: {
        approachProse:
          'Treat maximum height step along a path as path cost: `nextEffort = max(curEffort, |h[nr][nc] - h[r][c]|)`. Minimax Dijkstra settles `(rows - 1, cols - 1)` at the smallest possible bottleneck effort.',
        algorithmSteps: [
          'Initialize `dist[r][c] = INF` with `dist[0][0] = 0` and push `(0, 0, 0)` to min-heap.',
          'Pop `(eff, r, c)`; return `eff` immediately upon reaching `(rows - 1, cols - 1)`.',
          'Relax 4 neighbors with `nxt = max(eff, |heights[nr][nc] - heights[r][c]|)` and push if strictly smaller.',
        ],
        timeReason: 'Dijkstra relaxes `4 * R * C` grid edges -> O(R * C * log(R * C)).',
        spaceReason: 'Distance matrix + heap up to `O(R * C)`.',
      },
    },
    faqs: [
      {
        question: 'Why does standard BFS fail on Minimum Effort Path?',
        answer: 'Standard BFS minimizes edge count, whereas here a longer detour with flat terrain beats a short hop over a steep cliff.',
      },
    ],
  },
  'dsa-dsu-05': {
    approaches: {
      optimal: {
        approachProse:
          'In a complete graph of `n` points (`n <= 1000`), `O(n^2)` Prim’s MST without an edge list avoids allocating `n^2` edge tuples by scanning `minDist[v]` across unvisited points each round.',
        algorithmSteps: [
          'Track `minDist[i] = INF` (`minDist[0] = 0`) and `used[i] = false`.',
          'Repeat `n` times: pick unvisited `u` with minimal `minDist[u]`, mark `used[u] = true`, add `minDist[u]` to `total`.',
          'Relax every unvisited `v` with Manhattan distance `|x_u - x_v| + |y_u - y_v|`.',
        ],
        timeReason: '`n` iterations scanning `n` nodes -> O(n^2) optimal for dense `K_n` graphs.',
        spaceReason: 'Only two length-`n` arrays -> O(n) vs `O(n^2)` Kruskal edge list.',
      },
    },
    faqs: [
      {
        question: 'When does `O(n^2)` Prim beat Kruskal here?',
        answer: 'Because every pair of points has an implicit edge (`E = n^2 / 2`), sorting `O(n^2)` edges costs `O(n^2 log n)` time and `O(n^2)` RAM, whereas Prim runs in `O(n^2)` time and `O(n)` RAM.',
      },
    ],
  },
  'dsa-dsu-09': {
    approaches: {
      optimal: {
        approachProse:
          'Process all `"=="` equations first to merge equivalent letters (`a..z`) into connected components via DSU, then verify every `"!="` equation connects two DIFFERENT roots.',
        algorithmSteps: [
          'Initialize 26-letter Union-Find array `parent[0..25]`.',
          'First pass: for every `"a==b"`, union `find(a)` with `find(b)`.',
          'Second pass: for every `"a!=b"`, return `false` immediately if `find(a) == find(b)`.',
          'Return `true` if zero contradictions occur.',
        ],
        timeReason: 'Two passes over `N` equations with constant `alpha(26)` DSU -> O(N).',
        spaceReason: 'Fixed 26-element parent array -> O(1).',
      },
    },
    faqs: [
      {
        question: 'What if an equation is `"a!=a"`?',
        answer: 'Since `find("a") == find("a")`, pass 2 catches `"a!=a"` and returns `false` automatically.',
      },
    ],
  },
  'dsa-adv-08': {
    approaches: {
      optimal: {
        approachProse:
          'Sort meeting intervals by start time (or sort `starts[]` and `ends[]` independently). Every new meeting consumes a room unless the earliest ending meeting has already finished (`start >= earliestEnd`).',
        algorithmSteps: [
          'Separate and sort `starts[]` and `ends[]` ascending (or sort by start + min-heap of ends).',
          'Sweep each `starts[i]`: if `starts[i] < ends[endPtr]`, allocate a new room (`rooms++`).',
          'Otherwise reuse the freed room by advancing `endPtr++`.',
        ],
        timeReason: 'Sorting start and end arrays dominates -> O(n log n).',
        spaceReason: 'Two length-`n` sorted arrays -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Is `[0, 10]` followed by `[10, 20]` allowed in ONE room?',
        answer: 'Yes: checking strict `starts[i] < ends[endPtr]` treats touching boundary `10` as non-overlapping and reuses the same room.',
      },
    ],
  },
  'dsa-fnd-10': {
    approaches: {
      optimal: {
        approachProse:
          'Two strings are anagrams iff sorting their characters (or building a 26-letter frequency signature) produces the same canonical key. Group original strings inside a HashMap keyed by this signature.',
        algorithmSteps: [
          'Create HashMap `groups: canonicalKey -> string[]`.',
          'For each word `w`, compute sorted key `sort(w)` (or 26-count tuple).',
          'Append `w` to `groups[key]`, then collect and sort groups cleanly.',
        ],
        timeReason: 'Sorting `N` strings of average length `K` -> O(N * K log K) (or O(N * K) with 26-count key).',
        spaceReason: 'HashMap stores all `N` strings -> O(N * K).',
      },
    },
    faqs: [
      {
        question: 'When should you prefer a 26-element count tuple over sorting characters?',
        answer: 'When strings are long (`K > 50`) and strictly lowercase `[a-z]`, counting avoids the `O(K log K)` character sort.',
      },
    ],
  },
  'dsa-str-09': {
    approaches: {
      optimal: {
        approachProse:
          'Picking from at most 2 fruit types along a contiguous row is literally Longest Subarray With At Most 2 Distinct Values, solved with a variable sliding window + HashMap.',
        algorithmSteps: [
          'Track `freq` map of fruit types inside active window `[left..right]`.',
          'Add `fruits[right]` to `freq`.',
          'While `freq.size() > 2`, decrement `fruits[left]` (deleting at 0) and advance `left++`.',
          'Update `best = max(best, right - left + 1)`.',
        ],
        timeReason: 'Each tree enters at `right` and exits at `left` at most once -> O(n).',
        spaceReason: 'Map holds at most 3 distinct fruit IDs -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why delete a fruit key when its window frequency hits 0?',
        answer: 'Otherwise `len(freq)` still counts the departed fruit type and shrinks the window too far.',
      },
    ],
  },
  'dsa-str-10': {
    approaches: {
      optimal: {
        approachProse:
          'Assume `prefix = strs[0]` and trim its trailing character while any subsequent string fails `s.startsWith(prefix)`, returning immediately if `prefix` shrinks to empty.',
        algorithmSteps: [
          'Seed `prefix = strs[0]`.',
          'For each remaining string `s`, while `!s.startsWith(prefix)` chop the last character of `prefix`.',
          'Return `""` early if `prefix` empties; otherwise return `prefix` after the loop.',
        ],
        timeReason: 'Compares at most total character count `S` across all strings -> O(S).',
        spaceReason: 'Modifies `prefix` reference only -> O(1) extra space.',
      },
    },
    faqs: [
      {
        question: 'Is horizontal shrinking faster than sorting `strs` and comparing first vs last?',
        answer: 'Both work well, but horizontal shrinking stops early as soon as `prefix` hits `""` in `O(S)` without `O(N log N)` sorting.',
      },
    ],
  },
  'dsa-bs-09': {
    approaches: {
      optimal: {
        approachProse:
          'Since `k^2` increases monotonically for `k >= 0`, binary search `[1 .. x // 2]` for the largest integer `mid` satisfying `mid * mid <= x`.',
        algorithmSteps: [
          'Handle `x < 2` directly returning `x`.',
          'Set `lo = 1, hi = x // 2, ans = 1`.',
          'While `lo <= hi`: test `mid * mid` against `x`; record `ans = mid` and search right when `mid * mid < x`, else shrink `hi = mid - 1`.',
        ],
        timeReason: 'Binary search halves `[1..x/2]` -> O(log x).',
        spaceReason: 'Constant scalar bounds (`lo`, `hi`, `ans`) -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why use `long` / 64-bit multiplication in C++ and Java?',
        answer: 'For `x = 2^31 - 1`, `mid ~ 10^9` overflows 32-bit `int * int`; 64-bit `long long` (or `mid <= x / mid`) prevents signed overflow.',
      },
    ],
  },
  'dsa-bs-10': {
    approaches: {
      optimal: {
        approachProse:
          'Before the unique element, pairs start at even indices `(even, odd)`; after it, alignment shifts to `(odd, even)`. Force `mid` even (`if mid % 2 == 1: mid--`) and check whether `nums[mid] == nums[mid + 1]`.',
        algorithmSteps: [
          'Set `lo = 0, hi = nums.length - 1`.',
          'Compute `mid = (lo + hi) >> 1` and snap odd `mid` down to `mid - 1` (even).',
          'If `nums[mid] == nums[mid + 1]`, the single element lies right of the pair -> `lo = mid + 2`.',
          'Else pair alignment is broken at/before `mid` -> `hi = mid`.',
        ],
        timeReason: 'Eliminates half the remaining elements per step -> O(log n).',
        spaceReason: 'Constant index variables -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why jump `lo = mid + 2` instead of `mid + 1`?',
        answer: 'When `nums[mid] == nums[mid + 1]`, both `mid` and `mid + 1` are confirmed paired, so the single item starts at `mid + 2` (still an even index).',
      },
    ],
  },
  'dsa-llq-03': {
    approaches: {
      optimal: {
        approachProse:
          'Walk two sorted inputs simultaneously with pointers `i` and `j`, always emitting the smaller head (`<=` preserves stability) and appending any leftover tail.',
        algorithmSteps: [
          'Initialize `i = 0, j = 0, out = []`.',
          'While both `i < len(list1)` and `j < len(list2)`, append `min(list1[i], list2[j])` and advance that pointer.',
          'Flush remaining tail slices from whichever list is non-empty.',
        ],
        timeReason: 'Visits each node across both lists once -> O(m + n).',
        spaceReason: 'Constant pointer indices -> O(1) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'How does a dummy sentinel node simplify pointer-based linked list merging?',
        answer: 'A dummy head removes the empty-result edge check (`if head == null`) so every append writes cleanly to `tail.next`.',
      },
    ],
  },
  'dsa-llq-04': {
    approaches: {
      optimal: {
        approachProse:
          'Create an exact gap of `n` steps between `fast` and `slow` using a `dummy` sentinel before index 0 so deleting the head node behaves identically to deleting any interior node.',
        algorithmSteps: [
          'Attach a virtual `dummy` node before head (`slow = fast = dummy`).',
          'Advance `fast` ahead by `n + 1` steps so `slow` will stop right before the target node.',
          'Move `slow` and `fast` together until `fast` reaches the end, then bypass the target node.',
        ],
        timeReason: 'Single pass without pre-counting list length -> O(L).',
        spaceReason: 'Fixed `slow` / `fast` pointers -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why advance `fast` by `n + 1` steps instead of `n`?',
        answer: 'Stopping `slow` on the predecessor of the `n`-th-from-end node lets us relink `slow.next = slow.next.next` in one step.',
      },
    ],
  },
  'dsa-rec-01': {
    approaches: {
      optimal: {
        approachProse:
          'At index `start`, the active `path` is already a valid subset. Loop `i` from `start..n-1` appending `nums[i]` and recursing `dfs(i + 1)` so combinations stay strictly increasing in index and duplicate-free.',
        algorithmSteps: [
          'Record a snapshot copy of `path` immediately on entering `dfs(start)`.',
          'Iterate `i = start..n-1`: push `nums[i]`, recurse `dfs(i + 1)`, and pop `nums[i]`.',
          'Return accumulated `res`.',
        ],
        timeReason: 'Emits `2^n` subsets each taking `O(n)` to copy -> O(n * 2^n).',
        spaceReason: 'Recursion stack depth `n` -> O(n) excluding output.',
      },
    },
    faqs: [
      {
        question: 'Can Power Set also be generated iteratively using bitmasks?',
        answer: 'Yes: loop `mask` from `0` to `(1 << n) - 1` picking indices where `(mask >> i) & 1 == 1`.',
      },
    ],
  },
  'dsa-rec-04': {
    approaches: {
      optimal: {
        approachProse:
          'Sort `candidates` and allow unbounded reuse by recursing on the SAME index `dfs(i, rem - cand[i])`, breaking early whenever `cand[i] > rem`.',
        algorithmSteps: [
          'Sort `candidates` ascending so remaining candidates can prune cleanly.',
          'When `rem == 0`, record `[...path]` and return.',
          'Loop `i = start..n-1`: `break` if `candidates[i] > rem`, else push, recurse `dfs(i, rem - candidates[i])`, and pop.',
        ],
        timeReason: 'Exponential backtracking pruned by target `T` -> O(N^(T / minVal)).',
        spaceReason: 'Call stack depth up to `T / min(candidates)` -> O(T).',
      },
    },
    faqs: [
      {
        question: 'Why pass `i` instead of `0` into the recursive call?',
        answer: 'Passing `i` keeps picked indices non-decreasing (`[2, 2, 3]` never repeats as `[2, 3, 2]`), avoiding duplicate combinations.',
      },
    ],
  },
  'dsa-rec-09': {
    approaches: {
      optimal: {
        approachProse:
          'From `start`, try every substring `s[start..end]` that is a palindrome, push it onto `path`, and recurse on `end + 1`. Reaching `start == len(s)` yields a valid full partition.',
        algorithmSteps: [
          'Base case: when `start == s.length`, append `[...path]` to `res`.',
          'For `end = start..n-1`, test `isPalindrome(s, start, end)`.',
          'If palindrome, push `s[start..end+1]`, recurse `dfs(end + 1)`, and pop on backtrack.',
        ],
        timeReason: 'Up to `2^(n - 1)` partitions each doing `O(n)` palindrome checks/copies -> O(n * 2^n).',
        spaceReason: 'Recursion stack depth up to `n` -> O(n).',
      },
    },
    faqs: [
      {
        question: 'How can repeated palindrome checks be eliminated on larger inputs?',
        answer: 'Precompute a `isPal[l][r]` boolean DP table in `O(n^2)` so every substring check inside DFS runs in `O(1)`.',
      },
    ],
  },
  'dsa-rec-10': {
    approaches: {
      optimal: {
        approachProse:
          'Pick strictly increasing numbers from `1..n` until `path.length == k`. Prune dead suffix loops early whenever fewer than `need = k - path.length` values remain (`num <= n - need + 1`).',
        algorithmSteps: [
          'When `path.length == k`, save copy `[...path]` and return.',
          'Compute `need = k - path.length` and iterate `num = start .. n - need + 1`.',
          'Push `num`, recurse `dfs(num + 1)`, and pop.',
        ],
        timeReason: 'Explores strictly `C(n, k)` valid branches thanks to suffix pruning -> O(k * C(n, k)).',
        spaceReason: 'Recursion depth equals `k` -> O(k).',
      },
    },
    faqs: [
      {
        question: 'How much work does the `num <= n - need + 1` bound save?',
        answer: 'It prevents every fruitless branch where `n - start + 1 < need` could never even reach length `k`.',
      },
    ],
  },
  'dsa-tree-02': {
    approaches: {
      optimal: {
        approachProse:
          'Swap the left and right child references of every node recursively (or per BFS level) so every subtree mirrors cleanly.',
        algorithmSteps: [
          'Return `[]` when the input tree is empty.',
          'Rebuild parent-child links while assigning `(right, left)` inverted children.',
          'Emit level-order output trimming trailing `null` placeholders.',
        ],
        timeReason: 'Visits every tree node once -> O(n).',
        spaceReason: 'Queue/stack bounded by tree width or height -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Does swapping before vs after recursing children change the result?',
        answer: 'No: pre-order and post-order swaps both invert every node’s children cleanly; only avoid swapping twice in an in-order traversal.',
      },
    ],
  },
  'dsa-heap-02': {
    approaches: {
      optimal: {
        approachProse:
          'Count element frequencies in a HashMap, place each unique key into `buckets[count]`, and collect the top `k` items scanning buckets downward from `n` to `1` in linear `O(n)` time.',
        algorithmSteps: [
          'Build `freq: value -> count` HashMap in `O(n)`.',
          'Allocate `buckets[0..n]` lists and append each value into `buckets[count]`.',
          'Scan `count = n` down to `1`, collecting values until `res.length == k`.',
        ],
        timeReason: 'Bucket sort skips comparison heap overhead -> strict O(n).',
        spaceReason: 'Frequency map + bucket array of size `n + 1` -> O(n).',
      },
    },
    faqs: [
      {
        question: 'When might a size-`k` min-heap (`O(n log k)`) still be preferred?',
        answer: 'If `n` is huge while unique elements are unbounded or streaming, a bounded min-heap avoids allocating length-`n` bucket arrays.',
      },
    ],
  },
  'dsa-heap-07': {
    approaches: {
      optimal: {
        approachProse:
          'Seed a min-heap with the head element of each non-empty sorted list (`k` items max). Pop the globally smallest element, append it, and push its next successor from the same list.',
        algorithmSteps: [
          'Push `(lists[i][0], listIndex=i, elemIndex=0)` for every non-empty list into min-heap.',
          'Pop smallest `(val, li, ei)` and append `val` to output.',
          'If `ei + 1 < lists[li].length`, push `(lists[li][ei + 1], li, ei + 1)` into heap.',
        ],
        timeReason: 'Total `N` elements each pay `O(log k)` heap cost -> O(N log k).',
        spaceReason: 'Min-heap never exceeds `k` frontier items -> O(k).',
      },
    },
    faqs: [
      {
        question: 'Why is `O(N log k)` better than merging lists sequentially one by one?',
        answer: 'Merging `k` lists sequentially touches early lists repeatedly up to `O(N * k)`, whereas a `k`-way heap processes each element once in `O(N log k)`.',
      },
    ],
  },
  'dsa-heap-08': {
    approaches: {
      optimal: {
        approachProse:
          'Sort all arrival times and departure times independently and sweep chronologically: an arrival before or equal to the earliest pending departure needs an extra platform; a departure frees one.',
        algorithmSteps: [
          'Sort `arr[]` and `dep[]` ascending.',
          'Use pointers `i` on `arr` and `j` on `dep` with `cur = 0, best = 0`.',
          'If `arr[i] <= dep[j]`, increment `cur++`, update `best`, and advance `i++`; else decrement `cur--` and advance `j++`.',
        ],
        timeReason: 'Sorting `arr` and `dep` dominates sweep -> O(n log n).',
        spaceReason: 'In-place pointer sweep after sort -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Why is `arr[i] <= dep[j]` non-strict (`<=`) unlike Meeting Rooms II (`<`)?',
        answer: 'Two trains arriving and departing at the exact same minute cannot share the same railway platform.',
      },
    ],
  },
  'dsa-grp-07': {
    approaches: {
      optimal: {
        approachProse:
          'A graph is bipartite iff it contains no odd-length cycle, meaning every connected component can be 2-colored (`0` and `1`) so every edge joins opposite colors.',
        algorithmSteps: [
          'Initialize `color = [-1] * n` (uncolored).',
          'For each uncolored vertex `s`, set `color[s] = 0` and run BFS.',
          'For neighbor `v` of `u`: color `1 - color[u]` if unvisited, or return `false` immediately if `color[v] == color[u]`.',
        ],
        timeReason: 'Checks every node and adjacency edge once across components -> O(V + E).',
        spaceReason: 'Color array + BFS queue -> O(V).',
      },
    },
    faqs: [
      {
        question: 'Why must we loop `s` from `0` to `n - 1` instead of running BFS only from `0`?',
        answer: 'Disconnected graphs may hide an odd triangle inside component 2 while component 1 is cleanly 2-colorable.',
      },
    ],
  },
  'dsa-grp-08': {
    approaches: {
      optimal: {
        approachProse:
          'Seed a multi-source BFS queue with ALL `0` cells (`dist = 0`), leaving `1` cells unvisited (`-1`). BFS automatically discovers the shortest Manhattan distance from any `0` on first visit.',
        algorithmSteps: [
          'Initialize `dist` matrix: `0` for `mat[r][c] == 0` (enqueueing them) and `-1` for `1`s.',
          'Pop `(r, c)` from FIFO queue and expand 4 neighbors.',
          'Whenever `dist[nr][nc] == -1`, set `dist[nr][nc] = dist[r][c] + 1` and enqueue `(nr, nc)`.',
        ],
        timeReason: 'Each grid cell is settled once -> O(R * C).',
        spaceReason: 'Distance matrix + BFS queue -> O(R * C).',
      },
    },
    faqs: [
      {
        question: 'Why run multi-source BFS from `0`s instead of separate BFS from every `1`?',
        answer: 'Running BFS per `1` takes `O((R*C)^2)` worst-case, whereas starting all `0`s together finishes in one linear `O(R*C)` pass.',
      },
    ],
  },
  'dsa-grp-09': {
    approaches: {
      optimal: {
        approachProse:
          'Only `"O"` cells connected to the outer matrix border can escape capture. Flood-fill from every border `"O"` marking them `"S"` (safe), then flip remaining `"O"` -> `"X"` and `"S"` -> `"O"`.',
        algorithmSteps: [
          'Launch DFS/BFS from every `"O"` along all 4 outer edges (`r=0`, `r=rows-1`, `c=0`, `c=cols-1`).',
          'Mark every reachable border-connected `"O"` cell temporarily as `"S"` (safe from capture).',
          'Sweep the entire board restoring `"S"` back to `"O"` and flipping every remaining surrounded `"O"` to `"X"`.',
        ],
        timeReason: 'Visits each cell a constant number of times -> O(R * C).',
        spaceReason: 'DFS stack depth bounded by board size -> O(R * C).',
      },
    },
    faqs: [
      {
        question: 'Why invert the search to start from border `"O"`s?',
        answer: 'Checking whether an arbitrary interior component touches any border takes repeated traversals, whereas border-first marking identifies all uncaptured cells directly.',
      },
    ],
  },
  'dsa-grp-10': {
    approaches: {
      optimal: {
        approachProse:
          'Count connected components in an undirected adjacency matrix: every unvisited city launches one DFS/BFS marking its entire province visited and increments `provinces`.',
        algorithmSteps: [
          'Maintain `seen[0..n-1] = false` and `provinces = 0`.',
          'For each city `i`, if `!seen[i]`, increment `provinces++` and run `dfs(i)` over row `isConnected[u][v] == 1`.',
          'Return `provinces`.',
        ],
        timeReason: 'Scans the `n x n` adjacency matrix rows for each visited city once -> O(n^2).',
        spaceReason: 'Boolean `seen` array + recursion stack -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Can Disjoint Set Union (Union-Find) also solve Number of Provinces?',
        answer: 'Yes: start with `n` components and decrement whenever `isConnected[i][j] == 1` joins two distinct roots.',
      },
    ],
  },
  'dsa-dsu-06': {
    approaches: {
      optimal: {
        approachProse:
          'Connecting `C` isolated network components always requires at least `C - 1` spanning edges (`n - 1` edges total across `n` computers). Return `-1` if `connections.length < n - 1`, else `components - 1`.',
        algorithmSteps: [
          'If `connections.length < n - 1`, return `-1` immediately (pigeonhole impossibility).',
          'Initialize DSU with `components = n` and process each `[u, v]`, decrementing `components` on successful union.',
          'Return `components - 1`.',
        ],
        timeReason: 'Linear DSU scan over edges -> O(V + E * alpha(V)).',
        spaceReason: 'Parent array of length `n` -> O(V).',
      },
    },
    faqs: [
      {
        question: 'Why don’t we need to count redundant cables explicitly?',
        answer: 'Every edge beyond the `n - C` tree edges inside existing components is guaranteed to be redundant, so total edges `>= n - 1` ensures `>= C - 1` spare cables.',
      },
    ],
  },
  'dsa-dsu-07': {
    approaches: {
      optimal: {
        approachProse:
          'Treat emails as DSU vertices: union all emails inside each account onto `acc[1]`, then group every email by its DSU root, sort them, and prepend `owner[root]`.',
        algorithmSteps: [
          'Map each `email -> ownerName` and union `acc[1]` with `acc[i]` for every account.',
          'Group all unique emails into `buckets[find(email)]`.',
          'Sort each email bucket alphabetically and prepend `[owner[root], ...emails]`.',
        ],
        timeReason: 'DSU unions over total emails `S` plus sorting merged emails -> O(S log S).',
        spaceReason: 'Parent, owner, and bucket maps over `S` emails -> O(S).',
      },
    },
    faqs: [
      {
        question: 'Why union on EMAILS instead of account names?',
        answer: 'Two different people can share the name `"John"`, whereas every email address uniquely identifies a single person.',
      },
    ],
  },
  'dsa-dsu-08': {
    approaches: {
      optimal: {
        approachProse:
          'Run Floyd-Warshall (`O(n^3)`) for `n <= 100` to obtain all-pairs shortest path weights `dist[i][j]`, then count neighbors `<= distanceThreshold` for each city, breaking ties toward larger city index (`<= bestCnt`).',
        algorithmSteps: [
          'Initialize `dist[i][j] = INF` (`0` on diagonal) and populate undirected edge weights.',
          'Relax intermediate pivot `k = 0..n-1` across all `(i, j)` pairs: `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`.',
          'Sweep `i = 0..n-1`, counting reachable cities within `distanceThreshold`, updating `bestCity = i` when `cnt <= bestCnt`.',
        ],
        timeReason: 'Floyd-Warshall triple loop over `n` vertices -> O(n^3).',
        spaceReason: 'Distance matrix `n x n` -> O(n^2).',
      },
    },
    faqs: [
      {
        question: 'Why update tie-breaker with `cnt <= bestCnt` instead of `<`?',
        answer: 'The problem asks for the city with the GREATEST index among ties, and iterating `i` from `0` upward with `<=` naturally overwrites earlier ties.',
      },
    ],
  },
  'dsa-dsu-10': {
    approaches: {
      optimal: {
        approachProse:
          'Run Dijkstra from node `1` to `n` while recording `parent[v] = u` whenever an edge `(u, v, w)` strictly improves `dist[v]`, then reconstruct the path backward from `n` to `1`.',
        algorithmSteps: [
          'Initialize `dist = [INF] * (n + 1)` (`dist[1] = 0`) and `parent[i] = i`.',
          'Run min-heap Dijkstra updating `parent[v] = u` upon strictly shorter relaxations.',
          'If `dist[n] == INF`, return `[-1]`; else walk `parent` from `n` back to `1` and reverse.',
        ],
        timeReason: 'Standard min-heap Dijkstra plus `O(V)` path trace -> O(E log V).',
        spaceReason: 'Adjacency list, distance, and parent arrays -> O(V + E).',
      },
    },
    faqs: [
      {
        question: 'What happens if edges are directed vs undirected?',
        answer: 'Here edges are undirected so add both `(u -> v)` and `(v -> u)` to `adj`, otherwise reverse edges disappear.',
      },
    ],
  },
  'dsa-dp-01': {
    approaches: {
      optimal: {
        approachProse:
          'You can step onto stair `i` only from `i - 1` (1 step) or `i - 2` (2 steps), giving `ways[i] = ways[i - 1] + ways[i - 2]`, computed in `O(1)` space via two rolling integers.',
        algorithmSteps: [
          'Handle `n <= 2` returning `n` ways.',
          'Initialize `prev2 = 1, prev1 = 2` for steps 1 and 2.',
          'Loop `3..n` computing `cur = prev1 + prev2` and shifting `(prev2, prev1) = (prev1, cur)`.',
        ],
        timeReason: 'Single bottom-up pass up to `n` -> O(n).',
        spaceReason: 'Two rolling variables -> O(1).',
      },
    },
    faqs: [
      {
        question: 'How does Climbing Stairs generalize to `k` possible step sizes?',
        answer: 'Sum `dp[i - step]` over all valid step sizes `step <= i`, maintaining a sliding window sum if `k` is large.',
      },
    ],
  },
  'dsa-dp-04': {
    approaches: {
      optimal: {
        approachProse:
          'Equal partition is possible iff `total` is even and some subset sums to `target = total / 2`. Update boolean `dp[s] |= dp[s - x]` scanning `s` backward so each element is used once.',
        algorithmSteps: [
          'Compute `total = sum(nums)`; return `false` immediately if odd.',
          'Allocate `dp = [false] * (target + 1)` with `dp[0] = true`.',
          'For each `x`, sweep `s = target` down to `x` setting `dp[s] |= dp[s - x]` and return `dp[target]`.',
        ],
        timeReason: '`N` elements × `total / 2` states -> O(N * S).',
        spaceReason: '1D boolean subset-sum table -> O(S).',
      },
    },
    faqs: [
      {
        question: 'Why must `total` evenness be checked first?',
        answer: 'Odd totals can never split into two equal integer sums, eliminating half the invalid cases in `O(n)`.',
      },
    ],
  },
  'dsa-adv-03': {
    approaches: {
      optimal: {
        approachProse:
          'Store words in a character Trie and branch DFS over `search(word, i)`: normal characters follow a single edge `node[ch]`, whereas wildcard `.` fans out across all existing children.',
        algorithmSteps: [
          'Implement `addWord` walking character children and marking `#` (or `isEnd = true`).',
          'Write `dfs(node, word, i)` returning `isEnd` when `i == word.length`.',
          'If `word[i] == "."`, return `true` iff any non-marker child satisfies `dfs(child, word, i + 1)`.',
          'Otherwise step directly into `node[word[i]]` if present.',
        ],
        timeReason: '`addWord` runs in `O(L)`; `search` runs `O(L)` without dots and `O(26^D * L)` with `D` wildcards.',
        spaceReason: 'Shared Trie nodes bounded by total inserted characters -> O(sum(L)).',
      },
    },
    faqs: [
      {
        question: 'Why use DFS recursion for WordDictionary search instead of an iterative loop?',
        answer: 'A wildcard `.` can branch across up to 26 children simultaneously, so recursion backtracks cleanly when the first child fails deeper down.',
      },
    ],
  },
  'dsa-adv-04': {
    approaches: {
      optimal: {
        approachProse:
          'Build the maximum XOR greedily from bit `30` down to `0`: keep running prefix hash-sets `x & mask`, and test whether setting the current bit `cand = ans | (1 << bit)` is achievable (`(cand ^ p) in prefixes`).',
        algorithmSteps: [
          'Initialize `ans = 0, mask = 0`.',
          'For `bit = 30` down to `0`, add bit to `mask` and build `prefixes = {x & mask}`. ',
          'Test `cand = ans | (1 << bit)`: if any `p` in `prefixes` has `(cand ^ p) in prefixes`, upgrade `ans = cand`.',
          'Return `ans` after checking bit `0`.',
        ],
        timeReason: 'Fixed `31` bit levels scanning `n` prefixes each -> O(31 * n) = O(n).',
        spaceReason: 'Prefix HashSet holds at most `n` masked ints per level -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Why does `cand ^ p in prefixes` guarantee that two numbers achieve prefix `cand`?',
        answer: 'XOR is self-inverse: if `p ^ q == cand`, then `cand ^ p == q`, proving a matching partner `q` exists in `prefixes`.',
      },
    ],
  },
  'dsa-adv-09': {
    approaches: {
      optimal: {
        approachProse:
          'Sort balloon horizontal intervals by end coordinate ascending. Shoot the first arrow at `points[0][1]`; reuse that arrow for every subsequent balloon whose `start <= end`, firing a new arrow only when `start > end`.',
        algorithmSteps: [
          'Sort `points` by ending coordinate `end` ascending.',
          'Shoot initial arrow at `end = points[0][1]` (`arrows = 1`).',
          'For each `[s, e]`: if `s > end`, fire a new arrow (`arrows++`, `end = e`).',
        ],
        timeReason: 'Sorting intervals dominates linear greedy sweep -> O(n log n).',
        spaceReason: 'Scalar `arrows` and `end` trackers -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Does touching at an endpoint (`start == end`) count as bursting both balloons?',
        answer: 'Yes: the problem specifies touching boundaries burst together, so only strict `s > end` requires a new arrow.',
      },
    ],
  },
  'dsa-adv-10': {
    approaches: {
      optimal: {
        approachProse:
          'Use two pointers `i` and `j` across sorted disjoint interval lists. Any pair overlaps on `[max(A[i].start, B[j].start), min(A[i].end, B[j].end)]` whenever `lo <= hi`, then advance whichever interval ends first.',
        algorithmSteps: [
          'Initialize `i = 0, j = 0, res = []`.',
          'Compute `lo = max(firstList[i][0], secondList[j][0])` and `hi = min(firstList[i][1], secondList[j][1])`.',
          'If `lo <= hi`, append `[lo, hi]`.',
          'Increment `i` if `firstList[i][1] < secondList[j][1]`, else increment `j`.',
        ],
        timeReason: 'Each step advances `i` or `j` -> O(m + n).',
        spaceReason: 'Constant two-pointer sweep besides output -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Why advance the interval with the SMALLER end time?',
        answer: 'The earlier-ending interval can never overlap any later interval in the opposite list (which is sorted and disjoint), whereas the longer interval may still overlap the next one.',
      },
    ],
  },
  'dsa-fnd-12': {
    approaches: {
      optimal: {
        approachProse:
          'Convert negative exponents via `x = 1/x, n = -n`, then decompose `n` in binary: multiply `res` by `x` on every odd bit and square `x *= x` each bit shift.',
        algorithmSteps: [
          'If `n < 0`, invert `x = 1.0 / x` and negate `n` safely in 64-bit integer space.',
          'Loop while `n > 0`: multiply `res *= x` whenever `(n & 1) == 1`.',
          'Square `x *= x` and shift `n >>= 1` each round.',
        ],
        timeReason: 'Exponent halves on every iteration -> O(log |n|).',
        spaceReason: 'Iterative binary exponentiation uses constant variables -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why promote `n` to 64-bit integer before negating in C++/Java?',
        answer: 'Negating `INT_MIN (-2^31)` overflows 32-bit signed `int`, whereas 64-bit handles `+2^31` cleanly.',
      },
    ],
  },
  'dsa-arr-12': {
    approaches: {
      optimal: {
        approachProse:
          'Scan right-to-left for the first descending step `nums[i] < nums[i + 1]` (pivot), swap `nums[i]` with the rightmost suffix element strictly larger than `nums[i]`, then reverse `nums[i+1..n-1]` into ascending order.',
        algorithmSteps: [
          'Walk `i` backward from `n - 2` until `nums[i] < nums[i + 1]` (or `i == -1` if wholly descending).',
          'If `i >= 0`, find rightmost `j` with `nums[j] > nums[i]` and swap `nums[i], nums[j]`.',
          'Reverse suffix `[i + 1 .. n - 1]` so it becomes lexicographically smallest.',
        ],
        timeReason: 'Linear backward scans + linear suffix reversal -> O(n).',
        spaceReason: 'Mutates array in-place -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why does reversing the suffix always give the minimal tail?',
        answer: 'Before swapping, the suffix was monotonically non-increasing, and swapping `nums[i]` with the smallest greater element preserves descending order, so flipping produces ascending.',
      },
    ],
  },
  'dsa-arr-13': {
    approaches: {
      optimal: {
        approachProse:
          'Boyer-Moore Voting cancels pairs of distinct values in `O(1)` space; since the majority element appears strictly `> n / 2` times, it cannot be completely cancelled.',
        algorithmSteps: [
          'Maintain candidate `cand = 0` and balance `count = 0`.',
          'Whenever `count == 0`, adopt current element `cand = x`.',
          'Increment `count` if `x == cand`, else decrement `count`.',
        ],
        timeReason: 'Single linear pass -> O(n).',
        spaceReason: 'Only two scalar variables (`cand`, `count`) -> O(1).',
      },
    },
    faqs: [
      {
        question: 'What additional check is required if the array might NOT contain a majority element?',
        answer: 'Run a second `O(n)` pass counting actual occurrences of `cand` and verify `freq > n / 2`.',
      },
    ],
  },
  'dsa-arr-15': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain both `curMax` and `curMin` suffix products at every step because multiplying a negative `nums[i]` flips the most negative suffix product into the largest positive product.',
        algorithmSteps: [
          'Seed `curMax = curMin = best = nums[0]`.',
          'For each subsequent `x`, swap `curMax` and `curMin` when `x < 0`.',
          'Update `curMax = max(x, curMax * x)`, `curMin = min(x, curMin * x)`, and `best = max(best, curMax)`.',
        ],
        timeReason: 'Single linear scan over `nums` -> O(n).',
        spaceReason: 'Constant rolling trackers -> O(1).',
      },
    },
    faqs: [
      {
        question: 'How does `0` behave inside the array?',
        answer: 'When `x == 0`, `curMax` and `curMin` reset cleanly to `0`, and subsequent elements restart fresh via `max(x, 0 * x)`.',
      },
    ],
  },
  'dsa-str-11': {
    approaches: {
      optimal: {
        approachProse:
          'Expand `right` until every distinct character in `t` satisfies its required multiplicity (`have == required`), then shrink `left` greedily to record the tightest valid window.',
        algorithmSteps: [
          'Count target frequencies into `need` (`required = len(need)` distinct keys).',
          'Expand `right`, incrementing `win[ch]` and bumping `have` when `win[ch] == need[ch]`.',
          'While `have == required`, update shortest window `(bestLen, bestL)` and pop `s[left++]`, decrementing `have` if a requirement drops below `need`.',
        ],
        timeReason: '`right` and `left` each scan `s` at most once -> O(|s| + |t|).',
        spaceReason: 'Frequency tables over character alphabet -> O(|t|).',
      },
    },
    faqs: [
      {
        question: 'Why compare `win[ch] == need[ch]` instead of incrementing `have` whenever `win[ch] <= need[ch]`?',
        answer: 'Tracking distinct satisfied character groups (`have == required`) handles arbitrary duplicate counts in `t` cleanly without scanning maps.',
      },
    ],
  },
  'dsa-str-12': {
    approaches: {
      optimal: {
        approachProse:
          'Slide a fixed window of size `len(p)` across `s` updating incoming/outgoing 26-letter frequencies and recording start index `i - len(p) + 1` whenever `win == need`.',
        algorithmSteps: [
          'Initialize `need[26]` from `p` and `win[26]` from `s[0..len(p)-1]`.',
          'Record start index `0` if initial counts match.',
          'Slide index `i` from `len(p)` to `len(s) - 1`, adding `s[i]`, removing `s[i - k]`, and appending `i - k + 1` on match.',
        ],
        timeReason: 'Single pass comparing constant 26-letter vectors -> O(|s|).',
        spaceReason: 'Fixed 26-int frequency arrays besides output -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'How does Find All Anagrams relate to Permutation in String?',
        answer: 'They share the exact same fixed-window 26-letter invariant; Find All Anagrams collects all matching start indices instead of stopping at the first `true`.',
      },
    ],
  },
  'dsa-str-13': {
    approaches: {
      optimal: {
        approachProse:
          'Keep a monotonic decreasing deque of indices: drop stale front indices `<= i - k`, pop smaller/equal back indices beaten forever by `nums[i]`, and read `nums[dq[0]]` once `i >= k - 1`.',
        algorithmSteps: [
          'Evict `dq.front()` if `dq.front() <= i - k` (expired out of window).',
          'While `nums[dq.back()] <= nums[i]`, pop back so deque stays strictly decreasing in value.',
          'Push `i` and emit `nums[dq.front()]` whenever `i >= k - 1`.',
        ],
        timeReason: 'Each index enters and leaves the deque at most once -> O(n).',
        spaceReason: 'Deque holds at most `k` candidate indices -> O(k).',
      },
    },
    faqs: [
      {
        question: 'Why store INDICES in the deque rather than raw values?',
        answer: 'Storing indices lets `dq[0] <= i - k` evict expired elements in `O(1)` when duplicate values appear in the window.',
      },
    ],
  },
  'dsa-bs-11': {
    approaches: {
      optimal: {
        approachProse:
          'If `k` cows can be placed at minimum distance `D`, any smaller gap `<= D` also works. Sort `stalls` and binary search the largest feasible minimum spacing in `[1 .. stalls[-1] - stalls[0]]`.',
        algorithmSteps: [
          'Sort `stalls` ascending.',
          'Binary search gap `mid` in `[1 .. stalls[-1] - stalls[0]]`.',
          'Place cow 1 at `stalls[0]` and greedily place next cow whenever `stalls[i] - last >= mid`; record `ans = mid` and push `lo = mid + 1` if `placed >= k`, else `hi = mid - 1`.',
        ],
        timeReason: 'Sort + `log(maxGap)` greedy placement checks -> O(N log N + N log D).',
        spaceReason: 'Scalar binary search variables -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Why does greedy leftmost placement always verify feasibility accurately?',
        answer: 'Placing each cow at the earliest valid stall leaves the widest possible suffix for remaining cows.',
      },
    ],
  },
  'dsa-llq-11': {
    approaches: {
      optimal: {
        approachProse:
          'Combine an `O(1)` HashMap (`key -> node`) with a doubly linked recency list (or language-native `OrderedDict` / `LinkedHashMap`) so reads and evictions stay `O(1)`.',
        algorithmSteps: [
          'Maintain `cache` map storing keys ordered from least-recently-used head to most-recently-used tail.',
          'On `get(k)`: return `-1` if missing; otherwise promote `k` to MRU tail and return value.',
          'On `put(k, v)`: insert/promote `k`, and if size exceeds `capacity` evict LRU head in `O(1)`.',
        ],
        timeReason: 'Both `get` and `put` run in amortized/strict `O(1)`.',
        spaceReason: 'Map + ordered links store up to `capacity` entries -> O(C).',
      },
    },
    faqs: [
      {
        question: 'Why doesn’t a singly linked list suffice for O(1) LRU eviction?',
        answer: 'Removing a hit node from the middle of a list requires updating both `node.prev` and `node.next` without scanning from head, requiring a doubly linked list.',
      },
    ],
  },
  'dsa-llq-12': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain a monotonic increasing stack of bar indices. Whenever bar `i` is shorter than `heights[top]`, `heights[top]` ends its maximal span between its new stack predecessor (`left`) and `i`.',
        algorithmSteps: [
          'Loop `i` from `0` to `n` using virtual `0` sentinel height at `i == n` to flush remaining bars.',
          'While `heights[st.top()] > h`, pop `barH = heights[st.pop()]`, compute `left = st.empty() ? -1 : st.top()`, and update `best = max(best, barH * (i - left - 1))`.',
          'Push `i` onto the stack.',
        ],
        timeReason: 'Every bar index is pushed and popped once -> O(n).',
        spaceReason: 'Monotonic index stack -> O(n).',
      },
    },
    faqs: [
      {
        question: 'What is the role of pushing height `0` at index `n`?',
        answer: 'It forces any bars still rising at the right boundary to pop cleanly inside the main loop without duplicating cleanup logic.',
      },
    ],
  },
  'dsa-llq-13': {
    approaches: {
      optimal: {
        approachProse:
          'Scan contiguous chunks of length `k`: whenever a full `k`-element group exists (`i + k <= n`), reverse its links cleanly and leave any trailing `< k` tail untouched.',
        algorithmSteps: [
          'Step through the list in chunks of `k` (`i = 0, k, 2k, ...`).',
          'Confirm a complete `k`-group remains (`i + k <= n`) before reversing.',
          'Reverse `[i .. i + k - 1]` and leave trailing shorter tail unchanged.',
        ],
        timeReason: 'Each element is visited and swapped at most once -> O(n).',
        spaceReason: 'Iterative pointer/slice reversal -> O(1) extra space.',
      },
    },
    faqs: [
      {
        question: 'What should happen if the final chunk has fewer than `k` nodes?',
        answer: 'Per specification, incomplete final chunks (`len < k`) remain in their original order.',
      },
    ],
  },
  'dsa-rec-11': {
    approaches: {
      optimal: {
        approachProse:
          'Place one queen per row `r = 0..n-1` and track occupied columns `c`, main diagonals `r - c`, and anti-diagonals `r + c` in `O(1)` lookup sets/booleans.',
        algorithmSteps: [
          'Base case: when row `r == n`, return `1` valid board placement.',
          'Try column `c = 0..n-1`: skip if `c`, `r - c`, or `r + c` is already attacked.',
          'Mark column & both diagonals, add `dfs(r + 1)`, and unmark on backtrack.',
        ],
        timeReason: 'Explores valid safe board placements -> O(N!) upper bound.',
        spaceReason: 'Column/diagonal trackers + depth `N` stack -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why do `r - c` and `r + c` uniquely identify the two diagonals?',
        answer: 'Moving down-right increments both `r` and `c` (preserving `r - c`), while moving down-left increments `r` and decrements `c` (preserving `r + c`).',
      },
    ],
  },
  'dsa-tree-11': {
    approaches: {
      optimal: {
        approachProse:
          'At each node `u`, clamp negative child gains to `0` (`lg = max(0, gain(u.left))`, `rg = max(0, gain(u.right))`). Update global `best = max(best, u.val + lg + rg)` and return single-branch `u.val + max(lg, rg)` upward.',
        algorithmSteps: [
          'Initialize global `best = -Infinity` (supports all-negative trees).',
          'Compute `lg = max(0, gain(left))` and `rg = max(0, gain(right))`.',
          'Update `best = max(best, val + lg + rg)` as candidate arch through `u`, and propagate `val + max(lg, rg)` to parent.',
        ],
        timeReason: 'Single post-order DFS visiting each node once -> O(n).',
        spaceReason: 'Call stack height -> O(h).',
      },
    },
    faqs: [
      {
        question: 'Why does `gain(u)` return `val + max(lg, rg)` while `best` sums `val + lg + rg`?',
        answer: 'A parent path can only extend down ONE arm through `u` (`max`), whereas a complete path peaking at `u` may bend across BOTH arms.',
      },
    ],
  },
  'dsa-tree-12': {
    approaches: {
      optimal: {
        approachProse:
          'Preorder supplies each subtree root sequentially (`preorder[preIdx++]`). A HashMap on `inorder` locates that root’s split index `mid` in `O(1)`, dividing left (`lo..mid-1`) and right (`mid+1..hi`) subtrees.',
        algorithmSteps: [
          'Index `inorder` values in HashMap `pos[val] = index`.',
          'Write `build(lo, hi)`: consume `val = preorder[preIdx++]`, find `mid = pos[val]`.',
          'Attach `left = build(lo, mid - 1)` BEFORE `right = build(mid + 1, hi)` (matching preorder N-L-R consumption), then serialize level-order.',
        ],
        timeReason: 'Each node builds once with `O(1)` root lookup -> O(n).',
        spaceReason: 'Index map + recursion depth -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Why MUST `left = build(lo, mid - 1)` execute before `right = build(mid + 1, hi)`?',
        answer: 'Preorder lists `[Root, ...LeftSubtree, ...RightSubtree]`, so `preIdx` visits left-subtree nodes before any right-subtree node.',
      },
    ],
  },
  'dsa-tree-14': {
    approaches: {
      optimal: {
        approachProse:
          'Preorder serialization emits node values and `#` markers for `null` children, capturing complete tree topology unambiguously so a matching preorder stream parser reconstructs the exact tree in `O(n)`.',
        algorithmSteps: [
          'Serialize via preorder traversal emitting node values and `#` for null children.',
          'Consume token stream sequentially in recursive `deser()` returning `null` on `#`.',
          'Emit level-order representation stripping trailing `null` padding.',
        ],
        timeReason: 'Each node and null placeholder is serialized and parsed once -> O(n).',
        spaceReason: 'Token stream + recursion stack -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Why do null sentinels (`#`) eliminate the need for two traversals (preorder + inorder)?',
        answer: 'Explicitly marking empty leaves anchors where every subtree terminates, even when duplicate values exist.',
      },
    ],
  },
  'dsa-heap-11': {
    approaches: {
      optimal: {
        approachProse:
          'Balance a max-heap `small` (lower half) and a min-heap `large` (upper half) with `len(small) >= len(large)` and `len(small) - len(large) <= 1`. Read medians from heap tops in `O(1)`.',
        algorithmSteps: [
          'Push `x` into lower max-heap `small`, then pop `small.top()` into upper min-heap `large` so ordering holds.',
          'If `large.size > small.size`, move `large.top()` back into `small` to preserve `0 <= |small| - |large| <= 1`.',
          'On `findMedian()`: return `small.top()` when odd count, else `(small.top() + large.top()) / 2.0`.',
        ],
        timeReason: '`O(log n)` per insertion and `O(1)` per median query.',
        spaceReason: 'Dual heaps hold `n` streamed numbers -> O(n).',
      },
    },
    faqs: [
      {
        question: 'Why push into `small`, pop into `large`, then rebalance back into `small`?',
        answer: 'Routing through `small -> large` guarantees ordering (`max(small) <= min(large)`) even when a new number belongs in the opposite half.',
      },
    ],
  },
  'dsa-heap-12': {
    approaches: {
      optimal: {
        approachProse:
          'The most frequent task (`maxF` occurrences) creates `maxF - 1` cooldown frames of width `n + 1`, plus `maxCnt` tasks tied at `maxF` filling the final tail. Total CPU cycles is `max(len(tasks), (maxF - 1) * (n + 1) + maxCnt)`.',
        algorithmSteps: [
          'Count task frequencies `freq[26]` and find peak `maxF` plus tie count `maxCnt`.',
          'Compute frame schedule length `(maxF - 1) * (n + 1) + maxCnt`.',
          'Return `max(tasks.length, frameLength)` (when many distinct tasks fill all idle slots, `tasks.length` wins).',
        ],
        timeReason: 'Single pass over `tasks` and 26 counts -> O(N).',
        spaceReason: 'Fixed 26-letter frequency vector -> O(1).',
      },
    },
    faqs: [
      {
        question: 'When can total time exceed `(maxF - 1) * (n + 1) + maxCnt`?',
        answer: 'When enough low-frequency tasks exist to completely pack and overflow the idle gaps, zero idle time occurs and total length equals `tasks.length`.',
      },
    ],
  },
  'dsa-grp-11': {
    approaches: {
      optimal: {
        approachProse:
          'Breadth-First Search from `beginWord` generates single-letter neighbors (`a..z` across each position) and marks visited words immediately by removing them from the dictionary set.',
        algorithmSteps: [
          'Put `wordList` in a HashSet; return `0` early if `endWord` is absent.',
          'Run BFS queue storing `(word, length)` seeded at `(beginWord, 1)`.',
          'Try mutating each character `i` to `a..z`; when present in `words`, erase it immediately and enqueue `(nxt, dist + 1)`.',
        ],
        timeReason: 'Word length `L` × `26` letters per popped word across `W` dictionary words -> O(W * L * 26).',
        spaceReason: 'Dictionary HashSet + BFS queue -> O(W * L).',
      },
    },
    faqs: [
      {
        question: 'Why erase `nxt` when ENQUEUEING instead of when POPPING?',
        answer: 'Erasing upon enqueueing guarantees no word is pushed redundantly multiple times at the same BFS distance.',
      },
    ],
  },
  'dsa-grp-12': {
    approaches: {
      optimal: {
        approachProse:
          'Invert the water flow: flow UP-HILL (`heights[nr][nc] >= heights[r][c]`) from the Pacific (top/left edges) and Atlantic (bottom/right edges). Cells reached by both ocean sets form the intersection.',
        algorithmSteps: [
          'Seed Pacific DFS/BFS from left/top borders and Atlantic DFS/BFS from right/bottom borders.',
          'Only traverse neighbors whose height is `>= current` (uphill from ocean).',
          'Return all `[r, c]` marked reachable in BOTH `pac` and `atl`.',
        ],
        timeReason: 'Two ocean traversals visit each cell at most twice -> O(R * C).',
        spaceReason: 'Two boolean reachability matrices -> O(R * C).',
      },
    },
    faqs: [
      {
        question: 'Why reverse flow direction from oceans inward?',
        answer: 'Simulating downhill flow independently from every interior cell costs `O((R*C)^2)`, whereas 2 reverse ocean sweeps finish linearly in `O(R*C)`.',
      },
    ],
  },
  'dsa-dp-11': {
    approaches: {
      optimal: {
        approachProse:
          'Edit distance `dp[i][j]` converts `word1[0..i-1]` to `word2[0..j-1]`: matching characters copy diagonal `dp[i-1][j-1]`, while mismatches pick `1 + min(delete dp[i-1][j], insert dp[i][j-1], replace dp[i-1][j-1])`.',
        algorithmSteps: [
          'Seed base row `dp[j] = j` (inserting `j` characters from empty prefix).',
          'For `i = 1..m`, seed `nxt[0] = i` (deleting `i` chars).',
          'Set `nxt[j] = dp[j - 1]` if `word1[i-1] == word2[j-1]`, else `1 + min(dp[j], nxt[j-1], dp[j-1])`.',
        ],
        timeReason: 'Evaluates `m * n` prefix pairs -> O(m * n).',
        spaceReason: 'Rolling two rows compresses space from `O(m * n)` -> O(min(m, n)).',
      },
    },
    faqs: [
      {
        question: 'Which table cell corresponds to Delete vs Insert vs Replace?',
        answer: '`dp[i-1][j]` drops `word1[i-1]` (delete), `dp[i][j-1]` appends `word2[j-1]` (insert), and `dp[i-1][j-1]` substitutes one character for the other (replace).',
      },
    ],
  },
  'dsa-fnd-11': {
    approaches: {
      optimal: {
        approachProse:
          'Every integer `i` shares all bits except its least-significant bit with `i >> 1`. Reusing previously computed popcounts turns `O(N log N)` repeated bit counting into a linear DP sweep.',
        algorithmSteps: [
          'Allocate `ans` of size `n + 1` initialized to `0`.',
          'For each `i` from `1` to `n`, assign `ans[i] = ans[i >> 1] + (i & 1)`.',
          'Return `ans` once all `n + 1` entries are populated.',
        ],
        timeReason: 'Computes each entry `1..n` in constant time -> O(N).',
        spaceReason: 'Only the required output array of size `n + 1` is allocated -> O(1) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'Why does `ans[i >> 1] + (i & 1)` match `ans[i & (i - 1)] + 1`?',
        answer: 'Both drop exactly one set bit (`i & 1` checks LSB while `i & (i - 1)` clears the lowest set bit) and reference a strictly smaller already-computed index.',
      },
    ],
  },
  'dsa-fnd-14': {
    approaches: {
      optimal: {
        approachProse:
          'Extract the lowest bit of `n` (`n & 1`) thirty-two times while shifting `res` left and shifting `n` unsigned-right by 1, preserving leading zero bits across the fixed 32-bit width.',
        algorithmSteps: [
          'Initialize `res = 0` and iterate strictly 32 times.',
          'Shift `res` left by 1 and OR in `n & 1`.',
          'Unsigned-shift `n` right by 1 (`>>> 1` in JS/Java) so high sign bits fill with 0.',
        ],
        timeReason: 'Fixed 32-iteration bit loop -> O(1).',
        spaceReason: 'Uses scalar integer accumulators only -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why loop 32 times instead of stopping when `n == 0`?',
        answer: 'Stopping early fails to shift remaining trailing positions left, dropping leading zeros of the reversed 32-bit pattern.',
      },
    ],
  },
  'dsa-fnd-15': {
    approaches: {
      optimal: {
        approachProse:
          'The Sieve of Eratosthenes marks composite multiples of each discovered prime `p` starting directly at `p * p`, because smaller multiples `p * k` (`k < p`) were already crossed out by smaller prime factors.',
        algorithmSteps: [
          'Handle `n <= 2` returning `0`; allocate boolean sieve `isPrime` sized `n`.',
          'For `p` from `2` while `p * p < n`, if `isPrime[p]` is true, mark every multiple from `p * p` to `n - 1` false.',
          'Count remaining true entries in `[2, n)`.',
        ],
        timeReason: 'Sum of `N / p` over primes <= `sqrt(N)` grows as O(N log log N).',
        spaceReason: 'Boolean sieve array up to `n` -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why check `p * p < n` instead of `p < n`?',
        answer: 'Any composite number `< n` has at least one prime factor `<= sqrt(n)`, so no new composites remain unmarked past `sqrt(n)`.',
      },
    ],
  },
  'dsa-fnd-16': {
    approaches: {
      optimal: {
        approachProse:
          'Instead of converting to a string or risking 32-bit overflow by reversing all digits, extract and reverse only the back half of `x` until `x <= rev`.',
        algorithmSteps: [
          'Reject negative numbers and positive multiples of 10 immediately (`return false`).',
          'While `x > rev`, push `x % 10` onto `rev` and divide `x` by `10`.',
          'Return `x == rev || x == rev // 10` (handles even and odd digit lengths).',
        ],
        timeReason: 'Processes half the base-10 digits of `x` -> O(log10 N).',
        spaceReason: 'Uses only scalar integer variables -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why reject nonzero numbers ending in `0` first?',
        answer: 'No leading-zero positive integer exists, so a palindrome ending in `0` is impossible except `0` itself.',
      },
    ],
  },
  'dsa-fnd-17': {
    approaches: {
      optimal: {
        approachProse:
          'Represent each row, column, and `3x3` sub-box as a 9-bit integer mask. One cell check inspects three bitmasks via bitwise AND and sets the digit bit across all three constraints.',
        algorithmSteps: [
          'Allocate three length-9 integer arrays `rows`, `cols`, and `boxes` initialized to `0`.',
          'For each filled digit `d` at `(r, c)`, compute `bit = 1 << (d - 1)` and box index `(r / 3) * 3 + (c / 3)`.',
          'If any mask already contains `bit`, return `false`; otherwise OR `bit` into all three masks.',
        ],
        timeReason: 'Visits at most all 81 board cells with O(1) bit checks -> O(1).',
        spaceReason: 'Uses 27 integers total regardless of board contents -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Does a valid Sudoku board guarantee solvability?',
        answer: 'No—this checks only current row, column, and box consistency, not whether empty cells can be completed.',
      },
    ],
  },
  'dsa-fnd-18': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain two bitmasks `ones` and `twos` tracking per-bit count modulo 3 (`00 -> 01 -> 10 -> 00`). Elements appearing three times reset every set bit cleanly back to `00`.',
        algorithmSteps: [
          'Initialize `ones = 0` and `twos = 0`.',
          'For each `x`, update `ones = (ones ^ x) & ~twos` so bits seen a 3rd time stay cleared.',
          'Update `twos = (twos ^ x) & ~ones`, then return `ones` after the loop.',
        ],
        timeReason: 'Single pass with O(1) bitwise transitions per integer -> O(N).',
        spaceReason: 'Only two integer variables `ones` and `twos` -> O(1).',
      },
    },
    faqs: [
      {
        question: 'What is the more intuitive alternative if you forget the `ones/twos` formula?',
        answer: 'Sum bits across all elements at each of the 32 bit positions modulo 3 (`O(32 * N)`) and reconstruct the unique number bit by bit.',
      },
    ],
  },
  'dsa-fnd-19': {
    approaches: {
      optimal: {
        approachProse:
          'Count supply characters in `magazine` inside a fixed 26-letter frequency table, then decrement for each needed letter in `ransomNote` and fail immediately if any balance turns negative.',
        algorithmSteps: [
          'Early return `false` if `len(ransomNote) > len(magazine)`.',
          'Increment `freq[ch - a]` for every character in `magazine`.',
          'Decrement for every character in `ransomNote`, returning `false` on `< 0`.',
        ],
        timeReason: 'Linear scan across both strings -> O(M + N).',
        spaceReason: 'Fixed 26-slot integer array -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why check length upfront?',
        answer: 'If `ransomNote` has more characters than `magazine`, construction is impossible regardless of character distribution.',
      },
    ],
  },
  'dsa-fnd-20': {
    approaches: {
      optimal: {
        approachProse:
          'Roman numerals add left-to-right except when a smaller symbol precedes a larger one (e.g. `IV`, `IX`, `CM`). Looking ahead one character handles all subtractive pairs uniformly without special cases.',
        algorithmSteps: [
          'Map each Roman symbol `I, V, X, L, C, D, M` to its integer value.',
          'Loop `i` from `0` to `n - 1` comparing `val[s[i]]` against `val[s[i + 1]]`.',
          'Subtract `val[s[i]]` when smaller than the next symbol, otherwise add it.',
        ],
        timeReason: 'Visits each symbol once -> O(N).',
        spaceReason: 'Constant 7-entry symbol table -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Could an alternative scan go right-to-left?',
        answer: 'Yes—track `prev` from the right end: subtract `curr` whenever `curr < prev`, otherwise add `curr` and set `prev = curr`.',
      },
    ],
  },
  'dsa-arr-14': {
    approaches: {
      optimal: {
        approachProse:
          'Extend sorted `3Sum` by fixing two sorted outer anchors `i < j` (skipping consecutive duplicates and applying tight min/max sum bounds) and solving the remaining pair with converging `l < r` pointers.',
        algorithmSteps: [
          'Sort `nums` ascending so duplicates are adjacent and two-pointer monotonicity holds.',
          'Fix outer indices `i` and `j`, skipping duplicates and pruning via smallest/largest 4-sums.',
          'Sweep `l = j + 1, r = n - 1` inward and skip duplicate values whenever `sum == target`.',
        ],
        timeReason: 'Two nested anchor loops plus O(N) two-pointer sweep -> O(N^3).',
        spaceReason: 'Sorts in place with scalar indices -> O(1) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'Why watch out for 32-bit integer overflow in C++/Java?',
        answer: 'Elements up to `10^9` can sum past `2^31 - 1`; cast sums or `need = (long)target - nums[i] - nums[j]` to 64-bit integers.',
      },
    ],
  },
  'dsa-arr-16': {
    approaches: {
      optimal: {
        approachProse:
          'Filling `nums1` from the front overwrites unread values in `[0..m-1]`. Filling backward from `m + n - 1` guarantees untouched buffer space is always consumed safely in one pass.',
        algorithmSteps: [
          'Set read pointers `i = m - 1`, `j = n - 1`, and `write = m + n - 1`.',
          'While `j >= 0`, write the larger of `nums1[i]` (if `i >= 0`) and `nums2[j]`.',
          'Stop as soon as `j < 0`, because remaining prefix elements of `nums1` are already in place.',
        ],
        timeReason: 'Each element in `nums1` and `nums2` is moved once -> O(M + N).',
        spaceReason: 'Merges entirely inside existing buffer `nums1` -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why does the loop check `while (j >= 0)` instead of `i >= 0 || j >= 0`?',
        answer: 'Once all `n` elements of `nums2` are placed, any unvisited elements at indices `0..i` in `nums1` already occupy their final sorted slots.',
      },
    ],
  },
  'dsa-arr-17': {
    approaches: {
      optimal: {
        approachProse:
          'Because duplicates are contiguous in a sorted array, maintain a `write` boundary for unique elements and copy `nums[read]` only when it differs from `nums[write - 1]`.',
        algorithmSteps: [
          'Handle empty `nums` returning `0`; initialize `write = 1`.',
          'Scan `read` from `1` to `n - 1` comparing against the last written unique element `nums[write - 1]`.',
          'On mismatch, assign `nums[write] = nums[read]` and increment `write`.',
        ],
        timeReason: 'Single forward scan with `read` and `write` pointers -> O(N).',
        spaceReason: 'Modifies `nums` in-place -> O(1).',
      },
    },
    faqs: [
      {
        question: 'How does this generalize to "at most 2 duplicates allowed"?',
        answer: 'Start `write = 2` and compare `nums[read] != nums[write - 2]` instead of `write - 1`.',
      },
    ],
  },
  'dsa-arr-18': {
    approaches: {
      optimal: {
        approachProse:
          'Squares of a sorted array with negatives form a U-shape (largest squares sit at the far left or far right). Placing larger end squares backward avoids sorting entirely.',
        algorithmSteps: [
          'Allocate result array `res` of length `n` and set `l = 0, r = n - 1, write = n - 1`.',
          'Compare `nums[l]^2` vs `nums[r]^2` and store the larger at `res[write]`.',
          'Advance `l` or decrement `r` and move `write` backward until `l > r`.',
        ],
        timeReason: 'Every element is inspected once from outside in -> O(N).',
        spaceReason: 'Output array size `n` with constant extra pointers -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why write backward instead of locating zero and merging outward?',
        answer: 'Both run in O(N), but filling from `n - 1` down skips binary searching the sign-change pivot.',
      },
    ],
  },
  'dsa-arr-19': {
    approaches: {
      optimal: {
        approachProse:
          'Holding a stock across any upward run `a -> b -> c` earns `(c - a) = (b - a) + (c - b)`. Summing every positive adjacent gain `prices[i] - prices[i - 1]` captures optimal total profit.',
        algorithmSteps: [
          'Initialize `profit = 0`.',
          'Iterate `i` from `1` to `len(prices) - 1`.',
          'Add `prices[i] - prices[i - 1]` to `profit` whenever `prices[i] > prices[i - 1]`.',
        ],
        timeReason: 'Single pass through daily prices -> O(N).',
        spaceReason: 'Tracks scalar `profit` only -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Does buying and selling on the same day change the optimal answer?',
        answer: 'No, same-day buy-sell adds 0 net profit and simply splits an existing ascending segment equivalently.',
      },
    ],
  },
  'dsa-arr-20': {
    approaches: {
      optimal: {
        approachProse:
          'Map `0 -> -1` and `1 -> +1` so a subarray with equal 0s and 1s has sum `0`. Whenever the running balance repeats an earlier prefix balance, the span between them has zero net change.',
        algorithmSteps: [
          'Seed HashMap `firstSeen = { 0: -1 }` and set `balance = 0, best = 0`.',
          'Scan `nums`, incrementing `balance` by `+1` on `1` and `-1` on `0`.',
          'Update `best = max(best, i - firstSeen[balance])` if seen before, otherwise record earliest index `i`.',
        ],
        timeReason: 'Single pass with O(1) HashMap lookup per index -> O(N).',
        spaceReason: 'Stores at most `n + 1` distinct balance values -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why store only the first index for each balance value?',
        answer: 'To maximize `i - j`, we always want the smallest (earliest) index `j` having the same cumulative balance.',
      },
    ],
  },
  'dsa-str-14': {
    approaches: {
      optimal: {
        approachProse:
          'Standard sliding window shrinks deterministically only for monotonic `"at most K"` predicates. Computing `atMost(k) - atMost(k - 1)` extracts the exact count of subarrays with `k` distinct integers.',
        algorithmSteps: [
          'Write helper `atMost(limit)` returning subarrays with `<= limit` distinct numbers.',
          'Expand `right`, shrink `left` while `distinct > limit`, and add `right - left + 1` subarrays ending at `right`.',
          'Return `atMost(k) - atMost(k - 1)`.',
        ],
        timeReason: 'Executes two linear sliding windows over `nums` -> O(N).',
        spaceReason: 'Frequency map holds at most `k + 1` active distinct values -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why does `total += right - left + 1` work in `atMost(limit)`?',
        answer: 'Once `[left..right]` satisfies `<= limit` distinct integers, every suffix `[p..right]` for `left <= p <= right` also has `<= limit` distinct integers.',
      },
    ],
  },
  'dsa-str-15': {
    approaches: {
      optimal: {
        approachProse:
          'Use a read pointer to measure each contiguous run length `count` while a write pointer emits the character and its base-10 digit characters in-place (`write <= read` always holds).',
        algorithmSteps: [
          'Initialize `write = 0` and scan runs with `read` from `0` to `n - 1`.',
          'Count matching characters equal to `chars[read]` and write `chars[write++] = ch`.',
          'If `count > 1`, convert `count` to string digits and write each digit at `chars[write++]`.',
        ],
        timeReason: 'Each character is visited once by `read` -> O(N).',
        spaceReason: 'Compresses directly into input array `chars` -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Can `write` ever overtake `read` and clobber unread characters?',
        answer: 'Never: runs of length 1 emit 1 char (`delta = 0`), runs of 2..9 emit 2 chars, and runs of `>= 10` emit at most `1 + floor(log10(L)) + 1 <= L` chars.',
      },
    ],
  },
  'dsa-str-16': {
    approaches: {
      optimal: {
        approachProse:
          'Splitting on whitespace or reversing the whole string followed by compacting spaces and reversing each word restores reversed word order while stripping leading, trailing, and duplicate spaces.',
        algorithmSteps: [
          'Trim outer spaces and split/scan maximal non-space word tokens.',
          'Reverse the sequence of tokens (or reverse buffer + each compacted token in C++).',
          'Join tokens with a single space separator.',
        ],
        timeReason: 'Linear scan and token reversal across string length `n` -> O(N).',
        spaceReason: 'Holds trimmed/joined output string (`O(1)` extra in-place on mutable C++ strings) -> O(N).',
      },
    },
    faqs: [
      {
        question: 'What subtle bug happens if you split with `.split(" ")` without regex?',
        answer: 'Consecutive spaces produce empty tokens `""`, inserting extra spaces in the joined output.',
      },
    ],
  },
  'dsa-str-17': {
    approaches: {
      optimal: {
        approachProse:
          'Isomorphism requires a one-to-one bijection between characters of `s` and `t`: neither can one `s` char map to two `t` chars, nor can two `s` chars collapse onto one `t` char.',
        algorithmSteps: [
          'Verify `len(s) == len(t)`; maintain two last-seen index maps `s -> t` and `t -> s` (or matching index signatures).',
          'At each index `i`, check both directions agree on existing mappings.',
          'Record the pair `(s[i], t[i])` and return `true` if the full pass succeeds.',
        ],
        timeReason: 'Single pass over `s` and `t` with O(1) map checks -> O(N).',
        spaceReason: 'Fixed ASCII/character mapping size -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why does checking only `s -> t` fail on `"ab"` and `"aa"`?',
        answer: 'Because `a -> a` and `b -> a` both give `a` without conflict in `s -> t`, violating injectivity.',
      },
    ],
  },
  'dsa-str-18': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain a variable sliding window `[left..right]` whose character frequency map stays `<= k` distinct keys. Shrink from `left` whenever `len(freq) > k` and record maximum valid width.',
        algorithmSteps: [
          'Return `0` immediately when `k <= 0`.',
          'Expand `right`, incrementing `freq[s[right]]`.',
          'While `len(freq) > k`, decrement `freq[s[left]]`, delete zero-count keys, increment `left`, then update `best`.',
        ],
        timeReason: 'Each pointer `left` and `right` advances at most `n` times -> O(N).',
        spaceReason: 'Map holds at most `k + 1` distinct keys -> O(K).',
      },
    },
    faqs: [
      {
        question: 'Why is deleting zero-count keys mandatory?',
        answer: 'Map size checks the count of distinct active characters inside the window; leftover zero entries overcount distinct keys.',
      },
    ],
  },
  'dsa-str-19': {
    approaches: {
      optimal: {
        approachProse:
          'Counting subarrays with exactly `k` odd numbers converts via `atMostOdds(k) - atMostOdds(k - 1)` into two clean `O(1)`-space sliding windows tracking `odds` count.',
        algorithmSteps: [
          'Define `atMostOdds(limit)` counting subarrays with `<= limit` odd elements (`x & 1`).',
          'Slide `right`, shrink `left` while `odds > limit`, and accumulate `right - left + 1`.',
          'Return `atMostOdds(k) - atMostOdds(k - 1)`.',
        ],
        timeReason: 'Two linear sliding passes over `nums` -> O(N).',
        spaceReason: 'Maintains scalar counters without a prefix-sum map -> O(1).',
      },
    },
    faqs: [
      {
        question: 'What is the alternative single-pass solution?',
        answer: 'Replace numbers with `x & 1` and count prefix sums equal to `odds - k` in a HashMap/array in `O(N)` time and `O(N)` space.',
      },
    ],
  },
  'dsa-str-20': {
    approaches: {
      optimal: {
        approachProse:
          'Every palindrome mirrors around one of `2N - 1` centers (`N` single-character odd centers and `N - 1` between-character even centers). Expanding outward counts every valid palindrome in `O(1)` extra space.',
        algorithmSteps: [
          'Iterate `center` from `0` to `2 * n - 2`, deriving `l = center // 2` and `r = l + (center % 2)`.',
          'While `l >= 0`, `r < n`, and `s[l] == s[r]`, increment `total` and expand `l--, r++`.',
          'Return accumulated `total` across all centers.',
        ],
        timeReason: 'At most `2N - 1` centers, each expanding up to `O(N)` -> O(N^2).',
        spaceReason: 'Uses only index variables -> O(1).',
      },
    },
    faqs: [
      {
        question: 'When is Manacher algorithm preferred over center expansion?',
        answer: 'Only when `N` reaches `10^5+`, where Manacher achieves `O(N)` worst-case time; for `N <= 1000`, center expansion is simpler and optimal.',
      },
    ],
  },
  'dsa-bs-12': {
    approaches: {
      optimal: {
        approachProse:
          'Binary search the cut position `i` in the smaller array `nums1` (`j = half - i` follows automatically in `nums2`) until every left element is `<=` every right element (`aL <= bR && bL <= aR`).',
        algorithmSteps: [
          'Ensure `len(nums1) <= len(nums2)` so search runs over `min(M, N)` cuts and `j` stays in bounds.',
          'Binary search `i` in `[0, m]` with `j = (m + n + 1) // 2 - i` and +/-inf sentinels at edges.',
          'Once `aL <= bR` and `bL <= aR`, compute median from `max(aL, bL)` and `min(aR, bR)`.',
        ],
        timeReason: 'Halves candidate cut range `[0..min(M, N)]` each step -> O(log(min(M, N))).',
        spaceReason: 'Constant scalar bounds only -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why enforce `len(nums1) <= len(nums2)` first?',
        answer: 'If `nums1` is longer, `j = half - i` can become negative or exceed `len(nums2)`, breaking array indexing.',
      },
    ],
  },
  'dsa-bs-13': {
    approaches: {
      optimal: {
        approachProse:
          'Whether `nums` can be partitioned into `<= k` contiguous subarrays with max sum `<= M` is monotonic in `M`. Binary search `M` in `[max(nums), sum(nums)]` with an `O(N)` greedy packer.',
        algorithmSteps: [
          'Initialize bounds `lo = max(nums)` and `hi = sum(nums)`.',
          'For candidate `mid`, greedily extend current subarray until adding `x` exceeds `mid`, then start a new subarray.',
          'If `subarrays <= k`, lower `hi = mid`; else raise `lo = mid + 1`.',
        ],
        timeReason: 'Runs `O(log(sum))` binary steps of an `O(N)` feasibility scan -> O(N log(sum(nums))).',
        spaceReason: 'Only scalar accumulators used -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Does allowing fewer than `k` subarrays break anything?',
        answer: 'No—if `nums` fits in fewer than `k` chunks under max `mid`, splitting existing chunks further never increases any subarray sum (with non-negative numbers).',
      },
    ],
  },
  'dsa-bs-14': {
    approaches: {
      optimal: {
        approachProse:
          'When duplicates exist, `nums[l] == nums[mid] == nums[r]` hides which half is sorted. Shrinking `l++, r--` peels matching boundary duplicates cleanly before applying rotated binary search.',
        algorithmSteps: [
          'Check `nums[mid] == target` first and return `true` immediately.',
          'If `nums[l] == nums[mid] == nums[r]`, increment `l` and decrement `r` and continue.',
          'Identify sorted side (`nums[l] <= nums[mid]` or right half) and discard the half outside `[target]`.',
        ],
        timeReason: 'Halves search space on average; degrades only when all elements equal -> O(log N) avg.',
        spaceReason: 'Iterative pointers only -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why cannot duplicate rotated search guarantee O(log N) worst-case?',
        answer: 'On inputs like `[1, 1, 1, 2, 1, 1, 1]`, both ends match `mid`, forcing linear shrinking `l++, r--` until the outlier appears.',
      },
    ],
  },
  'dsa-bs-15': {
    approaches: {
      optimal: {
        approachProse:
          'If `m * k > len(bloomDay)`, making `m` bouquets is impossible (`-1`). Otherwise flower readiness increases monotonically with days, letting us binary search `[min(bloomDay), max(bloomDay)]`.',
        algorithmSteps: [
          'Check `m * k > n` early to return `-1` without overflowing 32-bit multiplication.',
          'Define `feasible(day)` resetting adjacent count whenever `d > day` and incrementing bouquets at `k`.',
          'Binary search minimum `day` achieving `bouquets >= m`.',
        ],
        timeReason: 'Linear `O(N)` check inside `O(log(maxDay - minDay))` search -> O(N log(max - min)).',
        spaceReason: 'Constant counters -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why must `adj` reset to `0` on an unbloomed flower?',
        answer: 'Each bouquet strictly requires `k` adjacent bloomed flowers in a contiguous block.',
      },
    ],
  },
  'dsa-bs-16': {
    approaches: {
      optimal: {
        approachProse:
          'Both existing target lookup and sorted insertion reduce identically to finding the lower bound: the smallest index `lo` in `[0..n]` where `nums[lo] >= target`.',
        algorithmSteps: [
          'Set half-open range `lo = 0, hi = len(nums)`.',
          'While `lo < hi`, inspect `mid = lo + (hi - lo) // 2`.',
          'If `nums[mid] >= target`, move `hi = mid`; else set `lo = mid + 1`. Return `lo`.',
        ],
        timeReason: 'Halves search window per comparison -> O(log N).',
        spaceReason: 'Iterative binary search variables -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why initialize `hi = len(nums)` instead of `len(nums) - 1`?',
        answer: 'When `target` is greater than every array element, the valid insertion index is `len(nums)`.',
      },
    ],
  },
  'dsa-bs-17': {
    approaches: {
      optimal: {
        approachProse:
          'Start at the top-right corner `(0, cols - 1)`: everything left is smaller and everything below is larger, so every comparison rules out either the entire current row or current column.',
        algorithmSteps: [
          'Initialize `r = 0` and `c = cols - 1`.',
          'If `matrix[r][c] == target`, return `true`.',
          'If `matrix[r][c] > target`, move left `c--`; otherwise move down `r++` until out of bounds.',
        ],
        timeReason: 'Each step eliminates a row (`M`) or column (`N`) -> O(M + N).',
        spaceReason: 'Uses only row/column cursor coordinates -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Which matrix corners work for staircase elimination?',
        answer: 'Top-right (`c--` / `r++`) and bottom-left (`r--` / `c++`) both provide opposite monotonic directions.',
      },
    ],
  },
  'dsa-bs-18': {
    approaches: {
      optimal: {
        approachProse:
          'Any `k` closest elements in a sorted array form a contiguous subarray `[start .. start + k - 1]`. Binary search `start` in `[0, n - k]` by comparing the outer candidates `arr[mid]` vs `arr[mid + k]`.',
        algorithmSteps: [
          'Bound starting index `lo = 0, hi = len(arr) - k`.',
          'Check signed distance comparison `x - arr[mid] > arr[mid + k] - x` (without `abs` so monotonic shifts stay exact).',
          'Advance `lo = mid + 1` if `arr[mid + k]` is strictly closer, else `hi = mid`; slice `arr[lo : lo + k]`.',
        ],
        timeReason: 'Binary search over `N - K` starting positions plus O(K) slice copy -> O(log(N - K) + K).',
        spaceReason: 'No heap or auxiliary sort needed -> O(1) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'Why compare `x - arr[mid] > arr[mid + k] - x` instead of `abs(...)`?',
        answer: 'Using `abs` breaks monotonicity when `x` lies completely left of `arr[mid]` or completely right of `arr[mid + k]` with equal distances.',
      },
    ],
  },
  'dsa-bs-19': {
    approaches: {
      optimal: {
        approachProse:
          'Sort `potions` ascending once. For each spell strength `sp`, compute the ceiling minimum potion needed (`ceil(success / sp)`) and count potions from `lower_bound(need)` to the end.',
        algorithmSteps: [
          'Sort a copy (or original) of `potions` ascending.',
          'For each spell `sp`, compute `need = (success + sp - 1) // sp` in integer arithmetic.',
          'Binary search first `potions[idx] >= need` and push `m - idx`.',
        ],
        timeReason: 'Sorting `potions` plus `N` binary searches -> O((N + M) log M).',
        spaceReason: 'Sorts in place / copy with O(1) search state -> O(1) auxiliary space.',
      },
    },
    faqs: [
      {
        question: 'Why avoid `spells[i] * potions[mid]` multiplication in JS/C++/Java if using 32-bit ints?',
        answer: 'Computing `(success + sp - 1) / sp` prevents `int32` multiplication overflow, or cast the product to 64-bit `long` / `long long`.',
      },
    ],
  },
  'dsa-bs-20': {
    approaches: {
      optimal: {
        approachProse:
          'Because each student must hold a contiguous sequence of books (`>= 1` book each), feasible page caps `limit` are monotonic: binary search `[max(pages), sum(pages)]` for the lowest feasible cap.',
        algorithmSteps: [
          'Return `-1` immediately if `m > len(pages)`.',
          'Set `lo = max(pages)`, `hi = sum(pages)`.',
          'Greedily pack contiguous books up to `mid`; if `students <= m`, lower `hi = mid`, else raise `lo = mid + 1`.',
        ],
        timeReason: 'Runs `O(log(sum))` feasibility checks of cost `O(N)` -> O(N log(sum(pages))).',
        spaceReason: 'Constant scalar accumulators -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why is `m > len(pages)` impossible even if `m <= totalPages`?',
        answer: 'Each student must be allocated at least one whole book, so having more students than books always leaves a student empty-handed.',
      },
    ],
  },
  'dsa-llq-14': {
    approaches: {
      optimal: {
        approachProse:
          'Only a rightward asteroid (`> 0`) followed by a leftward asteroid (`< 0`) can collide. Simulate surviving asteroids with a stack resolving leftward impacts against positive stack tops.',
        algorithmSteps: [
          'Maintain stack of surviving asteroids traveling left or uncontested right.',
          'When incoming `a < 0` meets positive `stack[-1]`, pop smaller survivors (`top < -a`), explode both on `top == -a`, or mark `a` destroyed on `top > -a`.',
          'Push `a` only if it survives all collisions.',
        ],
        timeReason: 'Each asteroid enters and leaves the stack at most once -> O(N).',
        spaceReason: 'Stack stores surviving asteroids -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Do `[-5, 10]` ever collide?',
        answer: 'No—`-5` moves left while `10` moves right away from each other.',
      },
    ],
  },
  'dsa-llq-15': {
    approaches: {
      optimal: {
        approachProse:
          'Find the middle via slow/fast pointers (or converging ends on serialized sequence), reverse the second half in-place, compare nodes, and optionally restore the list.',
        algorithmSteps: [
          'Advance `slow` 1 step and `fast` 2 steps to locate the midpoint of the sequence.',
          'Reverse the suffix from `slow` onward (or compare from left and right endpoints cleanly).',
          'Return `false` on first value mismatch, otherwise `true`.',
        ],
        timeReason: 'Linear scan from ends / midpoint -> O(N).',
        spaceReason: 'In-place pointer comparison -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why is O(1) space important on linked lists vs copying into an array?',
        answer: 'Reversing the second half directly on list pointers avoids allocating an extra `O(N)` buffer when given a pointer head.',
      },
    ],
  },
  'dsa-llq-16': {
    approaches: {
      optimal: {
        approachProse:
          'Scan `nums2` with a monotonic decreasing stack: every new element `x` pops all smaller elements waiting on the stack and records `x` as their Next Greater Element.',
        algorithmSteps: [
          'Iterate through `nums2`, popping stack values `< x` and storing `nxt[popped] = x`.',
          'Push `x` onto the monotonic stack.',
          'Map each value in `nums1` via `nxt.get(v, -1)`.',
        ],
        timeReason: 'Each element of `nums2` is pushed/popped once plus `O(N)` map lookup -> O(N + M).',
        spaceReason: 'Stack and Next-Greater map over `nums2` -> O(M).',
      },
    },
    faqs: [
      {
        question: 'Why does popping on `< x` preserve monotonicity?',
        answer: 'Any elements left on the stack are `>= x`, preserving a non-increasing stack invariant.',
      },
    ],
  },
  'dsa-llq-17': {
    approaches: {
      optimal: {
        approachProse:
          'Split the sequence at its midpoint, reverse the second half, and weave elements alternatingly from front and back (`L0, Ln, L1, Ln-1, ...`).',
        algorithmSteps: [
          'Locate midpoint or track front `l = 0` and tail `r = n - 1` of the sequence.',
          'Emit `head[l]`, then `head[r]` when `l != r`, advancing `l++` and `r--`.',
          'Repeat until `l > r`.',
        ],
        timeReason: 'Emits each of the `n` nodes in order once -> O(N).',
        spaceReason: 'In-place pointer relinking on nodes -> O(1) auxiliary pointers.',
      },
    },
    faqs: [
      {
        question: 'What happens to the middle element on odd-length inputs?',
        answer: 'When `l == r`, only `head[l]` is emitted so the center node appears once at the end.',
      },
    ],
  },
  'dsa-llq-18': {
    approaches: {
      optimal: {
        approachProse:
          'Digits stored in least-significant-first order align directly for ripple-carry addition from index 0 onward while `l1`, `l2`, or nonzero `carry` remains.',
        algorithmSteps: [
          'Initialize cursors `i = 0, j = 0, carry = 0`.',
          'At each step sum `carry + l1[i] + l2[j]` (defaulting missing positions to `0`).',
          'Append `sum % 10`, update `carry = sum // 10`, and stop once both lists and `carry` finish.',
        ],
        timeReason: 'Loops strictly `max(len(l1), len(l2)) + 1` times -> O(max(N, M)).',
        spaceReason: 'Stores output digits matching sum length -> O(max(N, M)).',
      },
    },
    faqs: [
      {
        question: 'What common edge case do candidates miss at the end of addition?',
        answer: 'Forgetting `while (... || carry)` drops the final carry digit in sums like `99 + 1 -> [0, 0, 1]`.',
      },
    ],
  },
  'dsa-llq-19': {
    approaches: {
      optimal: {
        approachProse:
          'Sort cars descending by starting position toward `target`. A trailing car merges into the ahead fleet iff its arrival time `(target - pos) / speed` is `<=` the ahead fleet ETA.',
        algorithmSteps: [
          'Pair `(position[i], speed[i])` and sort descending by starting `position`.',
          'Compute `eta = (target - pos) / speed` for each car.',
          'Whenever `eta > slowestEta`, increment `fleets` and update `slowestEta = eta`.',
        ],
        timeReason: 'Sorting `N` cars dominates single linear scan -> O(N log N).',
        spaceReason: 'Sorted `(position, speed)` pairs -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why must arrival time use floating-point division rather than integer division?',
        answer: 'Truncating remainders collapses cars arriving at slightly different fractional times (`3.2` vs `3.8`) into the same fleet wrongly.',
      },
    ],
  },
  'dsa-llq-20': {
    approaches: {
      optimal: {
        approachProse:
          'Parse left-to-right with an explicit frame stack storing `(priorString, repeatCount)` whenever `[` opens, then pop and append `repeatCount * cur` when `]` closes.',
        algorithmSteps: [
          'Accumulate multi-digit multiplier `num = num * 10 + digit`.',
          'On `[`, push `(cur, num)` onto the stack and reset `cur = "", num = 0`.',
          'On `]`, pop `(prev, k)` and set `cur = prev + cur.repeat(k)`.',
        ],
        timeReason: 'Each character is parsed once and decoded segments are constructed linearly -> O(output).',
        spaceReason: 'Stack holds nested frames plus decoded string buffer -> O(output).',
      },
    },
    faqs: [
      {
        question: 'Why must `num = num * 10 + d` be used instead of reading a single char digit?',
        answer: 'Multipliers like `10[a]` or `100[leetcode]` span multiple consecutive digit characters before `[`.',
      },
    ],
  },
  'dsa-rec-12': {
    approaches: {
      optimal: {
        approachProse:
          'Backtrack from `(0, 0)` exploring `D, L, R, U` in lexicographical order, marking visited grid cells temporarily to prevent cycles so the first valid paths emit already sorted.',
        algorithmSteps: [
          'Return `[]` early if start `(0, 0)` or destination `(n-1, n-1)` is blocked (`0`).',
          'Mark `(r, c)` visited, recurse strictly in `D -> L -> R -> U` direction order, and unmark on backtrack.',
          'Record joined direction string whenever reaching `(n - 1, n - 1)`.',
        ],
        timeReason: 'Up to 3 unvisited branches per step across `N^2` grid cells -> O(3^(N^2)).',
        spaceReason: 'Recursion depth and visited board -> O(N^2).',
      },
    },
    faqs: [
      {
        question: 'Why try `D, L, R, U` specifically?',
        answer: 'Alphabetical ordering (`D < L < R < U`) produces all paths in sorted lexicographical order without needing a final sort.',
      },
    ],
  },
  'dsa-rec-13': {
    approaches: {
      optimal: {
        approachProse:
          'Sort `nums` and track `used[i]`. Skip choosing duplicate value `nums[i]` when `nums[i] == nums[i - 1]` and `!used[i - 1]` so identical values only enter a position left-to-right.',
        algorithmSteps: [
          'Sort `nums` ascending and allocate boolean `used` array.',
          'At each recursion slot, skip index `i` if `used[i]` or if `i > 0 && nums[i] == nums[i-1] && !used[i-1]`.',
          'Emit permutation when `len(cur) == len(nums)`.',
        ],
        timeReason: 'Generates at most `N!` unique permutations with O(N) copy -> O(N * N!).',
        spaceReason: 'Recursion depth `O(N)` plus `used` flags -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why is `!used[i - 1]` critical in the duplicate condition?',
        answer: 'It blocks starting a new sibling branch with the 2nd copy before the 1st copy was picked at the same depth, while still allowing deeper recursion to pick both.',
      },
    ],
  },
  'dsa-rec-14': {
    approaches: {
      optimal: {
        approachProse:
          'Partition digits into 4 octets (`1..3` digits each), pruning branches where remaining digits cannot fit remaining octets (`remParts..3*remParts`) or violate `0..255` / no-leading-zero rules.',
        algorithmSteps: [
          'Prune immediately if remaining characters `< remParts` or `> remParts * 3`.',
          'Try segment lengths `1..3`; skip segments `> 255` or length `> 1` starting with `"0"`.',
          'Once 4 valid segments consume the string, join with `"."`.',
        ],
        timeReason: 'At most `3^4 = 81` IP partition trees independent of input length -> O(3^4).',
        spaceReason: 'Constant 4-segment recursion stack -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Are `"0.0.0.0"` valid octets?',
        answer: 'Yes—a single `"0"` segment (`len == 1`) is valid; only multi-character segments beginning with `"0"` like `"01"` or `"00"` are invalid.',
      },
    ],
  },
  'dsa-rec-15': {
    approaches: {
      optimal: {
        approachProse:
          'Avoid post-hoc parsing by propagating running `val` and `prev` operand: addition/subtraction update directly, while multiplication rolls back `prev` (`val - prev + prev * cur`) to honor precedence.',
        algorithmSteps: [
          'Split multi-digit operand `cur` stopping if `num[idx] == "0"` on length `> 1`.',
          'For first operand at `idx == 0`, recurse without operator (`val = cur, prev = cur`).',
          'Branch `+`, `-`, and `*` (passing `val - prev + prev * cur` and `prev * cur` for `*`).',
        ],
        timeReason: 'Up to 4 choices (`no-op, +, -, *`) between digits -> O(4^N).',
        spaceReason: 'Expression string and call stack of depth `N` -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why pass `prev = -cur` on subtraction?',
        answer: 'If `2 - 3` is followed by `* 4`, rolling back `prev = -3` yields `val - (-3) + (-3 * 4) = -10`, which accurately computes `2 - (3 * 4)`.',
      },
    ],
  },
  'dsa-rec-16': {
    approaches: {
      optimal: {
        approachProse:
          'Backtrack strictly over increasing digits `start..9` to eliminate permutation duplicates, pruning immediately when chosen digit `d` exceeds remaining sum `rem`.',
        algorithmSteps: [
          'Recurse with `start = 1`, current digit list `cur`, and remaining sum `n`.',
          'When `len(cur) == k`, append copy of `cur` iff `rem == 0`.',
          'Loop `d` from `start` to `9`, breaking early when `d > rem`.',
        ],
        timeReason: 'Visits at most `C(9, k)` subsets of `{1..9}` with O(k) leaf copy -> O(C(9, k) * k).',
        spaceReason: 'Recursion depth bounded by `k <= 9` -> O(k).',
      },
    },
    faqs: [
      {
        question: 'Why break when `d > rem`?',
        answer: 'Since candidates `start..9` increase monotonically, every larger digit also exceeds `rem`.',
      },
    ],
  },
  'dsa-rec-17': {
    approaches: {
      optimal: {
        approachProse:
          'Partitioning `nums` into positive subset `P` and negative subset `N` satisfies `sum(P) - sum(N) = target`, giving `sum(P) = (sum(nums) + target) / 2`. Count subsets summing to `P` with 1D reverse DP.',
        algorithmSteps: [
          'Return `0` if `abs(target) > sum(nums)` or `(sum + target)` is odd.',
          'Set `pos = (sum + target) // 2` and initialize `dp[0] = 1`.',
          'For every `x` in `nums`, update `dp[s] += dp[s - x]` descending from `pos` down to `x` (handles `x = 0` properly!).',
        ],
        timeReason: 'Fills 1D DP array of size `pos` across `N` items -> O(N * S).',
        spaceReason: 'Single 1D array of size `pos + 1` -> O(S).',
      },
    },
    faqs: [
      {
        question: 'How does reverse DP automatically double counts when an element is `0`?',
        answer: 'When `x = 0`, `dp[s] += dp[s - 0]` doubles every `dp[s]` (`2 * dp[s]`), matching `+0` and `-0` choices.',
      },
    ],
  },
  'dsa-rec-18': {
    approaches: {
      optimal: {
        approachProse:
          'Sort `nums` descending to trigger contradictions immediately, and eliminate symmetric bucket searches by skipping identical bucket sums and breaking after placing into an empty bucket.',
        algorithmSteps: [
          'Check `sum(nums) % k == 0` and sort `nums` descending; return `false` if `nums[0] > target`.',
          'Assign `nums[idx]` into bucket `b` if `buckets[b] + val <= target`, skipping duplicate `buckets[b]` sums at this depth.',
          'After backtracking `buckets[b]` down to `0`, break out of loop because all subsequent empty buckets are symmetric.',
        ],
        timeReason: 'Heavy symmetry and descending pruning reduce exponential branching dramatically -> O(k^N) pruned.',
        spaceReason: 'Recursion stack depth `N` plus `k` bucket sums -> O(N + k).',
      },
    },
    faqs: [
      {
        question: 'Why does breaking when `buckets[b] == 0` stay exact?',
        answer: 'If placing `nums[idx]` into the first empty bucket cannot complete a valid partition, placing it into another identical empty bucket is purely a permutation of bucket indices.',
      },
    ],
  },
  'dsa-rec-19': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain three 9-bit masks per row, column, and 3x3 box so testing candidate digits `1..9` for any empty cell runs in `O(1)` bitwise operations during backtracking.',
        algorithmSteps: [
          'Pre-populate `rows`, `cols`, and `boxes` bitmasks and collect empty cell coordinates.',
          'At empty `(r, c)`, compute `used = rows[r] | cols[c] | boxes[b]` and test `1..9` with `(used & (1 << d)) == 0`.',
          'Commit bitmasks + board value, recurse, and XOR bitmasks back on failure.',
        ],
        timeReason: 'Pruned by O(1) bitwise conflict checking -> O(9^E) pruned.',
        spaceReason: 'Bitmasks and recursion list bounded by 81 cells -> O(81).',
      },
    },
    faqs: [
      {
        question: 'How can Sudoku Solver speed up further on hard puzzles?',
        answer: 'Always branch on the empty cell with the Minimum Remaining Values (fewest allowed bits in `~used`).',
      },
    ],
  },
  'dsa-rec-20': {
    approaches: {
      optimal: {
        approachProse:
          'Digits pass through unchanged while each alphabetic letter creates two branches (`lowercase` and `uppercase`), yielding `2^L` total strings for `L` letters.',
        algorithmSteps: [
          'Convert `s` to a mutable char buffer and recurse on index `idx`.',
          'If `buf[idx]` is alphabetic, branch with lowercase then uppercase and recurse `idx + 1`.',
          'Otherwise recurse directly on `idx + 1` until `idx == len(s)`.',
        ],
        timeReason: 'Builds `2^L` strings of length `N` -> O(N * 2^L).',
        spaceReason: 'Output storage plus depth-`N` call stack -> O(N * 2^L).',
      },
    },
    faqs: [
      {
        question: 'Does branching in-place vs passing a growing string differ?',
        answer: 'Modifying a char buffer in place avoids reallocating partial strings at intermediate recursive frames.',
      },
    ],
  },
  'dsa-tree-13': {
    approaches: {
      optimal: {
        approachProse:
          'Run standard level-order BFS while writing nodes of odd-indexed depths backward (`sz - 1 - i`) directly into preallocated level arrays, avoiding post-level `.reverse()` copies.',
        algorithmSteps: [
          'Deserialize level-order array into child links and push root onto BFS queue.',
          'For each level of size `sz`, place node `i` at `row[i]` when `ltr` is true or `row[sz - 1 - i]` when false.',
          'Toggle `ltr = !ltr` after completing each level.',
        ],
        timeReason: 'Visits every tree node once via BFS -> O(N).',
        spaceReason: 'Queue and output levels hold at most `N` nodes -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Must queue insertion order change on reverse levels?',
        answer: 'No—keep queue enqueueing strictly left-to-right; only flip the write index inside `row`.',
      },
    ],
  },
  'dsa-tree-15': {
    approaches: {
      optimal: {
        approachProse:
          'Serialize both trees with unique value delimiters (`(val,left,right)` and `#` for null children) so subtree equality reduces cleanly to exact substring containment.',
        algorithmSteps: [
          'Reconstruct parent->(left, right) links from both sparse level-order inputs.',
          'Serialize each subtree recursively as `(<val>,<left>,<right>)` with `#` leaf markers.',
          'Check whether `serialize(subRoot)` is a substring of `serialize(root)`.',
        ],
        timeReason: 'Linear tree serialization plus substring check -> O(M + N).',
        spaceReason: 'Serialized representations and recursion stack -> O(M + N).',
      },
    },
    faqs: [
      {
        question: 'Why must values be wrapped in delimiters like `(val,...)`?',
        answer: 'Without opening delimiters around node values, subtree `"2,#,#"` would falsely match inside node `"12,#,#"`.',
      },
    ],
  },
  'dsa-tree-16': {
    approaches: {
      optimal: {
        approachProse:
          'Compare both trees synchronously: equal nodes require matching existence (`null` vs non-null), equal values, identical left subtrees, and identical right subtrees.',
        algorithmSteps: [
          'If both nodes/entries are null/absent, return `true`.',
          'If only one is null or values differ, return `false`.',
          'Compare remaining structure & values across both left and right children.',
        ],
        timeReason: 'Inspects each node pair at most once -> O(N).',
        spaceReason: 'Linear comparison / stack depth up to tree height `H` -> O(H).',
      },
    },
    faqs: [
      {
        question: 'Is `[1, 2]` vs `[1, null, 2]` caught properly?',
        answer: 'Yes—both structural slots and `null` markers encode left-child vs right-child placement distinctly.',
      },
    ],
  },
  'dsa-tree-17': {
    approaches: {
      optimal: {
        approachProse:
          'Subtract each node value from `targetSum` along root-to-node DFS and verify `rem == 0` strictly at leaf nodes (`left == null && right == null`).',
        algorithmSteps: [
          'Return `false` immediately if root is null.',
          'Subtract `node.val` from `rem`; if both children are absent, return `rem == 0`.',
          'Return `true` if either left or right subtree finds a valid leaf sum.',
        ],
        timeReason: 'Visits each node at most once -> O(N).',
        spaceReason: 'Recursion stack proportional to height `H` -> O(H).',
      },
    },
    faqs: [
      {
        question: 'Why cannot an internal node with one child satisfy `rem == 0`?',
        answer: 'Path Sum strictly requires a root-to-leaf path, where a leaf is defined as having zero children.',
      },
    ],
  },
  'dsa-tree-18': {
    approaches: {
      optimal: {
        approachProse:
          'Pass the running ancestor maximum `maxSoFar` top-down during DFS. A node is "good" iff `node.val >= maxSoFar`, avoiding repeated ancestor scans.',
        algorithmSteps: [
          'Handle empty tree returning `0`; start DFS at root with `maxSoFar = root.val`.',
          'Count `+1` when `val >= maxSoFar`, then propagate `max(maxSoFar, val)` to children.',
          'Sum counts returned by left and right subtrees.',
        ],
        timeReason: 'Every node is visited once in preorder -> O(N).',
        spaceReason: 'Call stack depth up to tree height `H` -> O(H).',
      },
    },
    faqs: [
      {
        question: 'What if a descendant equals an ancestor maximum (`3 -> 3`)?',
        answer: 'A node is invalid only if a path ancestor is *strictly greater*, so equal values still count as good.',
      },
    ],
  },
  'dsa-tree-19': {
    approaches: {
      optimal: {
        approachProse:
          'Exploit the BST ordering invariant iteratively: descend left while both `p, q < node.val`, descend right while both `p, q > node.val`, and stop at the first split point.',
        algorithmSteps: [
          'Start cursor `cur` at root node.',
          'If `p < cur.val && q < cur.val`, move `cur = left[cur]`; else if `p > cur.val && q > cur.val`, move `cur = right[cur]`.',
          'Otherwise return `cur.val` as the split-point LCA.',
        ],
        timeReason: 'Follows a single root-to-split path of length `<= H` -> O(H).',
        spaceReason: 'Iterative cursor walk uses no recursion stack -> O(1) iterative.',
      },
    },
    faqs: [
      {
        question: 'What if `p` itself is an ancestor of `q`?',
        answer: 'When `cur == p`, `p` and `q` no longer lie on the same strict side, so the loop terminates and returns `p` directly.',
      },
    ],
  },
  'dsa-tree-20': {
    approaches: {
      optimal: {
        approachProse:
          'Traversing in preorder (`root -> left -> right`), either rewire each node `right` pointer using Morris rightmost-left-predecessor threading (`O(1)` space) or emit preorder sequence directly.',
        algorithmSteps: [
          'Parse binary tree structure from level-order representation.',
          'Push root onto explicit stack (`O(H)` space) or Morris-thread left tail to `node.right`.',
          'Pop nodes pushing right child then left child so preorder emits `root -> left -> right`.',
        ],
        timeReason: 'Every node and edge is visited a constant number of times -> O(N).',
        spaceReason: 'Morris pointer threading uses zero extra stack memory on linked nodes -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Why push `right` before `left` on an iterative preorder stack?',
        answer: 'Stacks are LIFO, so pushing `right` first ensures `left` pops and processes immediately after `root`.',
      },
    ],
  },
  'dsa-heap-13': {
    approaches: {
      optimal: {
        approachProse:
          'Decompose bidirectional neighbor constraints into two independent greedy scans: satisfy left-neighbor increases left-to-right, then take `max` with right-neighbor increases right-to-left.',
        algorithmSteps: [
          'Initialize `candies = [1] * n`.',
          'Left-to-right pass: if `ratings[i] > ratings[i - 1]`, set `candies[i] = candies[i - 1] + 1`.',
          'Right-to-left pass: if `ratings[i] > ratings[i + 1]`, set `candies[i] = max(candies[i], candies[i + 1] + 1)`.',
        ],
        timeReason: 'Two linear passes over `ratings` -> O(N).',
        spaceReason: 'Candies array (compressible to O(1) via slope peak/valley runs) -> O(N) / O(1).',
      },
    },
    faqs: [
      {
        question: 'What happens when two adjacent children have equal ratings `[1, 2, 2]`?',
        answer: 'Equal neighbors have no candy constraint between them, so the third child resets safely to `1` candy (`[1, 2, 1] -> 4`).',
      },
    ],
  },
  'dsa-heap-14': {
    approaches: {
      optimal: {
        approachProse:
          'Squared Euclidean distance `x^2 + y^2` avoids floating-point square roots while preserving exact order; `nth_element` (Quickselect) or sorting returns the `k` closest points cleanly.',
        algorithmSteps: [
          'Evaluate exact integer key `d2 = x * x + y * y` for each point.',
          'Partition around `k`-th smallest distance (or sort by `d2`).',
          'Return the first `k` points.',
        ],
        timeReason: 'Quickselect partitions in expected linear time -> O(N) avg.',
        spaceReason: 'In-place partition around index `k` -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why skip `Math.sqrt` when comparing Euclidean distances?',
        answer: '`sqrt` is strictly increasing for non-negative inputs, so `x^2 + y^2` yields identical ordering faster and without precision drift.',
      },
    ],
  },
  'dsa-heap-15': {
    approaches: {
      optimal: {
        approachProse:
          'Count card frequencies and always start consecutive groups of size `groupSize` from the smallest remaining card value `x`, subtracting `counts[x]` across `x .. x + groupSize - 1`.',
        algorithmSteps: [
          'Return `false` if `len(hand) % groupSize != 0`.',
          'Count frequencies in `counts` and iterate keys in ascending sorted order.',
          'If `counts[x] > 0`, decrement `counts[x + d]` (`d = 0..groupSize-1`) by `counts[x]`, failing on shortage.',
        ],
        timeReason: 'Iterating frequency map keys and consecutive offsets runs linearly -> O(N log N) sort / O(N) with opening-point chains.',
        spaceReason: 'Stores frequency map across unique card values -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why start greedy runs from the minimum available card?',
        answer: 'No card smaller than `minCard` exists, so `minCard` can only act as the start of a consecutive run.',
      },
    ],
  },
  'dsa-heap-16': {
    approaches: {
      optimal: {
        approachProse:
          'If the most frequent character count exceeds `ceil(n / 2)`, separation is impossible. Otherwise place the dominant character at even indices `0, 2, 4, ...` first, then wrap around odd indices.',
        algorithmSteps: [
          'Count frequencies and identify `maxCh` with `maxCnt`; return `""` if `maxCnt > (n + 1) // 2`.',
          'Fill `maxCh` at even positions `0, 2, 4, ...` first.',
          'Place remaining characters incrementing `idx += 2`, wrapping to `idx = 1` once reaching `n`.',
        ],
        timeReason: 'Two linear passes over string length `N` -> O(N).',
        spaceReason: 'Fixed 26-letter frequency table -> O(A).',
      },
    },
    faqs: [
      {
        question: 'Why must the dominant character be placed at index 0 first?',
        answer: 'When `n` is odd (e.g. `aab`), there are `(n + 1) / 2` even slots vs only `n / 2` odd slots, and placing `maxCh` first prevents wrap-around collisions.',
      },
    ],
  },
  'dsa-heap-17': {
    approaches: {
      optimal: {
        approachProse:
          'Sort children by greed `g` and cookies by size `s` ascending. Always give the smallest cookie that satisfies the least-greedy remaining child so larger cookies stay available.',
        algorithmSteps: [
          'Sort `g` and `s` ascending.',
          'Keep pointers `i = 0` (child) and `j = 0` (cookie).',
          'If `s[j] >= g[i]`, assign cookie and increment `i`; always advance `j` until exhausted.',
        ],
        timeReason: 'Sorting both arrays dominates the O(N + M) two-pointer scan -> O(N log N + M log M).',
        spaceReason: 'Sorts in place with scalar pointers -> O(1) extra.',
      },
    },
    faqs: [
      {
        question: 'Why cannot assigning a bigger cookie to an easier child ever help?',
        answer: 'By exchange argument, swapping a larger cookie to satisfy the harder child is always at least as good as giving it to an easier child.',
      },
    ],
  },
  'dsa-heap-18': {
    approaches: {
      optimal: {
        approachProse:
          'Track the last index `last[ch]` of each letter. Scanning left-to-right, expand the active partition right boundary `end = max(end, last[s[i]])` and cut as soon as `i == end`.',
        algorithmSteps: [
          'Record the rightmost index `last[ch]` for every character in `s`.',
          'Walk `i` from `0` to `n - 1` expanding `end = max(end, last[s[i]])`.',
          'When `i == end`, all chars inside `[start..i]` never appear again, so push `i - start + 1` and set `start = i + 1`.',
        ],
        timeReason: 'Two linear scans over string `s` -> O(N).',
        spaceReason: 'Fixed ASCII last-occurrence table -> O(1) alphabet.',
      },
    },
    faqs: [
      {
        question: 'Why maximize number of parts automatically by cutting at `i == end`?',
        answer: 'Cutting at the earliest valid index where no active character extends further maximizes total disjoint segments.',
      },
    ],
  },
  'dsa-heap-19': {
    approaches: {
      optimal: {
        approachProse:
          'Binary search the answer value `mid` in `[matrix[0][0], matrix[n-1][n-1]]`. Because rows and columns are sorted, counting entries `<= mid` takes `O(N)` from bottom-left.',
        algorithmSteps: [
          'Set value search range `lo = matrix[0][0], hi = matrix[n - 1][n - 1]`.',
          'Count matrix values `<= mid` in `O(N)` walking up/right from `(n - 1, 0)`.',
          'If `count >= k`, lower `hi = mid`; else raise `lo = mid + 1`.',
        ],
        timeReason: 'Binary search over matrix range (`<= 32` bits) times `O(N)` staircase count -> O(N log Range).',
        spaceReason: 'Constant scalar bounds -> O(1) auxiliary.',
      },
    },
    faqs: [
      {
        question: 'Is `lo` guaranteed to actually exist inside `matrix` upon convergence?',
        answer: 'Yes—`lo` converges to the smallest integer whose count `>= k`, which only jumps precisely at values present in `matrix`.',
      },
    ],
  },
  'dsa-heap-20': {
    approaches: {
      optimal: {
        approachProse:
          'Sort jobs by ascending deadline and maintain a min-heap of selected job profits. Whenever selected count exceeds the current deadline, evict the smallest-profit job so the running sum stays optimal.',
        algorithmSteps: [
          'Sort `jobs` ascending by `deadline` (`job[1]`).',
          'Push each `profit` (`job[2]`) into a min-heap and add to `total`.',
          'If `heap.size() > deadline`, pop and subtract the minimum profit from `total`.',
        ],
        timeReason: 'Sorting plus `N` heap push/pop operations -> O(N log N).',
        spaceReason: 'Min-heap stores at most `maxDeadline <= N` jobs -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why does sorting by ascending deadline + min-heap beat scanning slot arrays?',
        answer: 'Even with huge sparse deadlines up to `10^9`, heap eviction runs strictly in `O(N log N)` without needing a slot DSU.',
      },
    ],
  },
  'dsa-grp-13': {
    approaches: {
      optimal: {
        approachProse:
          'All valid 8-directional grid steps have uniform weight `1`, so Breadth-First Search from `(0, 0)` finds the shortest clear path upon first reaching `(n - 1, n - 1)`.',
        algorithmSteps: [
          'Check `grid[0][0] == 0 && grid[n - 1][n - 1] == 0`; handle `n == 1` returning `1`.',
          'Enqueue `(0, 0, 1)` marked visited and expand all 8 neighbor directions.',
          'Mark cells visited upon enqueueing and return `dist + 1` as soon as `(n - 1, n - 1)` is reached.',
        ],
        timeReason: 'Visits each of `N^2` grid cells at most once -> O(N^2).',
        spaceReason: 'Visited matrix and BFS queue -> O(N^2).',
      },
    },
    faqs: [
      {
        question: 'Why must cells be marked visited when *enqueued* instead of when *popped*?',
        answer: 'Marking upon popping lets multiple parents enqueue the same cell repeatedly, causing exponential duplicate queue growth and TLE.',
      },
    ],
  },
  'dsa-grp-14': {
    approaches: {
      optimal: {
        approachProse:
          'Compare adjacent sorted dictionary words to find their first differing character `a != b`, adding directed edge `a -> b`, then run Kahn’s topological sort across all seen letters.',
        algorithmSteps: [
          'Collect every unique character from all words with initial in-degree `0`.',
          'For each adjacent pair `(w1, w2)`, fail with `""` if `len(w1) > len(w2)` and `w1` starts with `w2`; add edge on first mismatch.',
          'Run Kahn’s BFS over zero in-degree characters; return order if all unique chars emitted, else `""`.',
        ],
        timeReason: 'Inspects total character count `C` once and sorts `<= 26` vertices -> O(C).',
        spaceReason: 'Fixed `<= 26`-letter alphabet graph -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why is `["abc", "ab"]` an invalid dictionary?',
        answer: 'In lexicographical order, a strictly shorter prefix `"ab"` must always precede `"abc"`, making any ordering inconsistent.',
      },
    ],
  },
  'dsa-grp-15': {
    approaches: {
      optimal: {
        approachProse:
          'A node is eventually safe iff no directed cycle or path to a cycle leaves from it. Run 3-state DFS (`0 = unvisited, 1 = visiting, 2 = safe`) marking acyclic nodes safe.',
        algorithmSteps: [
          'Allocate `state` array of size `n` initialized to `0`.',
          'Mark `state[u] = 1` on entry; if any outgoing neighbor returns unsafe (hits `1`), return `false` leaving `u` unsafe.',
          'Once all neighbors prove safe, set `state[u] = 2` and collect all nodes with `state[i] == 2` in sorted order.',
        ],
        timeReason: 'Every vertex and outgoing edge is explored once across DFS -> O(V + E).',
        spaceReason: 'State array and DFS recursion stack -> O(V).',
      },
    },
    faqs: [
      {
        question: 'How do terminal nodes (empty adjacency list `[]`) behave in this DFS?',
        answer: 'The neighbor loop runs zero times, immediately setting `state[u] = 2` and returning `true`.',
      },
    ],
  },
  'dsa-grp-16': {
    approaches: {
      optimal: {
        approachProse:
          'Model rooms and keys as a directed reachability graph starting at vertex `0`. Traverse unlocked rooms via stack DFS/BFS and check whether `len(visited) == len(rooms)`.',
        algorithmSteps: [
          'Seed `visited = {0}` and `stack = [0]`.',
          'Pop room `u`, iterate each key `v` in `rooms[u]`, and push unvisited rooms while adding to `visited`.',
          'Return `len(visited) == len(rooms)`.',
        ],
        timeReason: 'Every room vertex and key edge is examined once -> O(V + E).',
        spaceReason: 'Visited set and traversal stack hold up to `V` rooms -> O(V).',
      },
    },
    faqs: [
      {
        question: 'Can a room contain duplicate keys or self-keys?',
        answer: 'Yes—checking `key not in visited` skips self-loops and duplicate keys safely in O(1).',
      },
    ],
  },
  'dsa-grp-17': {
    approaches: {
      optimal: {
        approachProse:
          'Seed a single multi-source BFS queue with *all* gates (`0`) at distance 0 simultaneously. The first wave reaching any `INF` empty room guarantees its nearest-gate shortest distance.',
        algorithmSteps: [
          'Enqueue all `(r, c)` cells equal to `0` into the initial queue.',
          'Pop `(r, c)` and relax 4 neighbors strictly equal to `INF` (`2147483647`) with `grid[r][c] + 1`.',
          'Unreachable walled rooms remain unchanged at `INF`.',
        ],
        timeReason: 'Each grid cell transitions from `INF` to a distance at most once -> O(M * N).',
        spaceReason: 'Queue holds up to `M * N` cells -> O(M * N).',
      },
    },
    faqs: [
      {
        question: 'Why start BFS from gates (`0`) instead of empty rooms (`INF`)?',
        answer: 'Running BFS from every empty room repeats overlapping grid scans up to `O((M*N)^2)`, whereas multi-source gate BFS visits each cell once.',
      },
    ],
  },
  'dsa-grp-18': {
    approaches: {
      optimal: {
        approachProse:
          'Flood-fill every unvisited land island in `grid2` and check whether *every* visited cell in that component also has land (`1`) in `grid1`, sinking the entire `grid2` island before counting.',
        algorithmSteps: [
          'Iterate over `grid2`; whenever finding `1`, sink it and begin flood-fill with `valid = true`.',
          'For every cell popped in the `grid2` island, if `grid1[r][c] == 0`, set `valid = false` (do not return early before sinking the full island).',
          'Increment `ans` only if `valid` remains `true` after exploring the entire component.',
        ],
        timeReason: 'Every grid coordinate is sank and visited at most once -> O(M * N).',
        spaceReason: 'Stack/queue over grid coordinates -> O(M * N).',
      },
    },
    faqs: [
      {
        question: 'What bug occurs if you abort DFS immediately upon seeing `grid1[r][c] == 0`?',
        answer: 'Remaining unvisited `1` cells in the same `grid2` island would later start a separate fake sub-island check that passes erroneously.',
      },
    ],
  },
  'dsa-grp-19': {
    approaches: {
      optimal: {
        approachProse:
          'Each 4-digit wheel code (`0000`..`9999`) is a node with 8 unweighted single-click transitions (`+1/-1` mod 10 per wheel). BFS skipping `deadends` yields the minimum turns to `target`.',
        algorithmSteps: [
          'Convert `deadends` to a visited/blocked set; return `-1` if `"0000"` is dead, or `0` if `target == "0000"`.',
          'Enqueue `("0000", 0)` and generate all 8 single-digit +/-1 rotations mod 10.',
          'Return `steps + 1` as soon as `nxt == target`, skipping blocked or visited states.',
        ],
        timeReason: 'Bounded over at most `10^4` distinct 4-digit wheel combinations -> O(10^4).',
        spaceReason: 'Visited set and BFS queue hold at most `10^4` states -> O(10^4).',
      },
    },
    faqs: [
      {
        question: 'When does Bidirectional BFS further accelerate Open the Lock?',
        answer: 'Expanding whichever frontier (`start` or `target`) is currently smaller cuts visited states drastically on deep 6-8 turn locks.',
      },
    ],
  },
  'dsa-grp-20': {
    approaches: {
      optimal: {
        approachProse:
          'Map square numbers `1..N^2` to Boustrophedon matrix `(r, c)` coordinates (`r = n - 1 - (sq-1)//n`, alternating column direction per row), then run unweighted BFS rolling dice steps `1..6`.',
        algorithmSteps: [
          'Helper `getVal(sq)` maps square `1..N^2` onto bottom-up alternating rows of `board`.',
          'Start BFS at `(1, 0)`; from `sq`, inspect `nxt = sq + 1 .. min(N^2, sq + 6)`.',
          'Jump immediately if `board[r][c] != -1` (`dest = jump`, never chaining two jumps), enqueue unvisited destinations, and return rolls upon reaching `N^2`.',
        ],
        timeReason: 'Processes at most `N^2` squares with up to 6 die transitions each -> O(N^2).',
        spaceReason: 'Visited flags and BFS queue of size `N^2` -> O(N^2).',
      },
    },
    faqs: [
      {
        question: 'If you land on a ladder that ends on another snake/ladder square, do you follow both?',
        answer: 'No—board rules strictly take at most one snake or ladder transition per die roll.',
      },
    ],
  },
  'dsa-dsu-11': {
    approaches: {
      optimal: {
        approachProse:
          'Find the path from `(0, 0)` to `(n - 1, n - 1)` minimizing the maximum cell elevation along the path using a min-heap Dijkstra prioritizing `max(currentTime, grid[nr][nc])`.',
        algorithmSteps: [
          'Mark `(0, 0)` visited and push `(grid[0][0], 0, 0)` into a min-heap.',
          'Pop cell `(t, r, c)`; return `t` immediately on reaching `(n - 1, n - 1)`.',
          'Push unvisited neighbors with updated minimax time `max(t, grid[nr][nc])`.',
        ],
        timeReason: 'Each of `N^2` cells enters the priority queue once -> O(N^2 log N).',
        spaceReason: 'Visited matrix and heap -> O(N^2).',
      },
    },
    faqs: [
      {
        question: 'Can binary search over elevation `t` in `[0..N^2-1]` solve this too?',
        answer: 'Yes—both min-heap Dijkstra and Binary Search + DFS/BFS run in `O(N^2 log N)` time.',
      },
    ],
  },
  'dsa-dsu-12': {
    approaches: {
      optimal: {
        approachProse:
          'Track both shortest travel distance `dist[v]` and shortest-path count `ways[v]` inside Dijkstra: strictly shorter relaxations overwrite `ways[v] = ways[u]`, while equal distances accumulate `ways[v] += ways[u] (mod 10^9 + 7)`.',
        algorithmSteps: [
          'Build undirected weighted adjacency list; set `dist[0] = 0, ways[0] = 1` and push `(0, 0)`.',
          'Skip popped entries with stale `d > dist[u]`.',
          'On `d + w < dist[v]`, reset `ways[v] = ways[u]` and push; on `d + w == dist[v]`, add `ways[u] % MOD`.',
        ],
        timeReason: 'Standard priority-queue Dijkstra over `V` vertices and `E` edges -> O((V + E) log V).',
        spaceReason: 'Adjacency list, distance, and ways arrays -> O(V + E).',
      },
    },
    faqs: [
      {
        question: 'Why must distances use 64-bit integers (`long`/`long long`) in C++ and Java?',
        answer: 'Road weights up to `10^9` summed along multi-hop paths exceed 32-bit `INT_MAX` (`2.14e9`).',
      },
    ],
  },
  'dsa-dsu-13': {
    approaches: {
      optimal: {
        approachProse:
          'Run Tarjan’s bridge-finding DFS tracking discovery time `tin[u]` and earliest reachable ancestor `low[u]`. Edge `(u, v)` is a critical bridge iff `low[v] > tin[u]`.',
        algorithmSteps: [
          'Assign `tin[u] = low[u] = timer++` on entry to DFS `(u, parent)`.',
          'For tree neighbor `v`, recurse then set `low[u] = min(low[u], low[v])` and emit bridge if `low[v] > tin[u]`.',
          'For back-edge neighbor `v != parent`, tighten `low[u] = min(low[u], tin[v])`.',
        ],
        timeReason: 'Single DFS traversal across all vertices and edges -> O(V + E).',
        spaceReason: 'Adjacency list plus `tin`/`low` arrays -> O(V + E).',
      },
    },
    faqs: [
      {
        question: 'Why update `low[u] = min(low[u], tin[v])` on a back-edge instead of `low[v]`?',
        answer: 'For bridge detection both preserve `low[v] > tin[u]`, while `tin[v]` is canonical for Tarjan articulation-point consistency too.',
      },
    ],
  },
  'dsa-dsu-14': {
    approaches: {
      optimal: {
        approachProse:
          'Label every distinct land island with a unique ID `>= 2` storing its area. Then inspect every `0` cell, summing `1` plus the areas of *unique* adjacent island IDs.',
        algorithmSteps: [
          'Flood-fill each `1` component with `compId = 2, 3, ...`, storing `area[compId]` and initializing `best = max(area)`.',
          'For each `0` cell, collect distinct neighbor `compId > 1` values in a tiny set.',
          'Take `max(best, 1 + sum(area[id] for id in seen))`.',
        ],
        timeReason: 'Two linear grid sweeps across all `N^2` cells -> O(N^2).',
        spaceReason: 'Area lookup and DFS stack/queue -> O(N^2).',
      },
    },
    faqs: [
      {
        question: 'What edge case occurs when the entire grid is already `1`s?',
        answer: 'No `0` cell exists, so initializing `best = max(area)` before the second pass returns `N * N` cleanly.',
      },
    ],
  },
  'dsa-dsu-15': {
    approaches: {
      optimal: {
        approachProse:
          'Any connected component of `k` stones sharing rows or columns can be reduced down to exactly 1 survivor (`k - 1` removals). Union row `r` with column `~c` via DSU to count components in near-linear time.',
        algorithmSteps: [
          'Represent row `r` and column `~c` (bit-complement disjoins row/col namespaces cleanly) inside DSU.',
          'For every stone `(r, c)`, union `r` and `~c`.',
          'Count unique DSU roots across participating coordinates and return `len(stones) - numComponents`.',
        ],
        timeReason: 'Unions `N` row-column pairs with inverse-Ackermann DSU -> O(N * alpha(N)).',
        spaceReason: 'Parent map stores at most `2N` row/column keys -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why does using `~c` (`-c - 1`) cleanly separate rows and columns?',
        answer: 'Coordinates satisfy `r, c >= 0`, so bitwise complement `~c < 0` guarantees row keys and column keys never collide.',
      },
    ],
  },
  'dsa-dsu-16': {
    approaches: {
      optimal: {
        approachProse:
          'Because edge probabilities lie in `[0, 1]`, path probability decreases monotonically as edges are added—allowing max-heap Dijkstra to find the highest-probability path cleanly.',
        algorithmSteps: [
          'Build undirected weighted adjacency list storing `(neighbor, prob)`.',
          'Seed `best[start] = 1.0` inside a max-heap ordered by cumulative probability.',
          'Pop highest probability `(p, u)`, return `p` upon popping `end`, and relax neighbors where `p * w > best[v]`.',
        ],
        timeReason: 'Standard priority-queue Dijkstra -> O((V + E) log V).',
        spaceReason: 'Adjacency list and `best` probabilities -> O(V + E).',
      },
    },
    faqs: [
      {
        question: 'Why does Dijkstra work without edge-cost logs here?',
        answer: 'All weights satisfy `0 <= w <= 1`, so multiplying along an added edge can never increase path probability.',
      },
    ],
  },
  'dsa-dsu-17': {
    approaches: {
      optimal: {
        approachProse:
          'Treat `A / B = v` as two directed weighted edges (`A -> B` weight `v`, `B -> A` weight `1 / v`). Answering `C / D` multiplies edge ratios along any path connecting `C` to `D`.',
        algorithmSteps: [
          'Build graph adding `(a -> b, val)` and `(b -> a, 1.0 / val)` for every equation.',
          'For query `(c, d)`, return `-1.0` if either variable is absent, or `1.0` if `c == d`.',
          'Run BFS/DFS multiplying edge ratios from `c` until reaching `d`.',
        ],
        timeReason: 'Each query traverses its connected variable component once -> O(Q * (V + E)).',
        spaceReason: 'Variable adjacency graph and visited set -> O(V + E).',
      },
    },
    faqs: [
      {
        question: 'Why must `"x" / "x"` return `-1.0` when `"x"` never appeared in `equations`?',
        answer: 'An undefined variable has unknown value, even when divided by itself.',
      },
    ],
  },
  'dsa-dsu-18': {
    approaches: {
      optimal: {
        approachProse:
          'Initialize `comps = n` isolated sets and iterate undirected `edges`: every union joining two previously disconnected roots decrements `comps` by 1.',
        algorithmSteps: [
          'Initialize `parent[i] = i` and `size[i] = 1` for `0..n-1`; set `comps = n`.',
          'For each `[u, v]`, find roots `pu, pv` with path halving.',
          'When `pu != pv`, union by size and decrement `comps`.',
        ],
        timeReason: 'Near-constant amortized time per edge union -> O(V + E * alpha(V)).',
        spaceReason: 'Parent and component-size arrays of length `n` -> O(V).',
      },
    },
    faqs: [
      {
        question: 'What is path halving vs full recursive path compression?',
        answer: '`parent[x] = parent[parent[x]]` flattens paths iteratively in O(1) stack space while retaining inverse-Ackermann efficiency.',
      },
    ],
  },
  'dsa-dsu-19': {
    approaches: {
      optimal: {
        approachProse:
          'Any indices connected transitively through swap pairs form a permutation group whose characters can be rearranged arbitrarily. Sort characters within each DSU component and write them back into sorted indices.',
        algorithmSteps: [
          'Union index pairs `[a, b]` using DSU across indices `0..n-1`.',
          'Group indices in ascending order per DSU root (`for i in 0..n-1`).',
          'Sort the characters belonging to each component and place them back at the component’s indices.',
        ],
        timeReason: 'Sorting characters per component plus DSU unions -> O(N log N + E * alpha(N)).',
        spaceReason: 'DSU array and component index buckets -> O(N).',
      },
    },
    faqs: [
      {
        question: 'How do we avoid sorting component index arrays explicitly?',
        answer: 'Collecting indices in order `for i in 0..n-1` automatically keeps every component’s index list sorted ascending.',
      },
    ],
  },
  'dsa-dsu-20': {
    approaches: {
      optimal: {
        approachProse:
          'Compute transitive closure across `numCourses <= 100` nodes—either via Kahn’s topological sort propagating ancestor bitsets/bitmasks (`anc[v] |= anc[u] | (1 << u)`) or Floyd-Warshall reachability.',
        algorithmSteps: [
          'Build prerequisite adjacency list `a -> b` (meaning `a` precedes `b`) and in-degrees.',
          'Process zero-in-degree nodes in topological order, merging `anc[u] | (1 << u)` into every child `anc[v]`.',
          'Answer each `[u, v]` query in O(1) by testing bit `u` inside `anc[v]`.',
        ],
        timeReason: 'Kahn’s topological propagation over bitmasks/closure -> O(V * (V + E) / W + Q).',
        spaceReason: 'Reachability matrix or bitmask per course -> O(V^2) / O(V).',
      },
    },
    faqs: [
      {
        question: 'When `numCourses = 100`, what happens with 64-bit integers?',
        answer: 'Use arbitrary-precision integers (Python `int` / JS `BigInt`) or an `n x n` boolean Floyd-Warshall matrix so courses `>= 64` never overflow.',
      },
    ],
  },
  'dsa-dp-12': {
    approaches: {
      optimal: {
        approachProse:
          'Count unique coin *combinations* (order-independent) using unbounded knapsack DP with `coins` as the outer loop and forward amount iteration `c..amount`.',
        algorithmSteps: [
          'Initialize `dp = [1] + [0] * amount`.',
          'Iterate each coin `c` in the outer loop so combinations never permute earlier coins.',
          'Sweep `s` forward from `c` to `amount` adding `dp[s] += dp[s - c]`.',
        ],
        timeReason: 'Evaluates `len(coins) * amount` DP updates -> O(N * amount).',
        spaceReason: 'Single 1D array of length `amount + 1` -> O(amount).',
      },
    },
    faqs: [
      {
        question: 'Why does swapping the loop order (`amount` outer, `coins` inner) give wrong answers?',
        answer: 'Putting `amount` in the outer loop counts ordered permutations (`1+2` and `2+1` separately) rather than combinations.',
      },
    ],
  },
  'dsa-dp-13': {
    approaches: {
      optimal: {
        approachProse:
          'Interval DP `dp[i][j]` computes longest palindromic subsequence in `s[i..j]`: matching ends add `2 + dp[i+1][j-1]`, mismatches take `max(dp[i+1][j], dp[i][j-1])`, compressed to a 1D row.',
        algorithmSteps: [
          'Iterate `i` downward from `n - 1` to `0` setting base `dp[i] = 1` and `prevDiag = 0`.',
          'Iterate `j` from `i + 1` to `n - 1`, saving `temp = dp[j]` before overwriting `dp[j]`.',
          'Set `dp[j] = 2 + prevDiag` on match or `max(dp[j], dp[j - 1])` on mismatch, then `prevDiag = temp`.',
        ],
        timeReason: 'Evaluates upper-triangular substring intervals `(i, j)` -> O(N^2).',
        spaceReason: 'Single 1D array of size `n` with `prevDiag` scalar -> O(N).',
      },
    },
    faqs: [
      {
        question: 'How does `longestPalindromeSubseq(s)` relate to LCS?',
        answer: 'It equals `LCS(s, reverse(s))`, though 1D bottom-up interval DP computes it directly without string reversal.',
      },
    ],
  },
  'dsa-dp-14': {
    approaches: {
      optimal: {
        approachProse:
          'Each digit index decodes using a 1-digit split (when `s[i] != "0"`) plus a 2-digit split (when `"10" <= s[i-1..i] <= "26"`), requiring only the last two DP states.',
        algorithmSteps: [
          'Return `0` immediately if `s` is empty or starts with `"0"`.',
          'Track `prev2 = 1, prev1 = 1`; for each `i >= 1`, add `prev1` if `s[i] != "0"`.',
          'Add `prev2` if two-digit slice `10 <= val <= 26`, then roll `(prev2, prev1) = (prev1, cur)`.',
        ],
        timeReason: 'Single linear pass checking 1- and 2-digit rules -> O(N).',
        spaceReason: 'Only two rolling variables `prev1, prev2` -> O(1).',
      },
    },
    faqs: [
      {
        question: 'How does `"06"` produce `0` without failing mid-loop?',
        answer: 'Checking `two >= 10 && two <= 26` rejects `"06"` (`6`), while `s[i] != "0"` rejects `"0"` alone, leaving `cur = 0`.',
      },
    ],
  },
  'dsa-dp-15': {
    approaches: {
      optimal: {
        approachProse:
          'Think *last* balloon `k` burst inside open interval `(l, r)`: because `k` is burst last inside `(l, r)`, its neighbors are guaranteed to be `arr[l]` and `arr[r]`, decoupling `dp[l][k]` and `dp[k][r]`.',
        algorithmSteps: [
          'Pad `nums` as `[1, ...nums, 1]` of size `n = m + 2`.',
          'Iterate interval gap `len` from `2` to `n - 1` across left bounds `l`.',
          'Pick split `k` in `(l, r)` maximizing `dp[l][k] + arr[l]*arr[k]*arr[r] + dp[k][r]`.',
        ],
        timeReason: 'Cubic interval DP across `(len, l, k)` -> O(N^3).',
        spaceReason: 'Stores `dp[l][r]` table of size `(N + 2)^2` -> O(N^2).',
      },
    },
    faqs: [
      {
        question: 'Why does picking the *first* balloon fail subproblem independence?',
        answer: 'Bursting the first balloon alters remaining adjacency between `[l..k-1]` and `[k+1..r]`, coupling left and right subproblems.',
      },
    ],
  },
  'dsa-dp-16': {
    approaches: {
      optimal: {
        approachProse:
          'Because house `0` and house `n - 1` cannot both be robbed, split the circular constraint into two disjoint linear House Robber passes (`[0..n-2]` and `[1..n-1]`) and take their max.',
        algorithmSteps: [
          'Handle `len(nums) == 1` returning `nums[0]`.',
          'Run `O(1)`-space rolling House Robber on `nums[0 : n - 1]`.',
          'Run the same linear DP on `nums[1 : n]` and return the maximum.',
        ],
        timeReason: 'Executes two linear `O(N)` scans -> O(N).',
        spaceReason: 'Rolling `prev2, prev1` variables only -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why not modify House Robber to skip both `0` and `n - 1`?',
        answer: 'Running on `[0..n-2]` allows robbing `0` while forbidding `n-1`, and `[1..n-1]` forbids `0` while allowing `n-1`—together covering skipping both too.',
      },
    ],
  },
  'dsa-dp-17': {
    approaches: {
      optimal: {
        approachProse:
          'Reaching top index `n` (starting free at step `0` or `1`) obeys `dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2])`, solvable in constant space.',
        algorithmSteps: [
          'Initialize `prev2 = 0, prev1 = 0` for free starts at indices `0` and `1`.',
          'For step `i` from `2` to `len(cost)`, compute `nxt = min(prev1 + cost[i - 1], prev2 + cost[i - 2])`.',
          'Slide `(prev2, prev1) = (prev1, nxt)` and return `prev1`.',
        ],
        timeReason: 'Single pass over `cost` -> O(N).',
        spaceReason: 'Two rolling variables -> O(1).',
      },
    },
    faqs: [
      {
        question: 'Why return `prev1` after reaching `len(cost)` rather than `len(cost) - 1`?',
        answer: 'The "top" sits one step *beyond* the last stair (`cost.length`), reached after paying `cost[n-1]` or jumping from `n-2`.',
      },
    ],
  },
  'dsa-dp-18': {
    approaches: {
      optimal: {
        approachProse:
          'Scan row by row updating a single 1D column DP `dp[c]`: any obstacle sets `dp[c] = 0`, otherwise open cells add top ways (`dp[c]`) plus left ways (`dp[c - 1]`).',
        algorithmSteps: [
          'Return `0` if top-left `(0, 0)` is blocked; seed `dp = [1] + [0] * (n - 1)`.',
          'Iterate each row and column `c` from `0` to `n - 1`.',
          'Reset `dp[c] = 0` on obstacle `1`, else add `dp[c - 1]` when `c > 0`.',
        ],
        timeReason: 'Processes every grid cell once -> O(M * N).',
        spaceReason: 'Single 1D column array of length `N` -> O(N).',
      },
    },
    faqs: [
      {
        question: 'What if an obstacle blocks column 0 midway down the grid?',
        answer: 'Setting `dp[0] = 0` ensures all cells further down column 0 naturally accumulate `0` ways from above.',
      },
    ],
  },
  'dsa-dp-19': {
    approaches: {
      optimal: {
        approachProse:
          'Minimum falling path sum into `(r, c)` equals `matrix[r][c] + min(dp[c - 1], dp[c], dp[c + 1])` from the previous row, updating row-by-row in `O(N)` space.',
        algorithmSteps: [
          'Initialize `dp` with a copy of `matrix[0]`.',
          'For each subsequent row `r`, build `nxt[c] = matrix[r][c] + min` of valid columns `c - 1, c, c + 1` in `dp`.',
          'Return `min(dp)` after processing row `n - 1`.',
        ],
        timeReason: 'Evaluates 3 transitions per cell across `N^2` entries -> O(N^2).',
        spaceReason: 'Rolling row buffer `dp` and `nxt` of width `N` -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why watch out for negative matrix entries here?',
        answer: 'Initialize `best = dp[c]` directly rather than `0`, because path sums in `matrix` can be negative (e.g. `-59`).',
      },
    ],
  },
  'dsa-dp-20': {
    approaches: {
      optimal: {
        approachProse:
          'Count how many subsequences of `s` match `t[0..j-1]` inside a 1D reverse-scanned DP array: scanning `j` backward from `len(t)` down to `1` avoids reusing the current character twice.',
        algorithmSteps: [
          'Allocate `dp = [1] + [0] * len(t)` (empty target matches once).',
          'For each char `ch` in `s`, sweep `j` downward from `len(t)` down to `1`.',
          'Whenever `ch == t[j - 1]`, accumulate `dp[j] += dp[j - 1]`.',
        ],
        timeReason: 'Updates `len(t)` states per character of `s` -> O(N * M).',
        spaceReason: '1D array of size `len(t) + 1` -> O(M).',
      },
    },
    faqs: [
      {
        question: 'Why must inner loop `j` run from `m` down to `1`?',
        answer: 'Forward traversal would overwrite `dp[j - 1]` using the same character `s[i]`, falsely matching consecutive `t` characters against one letter.',
      },
    ],
  },
  'dsa-adv-11': {
    approaches: {
      optimal: {
        approachProse:
          'Insert all target words into a Trie so a single 4-directional grid DFS explores shared prefixes simultaneously, deleting matched words and pruning empty Trie branches cleanly.',
        algorithmSteps: [
          'Build prefix Trie storing complete `word` at terminal nodes.',
          'Start DFS from each board cell `(r, c)` walking matching Trie child transitions.',
          'Collect and clear `node.word` on match, temporarily mark visited cell `#`, and prune empty leaf nodes.',
        ],
        timeReason: 'Trie sharing and branch pruning restrict grid searches to active prefixes -> O(M*N * 3^L).',
        spaceReason: 'Trie stores total word dictionary characters plus board recursion -> O(W * L).',
      },
    },
    faqs: [
      {
        question: 'Why is leaf-node pruning critical when `words` reaches thousands of entries?',
        answer: 'Without pruning exhausted Trie branches, DFS re-walks dead prefixes across the remaining grid cells repeatedly.',
      },
    ],
  },
  'dsa-adv-12': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain `keyToValFreq` plus `freqToOrderedKeys` (`OrderedDict` / `LinkedHashSet` / doubly linked list per frequency) and `minFreq` so both `get` and `put` run in strict `O(1)` time.',
        algorithmSteps: [
          'Track `{key: (val, freq)}` and frequency buckets preserving insertion/recency order within each frequency.',
          'On `get` or existing `put`, remove key from bucket `f`, advance `minFreq` if `f == minFreq` and bucket becomes empty, and append to bucket `f + 1`.',
          'On new `put` at full capacity, evict the oldest (LRU) key from `freqToKeys[minFreq]` before inserting `(k, v, 1)` and setting `minFreq = 1`.',
        ],
        timeReason: 'Hash lookups and head/tail linked bucket operations execute in constant time -> O(1).',
        spaceReason: 'Stores at most `capacity` cached keys across buckets -> O(C).',
      },
    },
    faqs: [
      {
        question: 'When multiple keys tie for `minFreq`, which one gets evicted?',
        answer: 'LFU breaks ties by Least Recently Used (LRU)—evicting the front/oldest key in the `minFreq` bucket.',
      },
    ],
  },
  'dsa-adv-13': {
    approaches: {
      optimal: {
        approachProse:
          'Strictly increasing neighbors (`matrix[nr][nc] > matrix[r][c]`) form a Directed Acyclic Graph (DAG), guaranteeing cycle-free DFS + `memo[r][c]` without needing a visited flag.',
        algorithmSteps: [
          'Create `memo[m][n]` initialized to `0`.',
          'From `(r, c)`, return `memo[r][c]` if nonzero; otherwise compute `1 + max(dfs(nr, nc))` across strictly larger 4-neighbors.',
          'Take maximum `dfs(r, c)` over all matrix cells.',
        ],
        timeReason: 'Each cell is evaluated once and memoized -> O(M * N).',
        spaceReason: 'Memoization grid and recursion depth -> O(M * N).',
      },
    },
    faqs: [
      {
        question: 'Why does memoization work without a `visited` set here?',
        answer: 'Transitions require strictly increasing values (`next > current`), making cycles mathematically impossible.',
      },
    ],
  },
  'dsa-adv-14': {
    approaches: {
      optimal: {
        approachProse:
          'Filter sentences matching `prefix` (or walk a prefix Trie caching top-3 hot sentences per node) and sort matches by highest frequency first, breaking ties lexicographically ascending.',
        algorithmSteps: [
          'Filter sentence-frequency pairs starting with `prefix`.',
          'Sort matching pairs by descending frequency (`-times[i]`), then ascending ASCII string order.',
          'Return up to the first 3 sentences.',
        ],
        timeReason: 'Trie node lookup runs in `O(P)` query time; filtering + sorting takes `O(N log N)`.',
        spaceReason: 'Matched candidate list or Trie top-3 cache -> O(N).',
      },
    },
    faqs: [
      {
        question: 'In `"i love you"` vs `"ironman"` for prefix `"i "`, why is `"ironman"` excluded?',
        answer: 'Because the trailing space in `"i "` requires index 1 to match a space character.',
      },
    ],
  },
  'dsa-adv-15': {
    approaches: {
      optimal: {
        approachProse:
          'Maintain already-booked intervals sorted by `start`. Using binary search (`TreeMap` / `bisect`), check only the immediate predecessor (`prev.end > s`) and successor (`s < next.start < e`).',
        algorithmSteps: [
          'Binary search `starts` to locate insertion index `idx` for new booking `[s, e)`.',
          'Check neighbor bounds: `idx > 0 && prev.end > s` or `idx < len && next.start < e`.',
          'If no overlap exists, insert `[s, e)` at `idx` and emit `true`; otherwise emit `false`.',
        ],
        timeReason: 'Binary search neighbor validation per booking -> O(N log N) tree lookups.',
        spaceReason: 'Stores valid non-overlapping intervals -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Does booking `[10, 20)` followed by `[20, 30)` overlap?',
        answer: 'No—intervals are half-open `[start, end)`, so touching at `20` (`prev.end == next.start`) is conflict-free.',
      },
    ],
  },
  'dsa-adv-16': {
    approaches: {
      optimal: {
        approachProse:
          'Insert all dictionary roots into a Trie. For each word in `sentence`, walk its characters through the Trie and return immediately at the *first* terminal root encountered.',
        algorithmSteps: [
          'Insert every root in `dictionary` into a character Trie marking root endpoints.',
          'Split `sentence` on spaces and traverse Trie characters per word.',
          'Stop early returning the first terminal root along the walk, or keep the original word if none exists.',
        ],
        timeReason: 'Builds Trie once in `O(D * L)` and scans `sentence` characters linearly -> O(D * L + S).',
        spaceReason: 'Trie storage for root dictionary -> O(D * L).',
      },
    },
    faqs: [
      {
        question: 'When both `"a"` and `"aa"` exist as roots, why stop at `"a"` immediately?',
        answer: 'The problem strictly requires replacing derivative words with the *shortest* matching root.',
      },
    ],
  },
  'dsa-adv-17': {
    approaches: {
      optimal: {
        approachProse:
          'Sort meetings by start time ascending so any overlap between two intervals must occur between adjacent meetings `ordered[i].start < ordered[i - 1].end`.',
        algorithmSteps: [
          'Sort a copy of `intervals` ascending by start time.',
          'Walk `i` from `1` to `n - 1` comparing `ordered[i][0]` against `ordered[i - 1][1]`.',
          'Return `false` if strictly less (overlap); back-to-back endpoints (`==`) remain valid.',
        ],
        timeReason: 'Sorting intervals dominates the adjacent verification pass -> O(N log N).',
        spaceReason: 'In-place sort or sorted copy -> O(1) extra / O(N) copy.',
      },
    },
    faqs: [
      {
        question: 'Are meetings `[1, 5]` and `[5, 8]` considered overlapping?',
        answer: 'No—ending at 5 and starting at 5 allows attending both sequentially without overlap.',
      },
    ],
  },
  'dsa-adv-18': {
    approaches: {
      optimal: {
        approachProse:
          'Convert each trip `[num, from, to]` into sweep-line delta events `(from, +num)` and `(to, -num)`. Sort by location (drop-offs `-num` before pick-ups `+num` at ties) and track active passengers.',
        algorithmSteps: [
          'Emit two events per trip: `(start, +num)` and `(end, -num)`.',
          'Sort events ascending by mile marker, breaking ties with negative deltas first (`-num < +num`).',
          'Accumulate `load += delta`, returning `false` if `load > capacity` at any stop.',
        ],
        timeReason: 'Sorting `2N` events dominates the single sweep-line scan -> O(N log N).',
        spaceReason: 'Stores `2N` pickup/dropoff events -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why must drop-offs precede pick-ups at the same mile marker?',
        answer: 'Passengers alighting at mile `5` vacate seats *before* new passengers board at mile `5`.',
      },
    ],
  },
  'dsa-adv-19': {
    approaches: {
      optimal: {
        approachProse:
          'Store old state in bit `0` and next simultaneous generation state in bit `1` (`|= 2`). Neighbor counts inspect only `(cell & 1)`, then a final `>>= 1` reveals the next state.',
        algorithmSteps: [
          'For each `(r, c)`, count live 8-neighbors checking `(grid[nr][nc] & 1)`.',
          'Set bit 1 (`grid[r][c] |= 2`) if live `(cell & 1)` has 2 or 3 live neighbors, or dead cell has exactly 3.',
          'Shift every matrix cell right by 1 (`grid[r][c] >>= 1`) to finalize the next generation.',
        ],
        timeReason: 'Two passes over all `M * N` cells checking 8 neighbors each -> O(M * N).',
        spaceReason: 'Encodes old and new states in 2 bits of existing integers -> O(1) working bits.',
      },
    },
    faqs: [
      {
        question: 'How does 2-bit encoding avoid reading updated neighbor values prematurely?',
        answer: 'Every neighbor read masks with `& 1` (the original generation bit), completely ignoring bit `1` written during the first sweep.',
      },
    ],
  },
  'dsa-adv-20': {
    approaches: {
      optimal: {
        approachProse:
          'Any `1`-cell `(r, c)` supporting a largest all-ones square of side `s` contributes *all* square sizes `1..s` ending at bottom-right corner `(r, c)`. Summing `dp[r][c]` yields total squares.',
        algorithmSteps: [
          'Initialize 1D DP array `dp = [0] * (n + 1)` and running `total = 0`.',
          'At each cell `(r, c - 1)`: if `1`, compute `dp[c] = 1 + min(prevDiag, dp[c], dp[c - 1])` and add `dp[c]` to `total`; else `dp[c] = 0`.',
          'Update `prevDiag` cleanly across columns and return `total`.',
        ],
        timeReason: 'Single pass with O(1) 3-neighbor min per cell -> O(M * N).',
        spaceReason: '1D rolling DP row -> O(N).',
      },
    },
    faqs: [
      {
        question: 'Why does adding `dp[r][c]` automatically count every square size ending at `(r, c)`?',
        answer: 'If `(r, c)` is the bottom-right corner of a `3x3` all-ones square, it is also the bottom-right corner of valid `2x2` and `1x1` squares—3 distinct squares total.',
      },
    ],
  },
};

export function applyProblemEditorial(problem: ProblemRecord): ProblemRecord {
  const patch = DSA_EDITORIALS[problem.problem_id];
  const optCode = OPTIMAL_SOLUTIONS_BY_ID[problem.problem_id];
  if (!patch && !optCode) return problem;

  const mergeTier = (tier: 'brute' | 'better' | 'optimal') => {
    const tPatch = patch?.approaches?.[tier];
    const base = problem.approaches[tier];
    const mergedCode =
      tier === 'optimal' && optCode ? { ...base.code, ...optCode } : base.code;

    if (!tPatch && mergedCode === base.code) return base;
    return {
      ...base,
      approachProse: tPatch?.approachProse ?? base.approachProse,
      algorithmSteps: tPatch?.algorithmSteps ?? base.algorithmSteps,
      timeReason: tPatch?.timeReason ?? base.timeReason,
      spaceReason: tPatch?.spaceReason ?? base.spaceReason,
      code: mergedCode,
    };
  };

  return {
    ...problem,
    approaches: {
      brute: mergeTier('brute'),
      better: mergeTier('better'),
      optimal: mergeTier('optimal'),
    },
    faqs: patch?.faqs ?? problem.faqs,
  };
}
