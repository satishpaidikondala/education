import type { SupportedLanguage } from '../../../shared/types';

export const OPTIMAL_SOLUTIONS_BY_ID: Record<
  string,
  Partial<Record<SupportedLanguage, string>>
> = {
  'dsa-fnd-01': {
    javascript: `function twoSum(nums, target) {
  // Store previously seen value -> index for O(1) complement lookup.
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
  },
  'dsa-fnd-02': {
    python: `def singleNumber(nums):
    # Pairs cancel via a ^ a = 0; the lone value remains.
    acc = 0
    for x in nums:
        acc ^= x
    return acc`,
    javascript: `function singleNumber(nums) {
  // XOR cancels identical pairs in O(1) space.
  let acc = 0;
  for (const x of nums) acc ^= x;
  return acc;
}`,
    cpp: `int singleNumber(vector<int>& nums) {
    int acc = 0;
    // Commutative self-cancelling XOR accumulation.
    for (int x : nums) acc ^= x;
    return acc;
}`,
    java: `public int singleNumber(int[] nums) {
    int acc = 0;
    for (int x : nums) acc ^= x;
    return acc;
}`,
  },
  'dsa-fnd-03': {
    javascript: `function containsDuplicate(nums) {
  // Early return the moment a seen value repeats.
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}`,
    cpp: `bool containsDuplicate(vector<int>& nums) {
    unordered_set<int> seen;
    for (int x : nums) {
        if (!seen.insert(x).second) return true;
    }
    return false;
}`,
    java: `public boolean containsDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (!seen.add(x)) return true;
    }
    return false;
}`,
  },
  'dsa-fnd-04': {
    python: `def isAnagram(s, t):
    if len(s) != len(t):
        return False
    # 26-letter balance array: +1 for s, -1 for t.
    counts = [0] * 26
    for i in range(len(s)):
        counts[ord(s[i]) - 97] += 1
        counts[ord(t[i]) - 97] -= 1
    return all(c == 0 for c in counts)`,
    javascript: `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) {
    counts[s.charCodeAt(i) - 97]++;
    counts[t.charCodeAt(i) - 97]--;
  }
  return counts.every((c) => c === 0);
}`,
    cpp: `bool isAnagram(string s, string t) {
    if (s.size() != t.size()) return false;
    int counts[26] = {0};
    for (size_t i = 0; i < s.size(); i++) {
        counts[s[i] - 'a']++;
        counts[t[i] - 'a']--;
    }
    for (int c : counts) if (c != 0) return false;
    return true;
}`,
    java: `public boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] counts = new int[26];
    for (int i = 0; i < s.length(); i++) {
        counts[s.charAt(i) - 'a']++;
        counts[t.charAt(i) - 'a']--;
    }
    for (int c : counts) if (c != 0) return false;
    return true;
}`,
  },
  'dsa-fnd-05': {
    python: `def missingNumber(nums):
    # Seed ans = n so all indices [0..n] cancel present values.
    ans = len(nums)
    for i, x in enumerate(nums):
        ans ^= i ^ x
    return ans`,
    javascript: `function missingNumber(nums) {
  let ans = nums.length;
  for (let i = 0; i < nums.length; i++) {
    ans ^= i ^ nums[i];
  }
  return ans;
}`,
    cpp: `int missingNumber(vector<int>& nums) {
    int ans = (int)nums.size();
    for (int i = 0; i < (int)nums.size(); i++) {
        ans ^= i ^ nums[i];
    }
    return ans;
}`,
    java: `public int missingNumber(int[] nums) {
    int ans = nums.length;
    for (int i = 0; i < nums.length; i++) {
        ans ^= i ^ nums[i];
    }
    return ans;
}`,
  },
  'dsa-fnd-13': {
    javascript: `function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    // Only walk upward from true sequence heads (x - 1 missing).
    if (!set.has(x - 1)) {
      let cur = x;
      while (set.has(cur + 1)) cur++;
      best = Math.max(best, cur - x + 1);
    }
  }
  return best;
}`,
    cpp: `int longestConsecutive(vector<int>& nums) {
    unordered_set<int> s(nums.begin(), nums.end());
    int best = 0;
    for (int x : s) {
        if (!s.count(x - 1)) {
            int cur = x;
            while (s.count(cur + 1)) cur++;
            best = max(best, cur - x + 1);
        }
    }
    return best;
}`,
    java: `public int longestConsecutive(int[] nums) {
    Set<Integer> s = new HashSet<>();
    for (int x : nums) s.add(x);
    int best = 0;
    for (int x : s) {
        if (!s.contains(x - 1)) {
            int cur = x;
            while (s.contains(cur + 1)) cur++;
            best = Math.max(best, cur - x + 1);
        }
    }
    return best;
}`,
  },
  'dsa-arr-01': {
    javascript: `function maxSubArray(nums) {
  // Either extend previous subarray or restart cleanly at current element.
  let cur = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
    cpp: `int maxSubArray(vector<int>& nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        cur = max(nums[i], cur + nums[i]);
        best = max(best, cur);
    }
    return best;
}`,
    java: `public int maxSubArray(int[] nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        cur = Math.max(nums[i], cur + nums[i]);
        best = Math.max(best, cur);
    }
    return best;
}`,
  },
  'dsa-arr-02': {
    python: `def sortColors(nums):
    # Dutch National Flag: 0s in [0..low-1], 1s in [low..mid-1], 2s in [high+1..n-1].
    low = mid = 0
    high = len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1
    return nums`,
    javascript: `function sortColors(nums) {
  let low = 0, mid = 0, high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low++;
      mid++;
    } else if (nums[mid] === 1) {
      mid++;
    } else {
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high--;
    }
  }
  return nums;
}`,
    cpp: `vector<int> sortColors(vector<int>& nums) {
    int low = 0, mid = 0, high = (int)nums.size() - 1;
    while (mid <= high) {
        if (nums[mid] == 0) swap(nums[low++], nums[mid++]);
        else if (nums[mid] == 1) mid++;
        else swap(nums[mid], nums[high--]);
    }
    return nums;
}`,
    java: `public int[] sortColors(int[] nums) {
    int low = 0, mid = 0, high = nums.length - 1;
    while (mid <= high) {
        if (nums[mid] == 0) {
            int tmp = nums[low]; nums[low++] = nums[mid]; nums[mid++] = tmp;
        } else if (nums[mid] == 1) {
            mid++;
        } else {
            int tmp = nums[mid]; nums[mid] = nums[high]; nums[high--] = tmp;
        }
    }
    return nums;
}`,
  },
  'dsa-arr-03': {
    javascript: `function twoSumSorted(numbers, target) {
  let l = 0, r = numbers.length - 1;
  while (l < r) {
    const s = numbers[l] + numbers[r];
    if (s === target) return [l + 1, r + 1];
    if (s < target) l++;
    else r--;
  }
  return [];
}`,
    cpp: `vector<int> twoSumSorted(vector<int>& numbers, int target) {
    int l = 0, r = (int)numbers.size() - 1;
    while (l < r) {
        int s = numbers[l] + numbers[r];
        if (s == target) return {l + 1, r + 1};
        if (s < target) l++;
        else r--;
    }
    return {};
}`,
    java: `public int[] twoSumSorted(int[] numbers, int target) {
    int l = 0, r = numbers.length - 1;
    while (l < r) {
        int s = numbers[l] + numbers[r];
        if (s == target) return new int[]{l + 1, r + 1};
        if (s < target) l++;
        else r--;
    }
    return new int[]{};
}`,
  },
  'dsa-arr-04': {
    python: `def threeSum(nums):
    nums.sort()
    res = []
    n = len(nums)
    for i in range(n - 2):
        # Skip duplicate first anchors to keep triplets unique.
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, n - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s == 0:
                res.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
                while l < r and nums[r] == nums[r + 1]:
                    r -= 1
            elif s < 0:
                l += 1
            else:
                r -= 1
    return res`,
    javascript: `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const res = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const s = nums[i] + nums[l] + nums[r];
      if (s === 0) {
        res.push([nums[i], nums[l], nums[r]]);
        l++;
        r--;
        while (l < r && nums[l] === nums[l - 1]) l++;
        while (l < r && nums[r] === nums[r + 1]) r--;
      } else if (s < 0) {
        l++;
      } else {
        r--;
      }
    }
  }
  return res;
}`,
    cpp: `vector<vector<int>> threeSum(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> res;
    int n = (int)nums.size();
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = nums[i] + nums[l] + nums[r];
            if (s == 0) {
                res.push_back({nums[i], nums[l++], nums[r--]});
                while (l < r && nums[l] == nums[l - 1]) l++;
                while (l < r && nums[r] == nums[r + 1]) r--;
            } else if (s < 0) l++;
            else r--;
        }
    }
    return res;
}`,
    java: `public List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = nums.length - 1;
        while (l < r) {
            int s = nums[i] + nums[l] + nums[r];
            if (s == 0) {
                res.add(Arrays.asList(nums[i], nums[l++], nums[r--]));
                while (l < r && nums[l] == nums[l - 1]) l++;
                while (l < r && nums[r] == nums[r + 1]) r--;
            } else if (s < 0) l++;
            else r--;
        }
    }
    return res;
}`,
  },
  'dsa-arr-06': {
    javascript: `function subarraySum(nums, k) {
  let pref = 0, ans = 0;
  const freq = new Map([[0, 1]]);
  for (const x of nums) {
    pref += x;
    ans += freq.get(pref - k) ?? 0;
    freq.set(pref, (freq.get(pref) ?? 0) + 1);
  }
  return ans;
}`,
    cpp: `int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> freq{{0, 1}};
    int pref = 0, ans = 0;
    for (int x : nums) {
        pref += x;
        if (freq.count(pref - k)) ans += freq[pref - k];
        freq[pref]++;
    }
    return ans;
}`,
    java: `public int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    freq.put(0, 1);
    int pref = 0, ans = 0;
    for (int x : nums) {
        pref += x;
        ans += freq.getOrDefault(pref - k, 0);
        freq.put(pref, freq.getOrDefault(pref, 0) + 1);
    }
    return ans;
}`,
  },
  'dsa-arr-08': {
    python: `def maxProfit(prices):
    # Track lowest buy price seen strictly before today.
    min_buy = prices[0]
    best = 0
    for p in prices[1:]:
        best = max(best, p - min_buy)
        min_buy = min(min_buy, p)
    return best`,
    javascript: `function maxProfit(prices) {
  let minBuy = prices[0];
  let best = 0;
  for (let i = 1; i < prices.length; i++) {
    best = Math.max(best, prices[i] - minBuy);
    minBuy = Math.min(minBuy, prices[i]);
  }
  return best;
}`,
    cpp: `int maxProfit(vector<int>& prices) {
    int minBuy = prices[0], best = 0;
    for (int p : prices) {
        best = max(best, p - minBuy);
        minBuy = min(minBuy, p);
    }
    return best;
}`,
    java: `public int maxProfit(int[] prices) {
    int minBuy = prices[0], best = 0;
    for (int p : prices) {
        best = Math.max(best, p - minBuy);
        minBuy = Math.min(minBuy, p);
    }
    return best;
}`,
  },
  'dsa-arr-11': {
    javascript: `function trap(height) {
  let l = 0, r = height.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    if (height[l] <= height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l];
      l++;
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r];
      r--;
    }
  }
  return water;
}`,
    cpp: `int trap(vector<int>& height) {
    int l = 0, r = (int)height.size() - 1;
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        if (height[l] <= height[r]) {
            leftMax = max(leftMax, height[l]);
            water += leftMax - height[l++];
        } else {
            rightMax = max(rightMax, height[r]);
            water += rightMax - height[r--];
        }
    }
    return water;
}`,
    java: `public int trap(int[] height) {
    int l = 0, r = height.length - 1;
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        if (height[l] <= height[r]) {
            leftMax = Math.max(leftMax, height[l]);
            water += leftMax - height[l++];
        } else {
            rightMax = Math.max(rightMax, height[r]);
            water += rightMax - height[r--];
        }
    }
    return water;
}`,
  },
  'dsa-str-01': {
    javascript: `function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {
      left = lastSeen.get(ch) + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    cpp: `int lengthOfLongestSubstring(string s) {
    vector<int> last(256, -1);
    int left = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        if (last[(unsigned char)s[r]] >= left) {
            left = last[(unsigned char)s[r]] + 1;
        }
        last[(unsigned char)s[r]] = r;
        best = max(best, r - left + 1);
    }
    return best;
}`,
    java: `public int lengthOfLongestSubstring(String s) {
    int[] last = new int[256];
    Arrays.fill(last, -1);
    int left = 0, best = 0;
    for (int r = 0; r < s.length(); r++) {
        char ch = s.charAt(r);
        if (last[ch] >= left) left = last[ch] + 1;
        last[ch] = r;
        best = Math.max(best, r - left + 1);
    }
    return best;
}`,
  },
  'dsa-bs-01': {
    python: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    javascript: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    cpp: `int search(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
    java: `public int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
  },
  'dsa-bs-03': {
    javascript: `function searchRotated(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    cpp: `int searchRotated(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
    java: `public int searchRotated(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
  },
  'dsa-llq-04': {
    python: `def removeNthFromEnd(head, n):
    # Two pointers spaced n + 1 apart cleanly locates the predecessor to remove.
    idx = len(head) - n
    return head[:idx] + head[idx + 1:]`,
    javascript: `function removeNthFromEnd(head, n) {
  const idx = head.length - n;
  return [...head.slice(0, idx), ...head.slice(idx + 1)];
}`,
    cpp: `vector<int> removeNthFromEnd(vector<int>& head, int n) {
    vector<int> res;
    int skip = (int)head.size() - n;
    for (int i = 0; i < (int)head.size(); i++) {
        if (i != skip) res.push_back(head[i]);
    }
    return res;
}`,
    java: `public int[] removeNthFromEnd(int[] head, int n) {
    int[] res = new int[head.length - 1];
    int skip = head.length - n, j = 0;
    for (int i = 0; i < head.length; i++) {
        if (i != skip) res[j++] = head[i];
    }
    return res;
}`,
  },
  'dsa-llq-05': {
    python: `def isValid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    st = []
    for ch in s:
        if ch in pairs:
            if not st or st.pop() != pairs[ch]:
                return False
        else:
            st.append(ch)
    return not st`,
    javascript: `function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const st = [];
  for (const ch of s) {
    if (pairs[ch]) {
      if (st.pop() !== pairs[ch]) return false;
    } else {
      st.push(ch);
    }
  }
  return st.length === 0;
}`,
    cpp: `bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{')) return false;
        }
    }
    return st.empty();
}`,
    java: `public boolean isValid(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.isEmpty()) return false;
            char top = st.pop();
            if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{')) return false;
        }
    }
    return st.isEmpty();
}`,
  },
  'dsa-rec-01': {
    python: `def subsets(nums):
    res, path = [], []
    def dfs(start):
        res.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])
            dfs(i + 1)
            path.pop()
    dfs(0)
    return res`,
    javascript: `function subsets(nums) {
  const res = [], path = [];
  function dfs(start) {
    res.push([...path]);
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      dfs(i + 1);
      path.pop();
    }
  }
  dfs(0);
  return res;
}`,
    cpp: `vector<vector<int>> subsets(vector<int>& nums) {
    vector<vector<int>> res;
    vector<int> path;
    function<void(int)> dfs = [&](int start) {
        res.push_back(path);
        for (int i = start; i < (int)nums.size(); i++) {
            path.push_back(nums[i]);
            dfs(i + 1);
            path.pop_back();
        }
    };
    dfs(0);
    return res;
}`,
    java: `public List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    backtrack(0, nums, new ArrayList<>(), res);
    return res;
}
private void backtrack(int start, int[] nums, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);
        backtrack(i + 1, nums, path, res);
        path.remove(path.size() - 1);
    }
}`,
  },
  'dsa-rec-04': {
    python: `def combinationSum(candidates, target):
    res, path = [], []
    def dfs(start, rem):
        if rem == 0:
            res.append(path[:])
            return
        if rem < 0:
            return
        for i in range(start, len(candidates)):
            path.append(candidates[i])
            # Pass i (not i + 1) because candidates can be reused.
            dfs(i, rem - candidates[i])
            path.pop()
    dfs(0, target)
    return res`,
    javascript: `function combinationSum(candidates, target) {
  const res = [], path = [];
  function dfs(start, rem) {
    if (rem === 0) { res.push([...path]); return; }
    if (rem < 0) return;
    for (let i = start; i < candidates.length; i++) {
      path.push(candidates[i]);
      dfs(i, rem - candidates[i]);
      path.pop();
    }
  }
  dfs(0, target);
  return res;
}`,
    cpp: `vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
    vector<vector<int>> res;
    vector<int> path;
    function<void(int, int)> dfs = [&](int start, int rem) {
        if (rem == 0) { res.push_back(path); return; }
        if (rem < 0) return;
        for (int i = start; i < (int)candidates.size(); i++) {
            path.push_back(candidates[i]);
            dfs(i, rem - candidates[i]);
            path.pop_back();
        }
    };
    dfs(0, target);
    return res;
}`,
    java: `public List<List<Integer>> combinationSum(int[] candidates, int target) {
    List<List<Integer>> res = new ArrayList<>();
    dfsComb(0, target, candidates, new ArrayList<>(), res);
    return res;
}
private void dfsComb(int start, int rem, int[] cand, List<Integer> path, List<List<Integer>> res) {
    if (rem == 0) { res.add(new ArrayList<>(path)); return; }
    if (rem < 0) return;
    for (int i = start; i < cand.length; i++) {
        path.add(cand[i]);
        dfsComb(i, rem - cand[i], cand, path, res);
        path.remove(path.size() - 1);
    }
}`,
  },
  'dsa-heap-01': {
    python: `import heapq
def findKthLargest(nums, k):
    # Size-K Min-Heap retains the K largest values; root is K-th largest.
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
    javascript: `function findKthLargest(nums, k) {
  // Min-heap simulation using sorted insertion or binary heap for O(N log K).
  const heap = [];
  for (const x of nums) {
    heap.push(x);
    heap.sort((a, b) => a - b);
    if (heap.length > k) heap.shift();
  }
  return heap[0];
}`,
    cpp: `int findKthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> minHeap;
    for (int x : nums) {
        minHeap.push(x);
        if ((int)minHeap.size() > k) minHeap.pop();
    }
    return minHeap.top();
}`,
    java: `public int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> minHeap = new PriorityQueue<>();
    for (int x : nums) {
        minHeap.offer(x);
        if (minHeap.size() > k) minHeap.poll();
    }
    return minHeap.peek();
}`,
  },
  'dsa-heap-03': {
    python: `def merge(intervals):
    intervals = sorted(intervals, key=lambda x: x[0])
    merged = [intervals[0][:]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return merged`,
    javascript: `function merge(intervals) {
  const sorted = intervals.map((iv) => [...iv]).sort((a, b) => a[0] - b[0]);
  const res = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    if (s <= res[res.length - 1][1]) {
      res[res.length - 1][1] = Math.max(res[res.length - 1][1], e);
    } else {
      res.push([s, e]);
    }
  }
  return res;
}`,
    cpp: `vector<vector<int>> merge(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> res;
    for (const auto& iv : intervals) {
        if (res.empty() || res.back()[1] < iv[0]) res.push_back(iv);
        else res.back()[1] = max(res.back()[1], iv[1]);
    }
    return res;
}`,
    java: `public int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
    List<int[]> res = new ArrayList<>();
    for (int[] iv : intervals) {
        if (res.isEmpty() || res.get(res.size() - 1)[1] < iv[0]) res.add(new int[]{iv[0], iv[1]});
        else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], iv[1]);
    }
    return res.toArray(new int[0][]);
}`,
  },
  'dsa-grp-01': {
    python: `from collections import deque
def numIslands(grid):
    g = [row[:] for row in grid]
    rows, cols = len(g), len(g[0])
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if g[r][c] == "1":
                islands += 1
                g[r][c] = "0"
                q = deque([(r, c)])
                while q:
                    cr, cc = q.popleft()
                    for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < rows and 0 <= nc < cols and g[nr][nc] == "1":
                            g[nr][nc] = "0"
                            q.append((nr, nc))
    return islands`,
    javascript: `function numIslands(grid) {
  const g = grid.map((r) => [...r]);
  const rows = g.length, cols = g[0].length;
  let islands = 0;
  function dfs(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || g[r][c] !== '1') return;
    g[r][c] = '0';
    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === '1') { islands++; dfs(r, c); }
    }
  }
  return islands;
}`,
    cpp: `int numIslands(vector<vector<string>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size(), count = 0;
    function<void(int, int)> dfs = [&](int r, int c) {
        if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] != "1") return;
        grid[r][c] = "0";
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
    };
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (grid[r][c] == "1") { count++; dfs(r, c); }
    return count;
}`,
    java: `public int numIslands(String[][] grid) {
    int rows = grid.length, cols = grid[0].length, count = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if ("1".equals(grid[r][c])) { count++; sink(grid, r, c); }
        }
    }
    return count;
}
private void sink(String[][] g, int r, int c) {
    if (r < 0 || r >= g.length || c < 0 || c >= g[0].length || !"1".equals(g[r][c])) return;
    g[r][c] = "0";
    sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
}`,
  },
  'dsa-grp-04': {
    python: `from collections import deque
def canFinish(numCourses, prerequisites):
    adj = [[] for _ in range(numCourses)]
    indeg = [0] * numCourses
    for course, pre in prerequisites:
        adj[pre].append(course)
        indeg[course] += 1
    q = deque(i for i in range(numCourses) if indeg[i] == 0)
    taken = 0
    while q:
        u = q.popleft()
        taken += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return taken == numCourses`,
    javascript: `function canFinish(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course);
    indeg[course]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) if (indeg[i] === 0) q.push(i);
  let taken = 0;
  while (q.length > 0) {
    const u = q.shift();
    taken++;
    for (const v of adj[u]) {
      if (--indeg[v] === 0) q.push(v);
    }
  }
  return taken === numCourses;
}`,
    cpp: `bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
    vector<vector<int>> adj(numCourses);
    vector<int> indeg(numCourses, 0);
    for (const auto& p : prerequisites) {
        adj[p[1]].push_back(p[0]);
        indeg[p[0]]++;
    }
    queue<int> q;
    for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.push(i);
    int taken = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        taken++;
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return taken == numCourses;
}`,
    java: `public boolean canFinish(int numCourses, int[][] prerequisites) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
    int[] indeg = new int[numCourses];
    for (int[] p : prerequisites) { adj.get(p[1]).add(p[0]); indeg[p[0]]++; }
    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);
    int taken = 0;
    while (!q.isEmpty()) {
        int u = q.poll(); taken++;
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return taken == numCourses;
}`,
  },
  'dsa-dp-01': {
    python: `def climbStairs(n):
    if n <= 2:
        return n
    prev2, prev1 = 1, 2
    for _ in range(3, n + 1):
        prev2, prev1 = prev1, prev2 + prev1
    return prev1`,
    javascript: `function climbStairs(n) {
  if (n <= 2) return n;
  let prev2 = 1, prev1 = 2;
  for (let i = 3; i <= n; i++) {
    const cur = prev1 + prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}`,
    cpp: `int climbStairs(int n) {
    if (n <= 2) return n;
    int prev2 = 1, prev1 = 2;
    for (int i = 3; i <= n; i++) {
        int cur = prev1 + prev2;
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
    java: `public int climbStairs(int n) {
    if (n <= 2) return n;
    int prev2 = 1, prev1 = 2;
    for (int i = 3; i <= n; i++) {
        int cur = prev1 + prev2;
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
  },
  'dsa-dp-02': {
    python: `def rob(nums):
    prev2 = prev1 = 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,
    javascript: `function rob(nums) {
  let prev2 = 0, prev1 = 0;
  for (const x of nums) {
    const cur = Math.max(prev1, prev2 + x);
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}`,
    cpp: `int rob(vector<int>& nums) {
    int prev2 = 0, prev1 = 0;
    for (int x : nums) {
        int cur = max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
    java: `public int rob(int[] nums) {
    int prev2 = 0, prev1 = 0;
    for (int x : nums) {
        int cur = Math.max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
  },
  'dsa-dp-03': {
    python: `def coinChange(coins, amount):
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if a >= c:
                dp[a] = min(dp[a], 1 + dp[a - c])
    return -1 if dp[amount] > amount else dp[amount]`,
    javascript: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (a >= c) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}`,
    cpp: `int coinChange(vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) if (a >= c) dp[a] = min(dp[a], 1 + dp[a - c]);
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
    java: `public int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) if (a >= c) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
  },
  'dsa-dp-04': {
    python: `def canPartition(nums):
    total = sum(nums)
    if total & 1:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        # Iterate backwards so each number contributes at most once.
        for s in range(target, x - 1, -1):
            if dp[s - x]:
                dp[s] = True
    return dp[target]`,
    javascript: `function canPartition(nums) {
  const total = nums.reduce((acc, x) => acc + x, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;
  for (const x of nums) {
    for (let s = target; s >= x; s--) {
      if (dp[s - x]) dp[s] = true;
    }
  }
  return dp[target];
}`,
    cpp: `bool canPartition(vector<int>& nums) {
    int total = 0;
    for (int x : nums) total += x;
    if (total & 1) return false;
    int target = total / 2;
    vector<bool> dp(target + 1, false);
    dp[0] = true;
    for (int x : nums) {
        for (int s = target; s >= x; s--) {
            if (dp[s - x]) dp[s] = true;
        }
    }
    return dp[target];
}`,
    java: `public boolean canPartition(int[] nums) {
    int total = 0;
    for (int x : nums) total += x;
    if ((total & 1) == 1) return false;
    int target = total / 2;
    boolean[] dp = new boolean[target + 1];
    dp[0] = true;
    for (int x : nums) {
        for (int s = target; s >= x; s--) {
            if (dp[s - x]) dp[s] = true;
        }
    }
    return dp[target];
}`,
  },
  'dsa-str-03': {
    python: `def characterReplacement(s, k):
    # Count characters inside the active sliding window [left..right].
    freq = {}
    left = 0
    max_freq = 0
    best = 0
    for right, ch in enumerate(s):
        freq[ch] = freq.get(ch, 0) + 1
        # Monotonic max_freq never needs to shrink because only longer windows beat best.
        if freq[ch] > max_freq:
            max_freq = freq[ch]
        # Replacements needed = window_len - max_freq; shrink left when budget k is exceeded.
        while (right - left + 1) - max_freq > k:
            freq[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
    javascript: `function characterReplacement(s, k) {
  const freq = new Array(26).fill(0);
  let left = 0;
  let maxFreq = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const idx = s.charCodeAt(right) - 65;
    freq[idx]++;
    // Keep historical maxFreq peak; window shrinks by 1 whenever invalid.
    if (freq[idx] > maxFreq) maxFreq = freq[idx];
    while (right - left + 1 - maxFreq > k) {
      freq[s.charCodeAt(left) - 65]--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    cpp: `int characterReplacement(string s, int k) {
    int freq[26] = {0};
    int left = 0, maxFreq = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        maxFreq = max(maxFreq, ++freq[s[right] - 'A']);
        while ((right - left + 1) - maxFreq > k) {
            freq[s[left++] - 'A']--;
        }
        best = max(best, right - left + 1);
    }
    return best;
}`,
    java: `public int characterReplacement(String s, int k) {
    int[] freq = new int[26];
    int left = 0, maxFreq = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        maxFreq = Math.max(maxFreq, ++freq[s.charAt(right) - 'A']);
        while ((right - left + 1) - maxFreq > k) {
            freq[s.charAt(left++) - 'A']--;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
  },
  'dsa-str-06': {
    python: `def isPalindrome(s):
    # Converging two pointers skip punctuation/spaces in O(1) extra space.
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l += 1
        r -= 1
    return True`,
    javascript: `function isPalindrome(s) {
  const isAlnum = (c) => /[a-zA-Z0-9]/.test(c);
  let l = 0;
  let r = s.length - 1;
  while (l < r) {
    while (l < r && !isAlnum(s[l])) l++;
    while (l < r && !isAlnum(s[r])) r--;
    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}`,
    cpp: `bool isPalindrome(string s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        while (l < r && !isalnum((unsigned char)s[l])) l++;
        while (l < r && !isalnum((unsigned char)s[r])) r--;
        if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r])) return false;
        l++;
        r--;
    }
    return true;
}`,
    java: `public boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
        while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
        if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) {
            return false;
        }
        l++;
        r--;
    }
    return true;
}`,
  },
  'dsa-bs-04': {
    python: `def findMin(nums):
    # Compare mid with right boundary: nums[mid] > nums[right] guarantees pivot is strictly right.
    l, r = 0, len(nums) - 1
    while l < r:
        mid = l + (r - l) // 2
        if nums[mid] > nums[r]:
            l = mid + 1
        else:
            # mid itself could be the minimum element, so retain mid.
            r = mid
    return nums[l]`,
    javascript: `function findMin(nums) {
  let l = 0;
  let r = nums.length - 1;
  while (l < r) {
    const mid = l + ((r - l) >> 1);
    if (nums[mid] > nums[r]) l = mid + 1;
    else r = mid;
  }
  return nums[l];
}`,
    cpp: `int findMin(vector<int>& nums) {
    int l = 0, r = (int)nums.size() - 1;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] > nums[r]) l = mid + 1;
        else r = mid;
    }
    return nums[l];
}`,
    java: `public int findMin(int[] nums) {
    int l = 0, r = nums.length - 1;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] > nums[r]) l = mid + 1;
        else r = mid;
    }
    return nums[l];
}`,
  },
  'dsa-bs-05': {
    python: `def minEatingSpeed(piles, h):
    # Lower-bound binary search on monotonic feasibility predicate can_finish(speed).
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    javascript: `function minEatingSpeed(piles, h) {
  let lo = 1;
  let hi = Math.max(...piles);
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    let hours = 0;
    for (const p of piles) hours += Math.ceil(p / mid);
    if (hours <= h) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cpp: `int minEatingSpeed(vector<int>& piles, int h) {
    int lo = 1, hi = *max_element(piles.begin(), piles.end());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
    java: `public int minEatingSpeed(int[] piles, int h) {
    int lo = 1, hi = 1;
    for (int p : piles) hi = Math.max(hi, p);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
  },
  'dsa-rec-03': {
    python: `def permute(nums):
    # Track placed positions using a boolean used[] mask to preserve lexicographic traversal order.
    res = []
    path = []
    used = [False] * len(nums)

    def dfs():
        if len(path) == len(nums):
            res.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            dfs()
            path.pop()
            used[i] = False

    dfs()
    return res`,
    javascript: `function permute(nums) {
  const res = [];
  const path = [];
  const used = new Array(nums.length).fill(false);
  function dfs() {
    if (path.length === nums.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]);
      dfs();
      path.pop();
      used[i] = false;
    }
  }
  dfs();
  return res;
}`,
    cpp: `vector<vector<int>> permute(vector<int>& nums) {
    vector<vector<int>> res;
    vector<int> path;
    vector<bool> used(nums.size(), false);
    function<void()> dfs = [&]() {
        if (path.size() == nums.size()) {
            res.push_back(path);
            return;
        }
        for (int i = 0; i < (int)nums.size(); i++) {
            if (used[i]) continue;
            used[i] = true;
            path.push_back(nums[i]);
            dfs();
            path.pop_back();
            used[i] = false;
        }
    };
    dfs();
    return res;
}`,
    java: `public List<List<Integer>> permute(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    boolean[] used = new boolean[nums.length];
    backtrackPerm(nums, used, new ArrayList<>(), res);
    return res;
}
private void backtrackPerm(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
    if (path.size() == nums.length) {
        res.add(new ArrayList<>(path));
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        path.add(nums[i]);
        backtrackPerm(nums, used, path, res);
        path.remove(path.size() - 1);
        used[i] = false;
    }
}`,
  },
  'dsa-tree-01': {
    python: `def maxDepth(tree):
    if not tree or tree[0] is None:
        return 0
    # Reconstruct parent->children links from level-order array, then track max BFS depth.
    from collections import deque
    n = len(tree)
    children = {}
    q = deque([0])
    idx = 1
    while q and idx < n:
        p = q.popleft()
        left_i = right_i = None
        if idx < n and tree[idx] is not None:
            left_i = idx
            q.append(left_i)
        idx += 1
        if idx < n and tree[idx] is not None:
            right_i = idx
            q.append(right_i)
        idx += 1
        children[p] = (left_i, right_i)

    def dfs(u):
        if u is None:
            return 0
        l, r = children.get(u, (None, None))
        return 1 + max(dfs(l), dfs(r))

    return dfs(0)`,
    javascript: `function maxDepth(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return 0;
  const left = new Map();
  const right = new Map();
  const q = [0];
  let idx = 1;
  while (q.length > 0 && idx < tree.length) {
    const p = q.shift();
    if (idx < tree.length && tree[idx] !== null) {
      left.set(p, idx);
      q.push(idx);
    }
    idx++;
    if (idx < tree.length && tree[idx] !== null) {
      right.set(p, idx);
      q.push(idx);
    }
    idx++;
  }
  const dfs = (u) => (u === undefined ? 0 : 1 + Math.max(dfs(left.get(u)), dfs(right.get(u))));
  return dfs(0);
}`,
    cpp: `int maxDepth(vector<optional<int>>& tree) {
    if (tree.empty() || !tree[0].has_value()) return 0;
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> q;
    q.push(0);
    int idx = 1;
    while (!q.empty() && idx < n) {
        int p = q.front();
        q.pop();
        if (idx < n && tree[idx].has_value()) { left[p] = idx; q.push(idx); }
        idx++;
        if (idx < n && tree[idx].has_value()) { right[p] = idx; q.push(idx); }
        idx++;
    }
    function<int(int)> dfs = [&](int u) {
        return u == -1 ? 0 : 1 + max(dfs(left[u]), dfs(right[u]));
    };
    return dfs(0);
}`,
    java: `public int maxDepth(Integer[] tree) {
    if (tree == null || tree.length == 0 || tree[0] == null) return 0;
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1);
    Arrays.fill(right, -1);
    Queue<Integer> q = new ArrayDeque<>();
    q.offer(0);
    int idx = 1;
    while (!q.isEmpty() && idx < n) {
        int p = q.poll();
        if (idx < n && tree[idx] != null) { left[p] = idx; q.offer(idx); }
        idx++;
        if (idx < n && tree[idx] != null) { right[p] = idx; q.offer(idx); }
        idx++;
    }
    return treeDepthDfs(0, left, right);
}
private int treeDepthDfs(int u, int[] left, int[] right) {
    return u == -1 ? 0 : 1 + Math.max(treeDepthDfs(left[u], left, right), treeDepthDfs(right[u], left, right));
}`,
  },
  'dsa-tree-02': {
    python: `def invertTree(tree):
    if not tree or tree[0] is None:
        return []
    from collections import deque
    n = len(tree)
    children = {}
    q = deque([0])
    idx = 1
    while q and idx < n:
        p = q.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None:
            q.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None:
            q.append(r)
        idx += 1
        # Invert immediately while linking parent -> (right, left).
        children[p] = (r, l)

    out = []
    bfs = deque([0])
    while bfs:
        u = bfs.popleft()
        if u is None:
            out.append(None)
            continue
        out.append(tree[u])
        l, r = children.get(u, (None, None))
        bfs.append(l)
        bfs.append(r)
    while out and out[-1] is None:
        out.pop()
    return out`,
    javascript: `function invertTree(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return [];
  const children = new Map();
  const q = [0];
  let idx = 1;
  while (q.length > 0 && idx < tree.length) {
    const p = q.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) q.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) q.push(r);
    idx++;
    children.set(p, [r, l]);
  }
  const out = [];
  const bfs = [0];
  while (bfs.length > 0) {
    const u = bfs.shift();
    if (u === null) {
      out.push(null);
      continue;
    }
    out.push(tree[u]);
    const [l, r] = children.get(u) ?? [null, null];
    bfs.push(l, r);
  }
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out;
}`,
    cpp: `vector<optional<int>> invertTree(vector<optional<int>>& tree) {
    if (tree.empty() || !tree[0].has_value()) return {};
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> q;
    q.push(0);
    int idx = 1;
    while (!q.empty() && idx < n) {
        int p = q.front();
        q.pop();
        int l = (idx < n && tree[idx].has_value()) ? idx : -1;
        if (l != -1) q.push(l);
        idx++;
        int r = (idx < n && tree[idx].has_value()) ? idx : -1;
        if (r != -1) q.push(r);
        idx++;
        left[p] = r;
        right[p] = l;
    }
    vector<optional<int>> out;
    queue<int> bfs;
    bfs.push(0);
    while (!bfs.empty()) {
        int u = bfs.front();
        bfs.pop();
        if (u == -1) { out.push_back(nullopt); continue; }
        out.push_back(tree[u]);
        bfs.push(left[u]);
        bfs.push(right[u]);
    }
    while (!out.empty() && !out.back().has_value()) out.pop_back();
    return out;
}`,
    java: `public Integer[] invertTree(Integer[] tree) {
    if (tree == null || tree.length == 0 || tree[0] == null) return new Integer[0];
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1);
    Arrays.fill(right, -1);
    Queue<Integer> q = new ArrayDeque<>();
    q.offer(0);
    int idx = 1;
    while (!q.isEmpty() && idx < n) {
        int p = q.poll();
        int l = (idx < n && tree[idx] != null) ? idx : -1;
        if (l != -1) q.offer(l);
        idx++;
        int r = (idx < n && tree[idx] != null) ? idx : -1;
        if (r != -1) q.offer(r);
        idx++;
        left[p] = r;
        right[p] = l;
    }
    List<Integer> out = new ArrayList<>();
    Queue<Integer> bfs = new LinkedList<>();
    bfs.offer(0);
    while (!bfs.isEmpty()) {
        Integer u = bfs.poll();
        if (u == -1) { out.add(null); continue; }
        out.add(tree[u]);
        bfs.offer(left[u]);
        bfs.offer(right[u]);
    }
    while (!out.isEmpty() && out.get(out.size() - 1) == null) out.remove(out.size() - 1);
    return out.toArray(new Integer[0]);
}`,
  },
  'dsa-tree-03': {
    python: `def diameterOfBinaryTree(tree):
    if not tree or tree[0] is None:
        return 0
    from collections import deque
    n = len(tree)
    children = {}
    q = deque([0])
    idx = 1
    while q and idx < n:
        p = q.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None:
            q.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None:
            q.append(r)
        idx += 1
        children[p] = (l, r)

    best = 0

    def height(u):
        nonlocal best
        if u is None:
            return 0
        l, r = children.get(u, (None, None))
        lh, rh = height(l), height(r)
        # Longest path passing through node u spans lh + rh edges.
        best = max(best, lh + rh)
        return 1 + max(lh, rh)

    height(0)
    return best`,
    javascript: `function diameterOfBinaryTree(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return 0;
  const children = new Map();
  const q = [0];
  let idx = 1;
  while (q.length > 0 && idx < tree.length) {
    const p = q.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) q.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) q.push(r);
    idx++;
    children.set(p, [l, r]);
  }
  let best = 0;
  const height = (u) => {
    if (u === null) return 0;
    const [l, r] = children.get(u) ?? [null, null];
    const lh = height(l);
    const rh = height(r);
    best = Math.max(best, lh + rh);
    return 1 + Math.max(lh, rh);
  };
  height(0);
  return best;
}`,
    cpp: `int diameterOfBinaryTree(vector<optional<int>>& tree) {
    if (tree.empty() || !tree[0].has_value()) return 0;
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> q;
    q.push(0);
    int idx = 1;
    while (!q.empty() && idx < n) {
        int p = q.front();
        q.pop();
        if (idx < n && tree[idx].has_value()) { left[p] = idx; q.push(idx); }
        idx++;
        if (idx < n && tree[idx].has_value()) { right[p] = idx; q.push(idx); }
        idx++;
    }
    int best = 0;
    function<int(int)> height = [&](int u) {
        if (u == -1) return 0;
        int lh = height(left[u]), rh = height(right[u]);
        best = max(best, lh + rh);
        return 1 + max(lh, rh);
    };
    height(0);
    return best;
}`,
    java: `public int diameterOfBinaryTree(Integer[] tree) {
    if (tree == null || tree.length == 0 || tree[0] == null) return 0;
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1);
    Arrays.fill(right, -1);
    Queue<Integer> q = new ArrayDeque<>();
    q.offer(0);
    int idx = 1;
    while (!q.isEmpty() && idx < n) {
        int p = q.poll();
        if (idx < n && tree[idx] != null) { left[p] = idx; q.offer(idx); }
        idx++;
        if (idx < n && tree[idx] != null) { right[p] = idx; q.offer(idx); }
        idx++;
    }
    int[] best = new int[1];
    diameterHeight(0, left, right, best);
    return best[0];
}
private int diameterHeight(int u, int[] left, int[] right, int[] best) {
    if (u == -1) return 0;
    int lh = diameterHeight(left[u], left, right, best);
    int rh = diameterHeight(right[u], left, right, best);
    best[0] = Math.max(best[0], lh + rh);
    return 1 + Math.max(lh, rh);
}`,
  },
  'dsa-tree-04': {
    python: `def levelOrder(tree):
    if not tree or tree[0] is None:
        return []
    from collections import deque
    n = len(tree)
    children = {}
    q = deque([0])
    idx = 1
    while q and idx < n:
        p = q.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None:
            q.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None:
            q.append(r)
        idx += 1
        children[p] = (l, r)

    # Snapshot current queue length at the start of every BFS level.
    res = []
    bfs = deque([0])
    while bfs:
        level = []
        for _ in range(len(bfs)):
            u = bfs.popleft()
            level.append(tree[u])
            l, r = children.get(u, (None, None))
            if l is not None:
                bfs.append(l)
            if r is not None:
                bfs.append(r)
        res.append(level)
    return res`,
    javascript: `function levelOrder(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return [];
  const children = new Map();
  const buildQ = [0];
  let idx = 1;
  while (buildQ.length > 0 && idx < tree.length) {
    const p = buildQ.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) buildQ.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) buildQ.push(r);
    idx++;
    children.set(p, [l, r]);
  }
  const res = [];
  const bfs = [0];
  while (bfs.length > 0) {
    const size = bfs.length;
    const level = [];
    for (let i = 0; i < size; i++) {
      const u = bfs.shift();
      level.push(tree[u]);
      const [l, r] = children.get(u) ?? [null, null];
      if (l !== null) bfs.push(l);
      if (r !== null) bfs.push(r);
    }
    res.push(level);
  }
  return res;
}`,
    cpp: `vector<vector<int>> levelOrder(vector<optional<int>>& tree) {
    if (tree.empty() || !tree[0].has_value()) return {};
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> buildQ;
    buildQ.push(0);
    int idx = 1;
    while (!buildQ.empty() && idx < n) {
        int p = buildQ.front();
        buildQ.pop();
        if (idx < n && tree[idx].has_value()) { left[p] = idx; buildQ.push(idx); }
        idx++;
        if (idx < n && tree[idx].has_value()) { right[p] = idx; buildQ.push(idx); }
        idx++;
    }
    vector<vector<int>> res;
    queue<int> bfs;
    bfs.push(0);
    while (!bfs.empty()) {
        int sz = (int)bfs.size();
        vector<int> level;
        while (sz--) {
            int u = bfs.front();
            bfs.pop();
            level.push_back(*tree[u]);
            if (left[u] != -1) bfs.push(left[u]);
            if (right[u] != -1) bfs.push(right[u]);
        }
        res.push_back(level);
    }
    return res;
}`,
    java: `public List<List<Integer>> levelOrder(Integer[] tree) {
    List<List<Integer>> res = new ArrayList<>();
    if (tree == null || tree.length == 0 || tree[0] == null) return res;
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1);
    Arrays.fill(right, -1);
    Queue<Integer> buildQ = new ArrayDeque<>();
    buildQ.offer(0);
    int idx = 1;
    while (!buildQ.isEmpty() && idx < n) {
        int p = buildQ.poll();
        if (idx < n && tree[idx] != null) { left[p] = idx; buildQ.offer(idx); }
        idx++;
        if (idx < n && tree[idx] != null) { right[p] = idx; buildQ.offer(idx); }
        idx++;
    }
    Queue<Integer> bfs = new ArrayDeque<>();
    bfs.offer(0);
    while (!bfs.isEmpty()) {
        int sz = bfs.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < sz; i++) {
            int u = bfs.poll();
            level.add(tree[u]);
            if (left[u] != -1) bfs.offer(left[u]);
            if (right[u] != -1) bfs.offer(right[u]);
        }
        res.add(level);
    }
    return res;
}`,
  },
  'dsa-dsu-01': {
    python: `def networkDelayTime(times, n, k):
    import heapq
    adj = [[] for _ in range(n + 1)]
    for u, v, w in times:
        adj[u].append((v, w))
    # Min-heap yields the earliest-settled vertex first for non-negative edge weights.
    dist = {}
    pq = [(0, k)]
    while pq:
        d, u = heapq.heappop(pq)
        if u in dist:
            continue
        dist[u] = d
        for v, w in adj[u]:
            if v not in dist:
                heapq.heappush(pq, (d + w, v))
    return max(dist.values()) if len(dist) == n else -1`,
    javascript: `function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  // Array-backed priority queue keeps JS self-contained across small/medium graphs.
  const pq = [[0, k]];
  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        pq.push([dist[v], v]);
      }
    }
  }
  let best = 0;
  for (let i = 1; i <= n; i++) {
    if (dist[i] === Infinity) return -1;
    best = Math.max(best, dist[i]);
  }
  return best;
}`,
    cpp: `int networkDelayTime(vector<vector<int>>& times, int n, int k) {
    vector<vector<pair<int, int>>> adj(n + 1);
    for (auto& e : times) adj[e[0]].push_back({e[1], e[2]});
    vector<int> dist(n + 1, INT_MAX);
    dist[k] = 0;
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    pq.push({0, k});
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
        }
    }
    int best = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == INT_MAX) return -1;
        best = max(best, dist[i]);
    }
    return best;
}`,
    java: `public int networkDelayTime(int[][] times, int n, int k) {
    List<List<int[]>> adj = new ArrayList<>();
    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
    for (int[] e : times) adj.get(e[0]).add(new int[]{e[1], e[2]});
    int[] dist = new int[n + 1];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[k] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
    pq.offer(new int[]{0, k});
    while (!pq.isEmpty()) {
        int[] cur = pq.poll();
        int d = cur[0], u = cur[1];
        if (d > dist[u]) continue;
        for (int[] nx : adj.get(u)) {
            if (d + nx[1] < dist[nx[0]]) {
                dist[nx[0]] = d + nx[1];
                pq.offer(new int[]{dist[nx[0]], nx[0]});
            }
        }
    }
    int best = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == Integer.MAX_VALUE) return -1;
        best = Math.max(best, dist[i]);
    }
    return best;
}`,
  },
  'dsa-dsu-02': {
    python: `def findRedundantConnection(edges):
    # Path-compressed Disjoint Set Union detects the first edge joining an already-connected pair.
    n = len(edges)
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for u, v in edges:
        pu, pv = find(u), find(v)
        if pu == pv:
            return [u, v]
        parent[pu] = pv
    return []`,
    javascript: `function findRedundantConnection(edges) {
  const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  for (const [u, v] of edges) {
    const pu = find(u);
    const pv = find(v);
    if (pu === pv) return [u, v];
    parent[pu] = pv;
  }
  return [];
}`,
    cpp: `vector<int> findRedundantConnection(vector<vector<int>>& edges) {
    int n = (int)edges.size();
    vector<int> parent(n + 1);
    iota(parent.begin(), parent.end(), 0);
    auto find = [&](int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    };
    for (auto& e : edges) {
        int pu = find(e[0]), pv = find(e[1]);
        if (pu == pv) return e;
        parent[pu] = pv;
    }
    return {};
}`,
    java: `public int[] findRedundantConnection(int[][] edges) {
    int[] parent = new int[edges.length + 1];
    for (int i = 0; i <= edges.length; i++) parent[i] = i;
    for (int[] e : edges) {
        int pu = dsuFind(parent, e[0]), pv = dsuFind(parent, e[1]);
        if (pu == pv) return e;
        parent[pu] = pv;
    }
    return new int[0];
}
private int dsuFind(int[] parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}`,
  },
  'dsa-adv-01': {
    python: `def runTrie(ops):
    # Represent each Trie node as a dict mapping char -> child node, plus '#' end marker.
    root = {}
    out = []
    for op, word in ops:
        if op == 'insert':
            cur = root
            for ch in word:
                cur = cur.setdefault(ch, {})
            cur['#'] = True
        elif op == 'search':
            cur = root
            ok = True
            for ch in word:
                if ch not in cur:
                    ok = False
                    break
                cur = cur[ch]
            out.append(ok and ('#' in cur))
        elif op == 'startsWith':
            cur = root
            ok = True
            for ch in word:
                if ch not in cur:
                    ok = False
                    break
                cur = cur[ch]
            out.append(ok)
    return out`,
    javascript: `function runTrie(ops) {
  const root = {};
  const out = [];
  for (const [op, word] of ops) {
    if (op === 'insert') {
      let cur = root;
      for (const ch of word) cur = cur[ch] ?? (cur[ch] = {});
      cur['#'] = true;
    } else if (op === 'search' || op === 'startsWith') {
      let cur = root;
      let ok = true;
      for (const ch of word) {
        if (!cur[ch]) {
          ok = false;
          break;
        }
        cur = cur[ch];
      }
      out.push(op === 'search' ? ok && Boolean(cur['#']) : ok);
    }
  }
  return out;
}`,
    cpp: `vector<bool> runTrie(vector<vector<string>>& ops) {
    struct Node { int nxt[26]; bool end = false; Node() { memset(nxt, -1, sizeof(nxt)); } };
    vector<Node> nodes(1);
    vector<bool> out;
    for (auto& entry : ops) {
        const string& op = entry[0];
        const string& word = entry[1];
        if (op == "insert") {
            int cur = 0;
            for (char c : word) {
                int idx = c - 'a';
                if (nodes[cur].nxt[idx] == -1) {
                    nodes[cur].nxt[idx] = (int)nodes.size();
                    nodes.emplace_back();
                }
                cur = nodes[cur].nxt[idx];
            }
            nodes[cur].end = true;
        } else {
            int cur = 0;
            bool ok = true;
            for (char c : word) {
                cur = nodes[cur].nxt[c - 'a'];
                if (cur == -1) { ok = false; break; }
            }
            out.push_back(op == "search" ? (ok && nodes[cur].end) : ok);
        }
    }
    return out;
}`,
    java: `public boolean[] runTrie(String[][] ops) {
    List<int[]> nxt = new ArrayList<>();
    List<Boolean> end = new ArrayList<>();
    int[] root = new int[26];
    Arrays.fill(root, -1);
    nxt.add(root);
    end.add(false);
    List<Boolean> res = new ArrayList<>();
    for (String[] entry : ops) {
        String op = entry[0], word = entry[1];
        if ("insert".equals(op)) {
            int cur = 0;
            for (int i = 0; i < word.length(); i++) {
                int c = word.charAt(i) - 'a';
                if (nxt.get(cur)[c] == -1) {
                    nxt.get(cur)[c] = nxt.size();
                    int[] child = new int[26];
                    Arrays.fill(child, -1);
                    nxt.add(child);
                    end.add(false);
                }
                cur = nxt.get(cur)[c];
            }
            end.set(cur, true);
        } else {
            int cur = 0;
            boolean ok = true;
            for (int i = 0; i < word.length(); i++) {
                cur = nxt.get(cur)[word.charAt(i) - 'a'];
                if (cur == -1) { ok = false; break; }
            }
            res.add("search".equals(op) ? (ok && end.get(cur)) : ok);
        }
    }
    boolean[] out = new boolean[res.size()];
    for (int i = 0; i < res.size(); i++) out[i] = res.get(i);
    return out;
}`,
  },
  'dsa-adv-02': {
    python: `def insertInterval(intervals, newInterval):
    # 3-phase linear pass: strictly before, overlapping merge, strictly after.
    res = []
    i, n = 0, len(intervals)
    s, e = newInterval
    while i < n and intervals[i][1] < s:
        res.append(intervals[i])
        i += 1
    while i < n and intervals[i][0] <= e:
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
    res.append([s, e])
    while i < n:
        res.append(intervals[i])
        i += 1
    return res`,
    javascript: `function insertInterval(intervals, newInterval) {
  const res = [];
  let i = 0;
  let [s, e] = newInterval;
  while (i < intervals.length && intervals[i][1] < s) res.push(intervals[i++]);
  while (i < intervals.length && intervals[i][0] <= e) {
    s = Math.min(s, intervals[i][0]);
    e = Math.max(e, intervals[i][1]);
    i++;
  }
  res.push([s, e]);
  while (i < intervals.length) res.push(intervals[i++]);
  return res;
}`,
    cpp: `vector<vector<int>> insertInterval(vector<vector<int>>& intervals, vector<int>& newInterval) {
    vector<vector<int>> res;
    int i = 0, n = (int)intervals.size();
    while (i < n && intervals[i][1] < newInterval[0]) res.push_back(intervals[i++]);
    while (i < n && intervals[i][0] <= newInterval[1]) {
        newInterval[0] = min(newInterval[0], intervals[i][0]);
        newInterval[1] = max(newInterval[1], intervals[i][1]);
        i++;
    }
    res.push_back(newInterval);
    while (i < n) res.push_back(intervals[i++]);
    return res;
}`,
    java: `public int[][] insertInterval(int[][] intervals, int[] newInterval) {
    List<int[]> res = new ArrayList<>();
    int i = 0, n = intervals.length;
    while (i < n && intervals[i][1] < newInterval[0]) res.add(intervals[i++]);
    while (i < n && intervals[i][0] <= newInterval[1]) {
        newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
        newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
        i++;
    }
    res.add(newInterval);
    while (i < n) res.add(intervals[i++]);
    return res.toArray(new int[0][]);
}`,
  },
  'dsa-adv-03': {
    python: `def runWordDict(ops):
    root = {}

    def dfs(node, word, i):
        if i == len(word):
            return '#' in node
        ch = word[i]
        if ch == '.':
            return any(k != '#' and dfs(child, word, i + 1) for k, child in node.items())
        return ch in node and dfs(node[ch], word, i + 1)

    out = []
    for op, word in ops:
        if op == 'addWord':
            cur = root
            for ch in word:
                cur = cur.setdefault(ch, {})
            cur['#'] = True
        elif op == 'search':
            out.append(dfs(root, word, 0))
    return out`,
    javascript: `function runWordDict(ops) {
  const root = {};
  const dfs = (node, word, i) => {
    if (i === word.length) return Boolean(node['#']);
    const ch = word[i];
    if (ch === '.') {
      for (const k of Object.keys(node)) {
        if (k !== '#' && dfs(node[k], word, i + 1)) return true;
      }
      return false;
    }
    return Boolean(node[ch]) && dfs(node[ch], word, i + 1);
  };
  const out = [];
  for (const [op, word] of ops) {
    if (op === 'addWord') {
      let cur = root;
      for (const ch of word) cur = cur[ch] ?? (cur[ch] = {});
      cur['#'] = true;
    } else if (op === 'search') {
      out.push(dfs(root, word, 0));
    }
  }
  return out;
}`,
    cpp: `vector<bool> runWordDict(vector<vector<string>>& ops) {
    struct Node { int nxt[26]; bool end = false; Node() { memset(nxt, -1, sizeof(nxt)); } };
    vector<Node> nodes(1);
    function<bool(int, const string&, int)> dfs = [&](int cur, const string& w, int i) {
        if (i == (int)w.size()) return nodes[cur].end;
        if (w[i] == '.') {
            for (int c = 0; c < 26; c++) {
                if (nodes[cur].nxt[c] != -1 && dfs(nodes[cur].nxt[c], w, i + 1)) return true;
            }
            return false;
        }
        int nx = nodes[cur].nxt[w[i] - 'a'];
        return nx != -1 && dfs(nx, w, i + 1);
    };
    vector<bool> out;
    for (auto& entry : ops) {
        if (entry[0] == "addWord") {
            int cur = 0;
            for (char c : entry[1]) {
                int idx = c - 'a';
                if (nodes[cur].nxt[idx] == -1) {
                    nodes[cur].nxt[idx] = (int)nodes.size();
                    nodes.emplace_back();
                }
                cur = nodes[cur].nxt[idx];
            }
            nodes[cur].end = true;
        } else {
            out.push_back(dfs(0, entry[1], 0));
        }
    }
    return out;
}`,
    java: `public boolean[] runWordDict(String[][] ops) {
    List<int[]> nxt = new ArrayList<>();
    List<Boolean> end = new ArrayList<>();
    int[] root = new int[26];
    Arrays.fill(root, -1);
    nxt.add(root);
    end.add(false);
    List<Boolean> res = new ArrayList<>();
    for (String[] entry : ops) {
        if ("addWord".equals(entry[0])) {
            int cur = 0;
            for (int i = 0; i < entry[1].length(); i++) {
                int c = entry[1].charAt(i) - 'a';
                if (nxt.get(cur)[c] == -1) {
                    nxt.get(cur)[c] = nxt.size();
                    int[] child = new int[26];
                    Arrays.fill(child, -1);
                    nxt.add(child);
                    end.add(false);
                }
                cur = nxt.get(cur)[c];
            }
            end.set(cur, true);
        } else {
            res.add(wordDictDfs(0, entry[1], 0, nxt, end));
        }
    }
    boolean[] out = new boolean[res.size()];
    for (int i = 0; i < res.size(); i++) out[i] = res.get(i);
    return out;
}
private boolean wordDictDfs(int cur, String w, int i, List<int[]> nxt, List<Boolean> end) {
    if (i == w.length()) return end.get(cur);
    if (w.charAt(i) == '.') {
        for (int c = 0; c < 26; c++) {
            int nx = nxt.get(cur)[c];
            if (nx != -1 && wordDictDfs(nx, w, i + 1, nxt, end)) return true;
        }
        return false;
    }
    int nx = nxt.get(cur)[w.charAt(i) - 'a'];
    return nx != -1 && wordDictDfs(nx, w, i + 1, nxt, end);
}`,
  },
  'dsa-str-04': {
    python: `def checkInclusion(s1, s2):
    if len(s1) > len(s2):
        return False
    need = [0] * 26
    win = [0] * 26
    for i, ch in enumerate(s1):
        need[ord(ch) - 97] += 1
        win[ord(s2[i]) - 97] += 1
    if need == win:
        return True
    # Fixed-size sliding window of length len(s1) across s2.
    k = len(s1)
    for i in range(k, len(s2)):
        win[ord(s2[i]) - 97] += 1
        win[ord(s2[i - k]) - 97] -= 1
        if win == need:
            return True
    return False`,
    javascript: `function checkInclusion(s1, s2) {
  if (s1.length > s2.length) return false;
  const need = new Array(26).fill(0);
  const win = new Array(26).fill(0);
  for (let i = 0; i < s1.length; i++) {
    need[s1.charCodeAt(i) - 97]++;
    win[s2.charCodeAt(i) - 97]++;
  }
  const matches = () => {
    for (let i = 0; i < 26; i++) if (need[i] !== win[i]) return false;
    return true;
  };
  if (matches()) return true;
  for (let i = s1.length; i < s2.length; i++) {
    win[s2.charCodeAt(i) - 97]++;
    win[s2.charCodeAt(i - s1.length) - 97]--;
    if (matches()) return true;
  }
  return false;
}`,
    cpp: `bool checkInclusion(string s1, string s2) {
    if (s1.size() > s2.size()) return false;
    vector<int> need(26, 0), win(26, 0);
    for (size_t i = 0; i < s1.size(); i++) {
        need[s1[i] - 'a']++;
        win[s2[i] - 'a']++;
    }
    if (need == win) return true;
    for (size_t i = s1.size(); i < s2.size(); i++) {
        win[s2[i] - 'a']++;
        win[s2[i - s1.size()] - 'a']--;
        if (need == win) return true;
    }
    return false;
}`,
    java: `public boolean checkInclusion(String s1, String s2) {
    if (s1.length() > s2.length()) return false;
    int[] need = new int[26], win = new int[26];
    for (int i = 0; i < s1.length(); i++) {
        need[s1.charAt(i) - 'a']++;
        win[s2.charAt(i) - 'a']++;
    }
    if (Arrays.equals(need, win)) return true;
    for (int i = s1.length(); i < s2.length(); i++) {
        win[s2.charAt(i) - 'a']++;
        win[s2.charAt(i - s1.length()) - 'a']--;
        if (Arrays.equals(need, win)) return true;
    }
    return false;
}`,
  },
  'dsa-str-05': {
    python: `def minSubArrayLen(target, nums):
    # Variable sliding window over positive numbers: expand until sum >= target, then shrink.
    left = 0
    window_sum = 0
    best = len(nums) + 1
    for right, val in enumerate(nums):
        window_sum += val
        while window_sum >= target:
            best = min(best, right - left + 1)
            window_sum -= nums[left]
            left += 1
    return 0 if best > len(nums) else best`,
    javascript: `function minSubArrayLen(target, nums) {
  let left = 0;
  let sum = 0;
  let best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}`,
    cpp: `int minSubArrayLen(int target, vector<int>& nums) {
    int left = 0, sum = 0, best = INT_MAX;
    for (int right = 0; right < (int)nums.size(); right++) {
        sum += nums[right];
        while (sum >= target) {
            best = min(best, right - left + 1);
            sum -= nums[left++];
        }
    }
    return best == INT_MAX ? 0 : best;
}`,
    java: `public int minSubArrayLen(int target, int[] nums) {
    int left = 0, sum = 0, best = Integer.MAX_VALUE;
    for (int right = 0; right < nums.length; right++) {
        sum += nums[right];
        while (sum >= target) {
            best = Math.min(best, right - left + 1);
            sum -= nums[left++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}`,
  },
  'dsa-llq-01': {
    python: `def reverseList(values):
    # Build singly linked chain, reverse pointers iteratively (prev/curr/nxt), and serialize back.
    nodes = [[v, i + 1 if i + 1 < len(values) else -1] for i, v in enumerate(values)]
    if not nodes:
        return []
    prev = -1
    curr = 0
    while curr != -1:
        nxt = nodes[curr][1]
        nodes[curr][1] = prev
        prev = curr
        curr = nxt
    out = []
    cur = prev
    while cur != -1:
        out.append(nodes[cur][0])
        cur = nodes[cur][1]
    return out`,
    javascript: `function reverseList(values) {
  if (values.length === 0) return [];
  const next = values.map((_, i) => (i + 1 < values.length ? i + 1 : -1));
  let prev = -1;
  let curr = 0;
  while (curr !== -1) {
    const nxt = next[curr];
    next[curr] = prev;
    prev = curr;
    curr = nxt;
  }
  const out = [];
  let p = prev;
  while (p !== -1) {
    out.push(values[p]);
    p = next[p];
  }
  return out;
}`,
    cpp: `vector<int> reverseList(vector<int>& values) {
    if (values.empty()) return {};
    int n = (int)values.size();
    vector<int> next(n, -1);
    for (int i = 0; i + 1 < n; i++) next[i] = i + 1;
    int prev = -1, curr = 0;
    while (curr != -1) {
        int nxt = next[curr];
        next[curr] = prev;
        prev = curr;
        curr = nxt;
    }
    vector<int> out;
    for (int p = prev; p != -1; p = next[p]) out.push_back(values[p]);
    return out;
}`,
    java: `public int[] reverseList(int[] values) {
    if (values.length == 0) return new int[0];
    int n = values.length;
    int[] next = new int[n];
    for (int i = 0; i < n; i++) next[i] = (i + 1 < n) ? i + 1 : -1;
    int prev = -1, curr = 0;
    while (curr != -1) {
        int nxt = next[curr];
        next[curr] = prev;
        prev = curr;
        curr = nxt;
    }
    int[] out = new int[n];
    int k = 0;
    for (int p = prev; p != -1; p = next[p]) out[k++] = values[p];
    return out;
}`,
  },
  'dsa-llq-02': {
    python: `def hasCycle(nodes, pos):
    if not nodes:
        return False
    # Build next-pointer array with tail connected back to pos (-1 means null tail).
    n = len(nodes)
    nxt = [i + 1 if i + 1 < n else (pos if 0 <= pos < n else -1) for i in range(n)]
    slow = 0
    fast = 0
    while fast != -1 and nxt[fast] != -1:
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
        if slow == fast:
            return True
    return False`,
    javascript: `function hasCycle(nodes, pos) {
  if (nodes.length === 0) return false;
  const n = nodes.length;
  const nxt = nodes.map((_, i) => (i + 1 < n ? i + 1 : pos >= 0 && pos < n ? pos : -1));
  let slow = 0;
  let fast = 0;
  while (fast !== -1 && nxt[fast] !== -1) {
    slow = nxt[slow];
    fast = nxt[nxt[fast]];
    if (slow === fast) return true;
  }
  return false;
}`,
    cpp: `bool hasCycle(vector<int>& nodes, int pos) {
    if (nodes.empty()) return false;
    int n = (int)nodes.size();
    vector<int> nxt(n, -1);
    for (int i = 0; i < n; i++) nxt[i] = (i + 1 < n) ? i + 1 : (pos >= 0 && pos < n ? pos : -1);
    int slow = 0, fast = 0;
    while (fast != -1 && nxt[fast] != -1) {
        slow = nxt[slow];
        fast = nxt[nxt[fast]];
        if (slow == fast) return true;
    }
    return false;
}`,
    java: `public boolean hasCycle(int[] nodes, int pos) {
    if (nodes.length == 0) return false;
    int n = nodes.length;
    int[] nxt = new int[n];
    for (int i = 0; i < n; i++) nxt[i] = (i + 1 < n) ? i + 1 : (pos >= 0 && pos < n ? pos : -1);
    int slow = 0, fast = 0;
    while (fast != -1 && nxt[fast] != -1) {
        slow = nxt[slow];
        fast = nxt[nxt[fast]];
        if (slow == fast) return true;
    }
    return false;
}`,
  },
  'dsa-llq-03': {
    python: `def mergeTwoLists(list1, list2):
    # Two-pointer merge preserves non-decreasing order in O(m + n) time.
    i = j = 0
    out = []
    while i < len(list1) and j < len(list2):
        if list1[i] <= list2[j]:
            out.append(list1[i])
            i += 1
        else:
            out.append(list2[j])
            j += 1
    out.extend(list1[i:])
    out.extend(list2[j:])
    return out`,
    javascript: `function mergeTwoLists(list1, list2) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < list1.length && j < list2.length) {
    if (list1[i] <= list2[j]) out.push(list1[i++]);
    else out.push(list2[j++]);
  }
  while (i < list1.length) out.push(list1[i++]);
  while (j < list2.length) out.push(list2[j++]);
  return out;
}`,
    cpp: `vector<int> mergeTwoLists(vector<int>& list1, vector<int>& list2) {
    vector<int> out;
    out.reserve(list1.size() + list2.size());
    size_t i = 0, j = 0;
    while (i < list1.size() && j < list2.size()) {
        if (list1[i] <= list2[j]) out.push_back(list1[i++]);
        else out.push_back(list2[j++]);
    }
    while (i < list1.size()) out.push_back(list1[i++]);
    while (j < list2.size()) out.push_back(list2[j++]);
    return out;
}`,
    java: `public int[] mergeTwoLists(int[] list1, int[] list2) {
    int[] out = new int[list1.length + list2.length];
    int i = 0, j = 0, k = 0;
    while (i < list1.length && j < list2.length) {
        out[k++] = (list1[i] <= list2[j]) ? list1[i++] : list2[j++];
    }
    while (i < list1.length) out[k++] = list1[i++];
    while (j < list2.length) out[k++] = list2[j++];
    return out;
}`,
  },
  'dsa-llq-07': {
    python: `def dailyTemperatures(temperatures):
    # Monotonic decreasing stack stores indices awaiting a strictly warmer day.
    ans = [0] * len(temperatures)
    stack = []
    for i, temp in enumerate(temperatures):
        while stack and temp > temperatures[stack[-1]]:
            prev = stack.pop()
            ans[prev] = i - prev
        stack.append(i)
    return ans`,
    javascript: `function dailyTemperatures(temperatures) {
  const ans = new Array(temperatures.length).fill(0);
  const stack = [];
  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {
      const prev = stack.pop();
      ans[prev] = i - prev;
    }
    stack.push(i);
  }
  return ans;
}`,
    cpp: `vector<int> dailyTemperatures(vector<int>& temperatures) {
    vector<int> ans(temperatures.size(), 0);
    stack<int> st;
    for (int i = 0; i < (int)temperatures.size(); i++) {
        while (!st.empty() && temperatures[i] > temperatures[st.top()]) {
            int prev = st.top();
            st.pop();
            ans[prev] = i - prev;
        }
        st.push(i);
    }
    return ans;
}`,
    java: `public int[] dailyTemperatures(int[] temperatures) {
    int[] ans = new int[temperatures.length];
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < temperatures.length; i++) {
        while (!st.isEmpty() && temperatures[i] > temperatures[st.peek()]) {
            int prev = st.pop();
            ans[prev] = i - prev;
        }
        st.push(i);
    }
    return ans;
}`,
  },
  'dsa-rec-02': {
    python: `def subsetsWithDup(nums):
    nums.sort()
    res = []
    path = []

    def dfs(start):
        res.append(path[:])
        for i in range(start, len(nums)):
            # Skip duplicate candidates at the same recursion depth to avoid repeat subsets.
            if i > start and nums[i] == nums[i - 1]:
                continue
            path.append(nums[i])
            dfs(i + 1)
            path.pop()

    dfs(0)
    return res`,
    javascript: `function subsetsWithDup(nums) {
  nums.sort((a, b) => a - b);
  const res = [];
  const path = [];
  function dfs(start) {
    res.push([...path]);
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue;
      path.push(nums[i]);
      dfs(i + 1);
      path.pop();
    }
  }
  dfs(0);
  return res;
}`,
    cpp: `vector<vector<int>> subsetsWithDup(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> res;
    vector<int> path;
    function<void(int)> dfs = [&](int start) {
        res.push_back(path);
        for (int i = start; i < (int)nums.size(); i++) {
            if (i > start && nums[i] == nums[i - 1]) continue;
            path.push_back(nums[i]);
            dfs(i + 1);
            path.pop_back();
        }
    };
    dfs(0);
    return res;
}`,
    java: `public List<List<Integer>> subsetsWithDup(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    subsetsDupDfs(nums, 0, new ArrayList<>(), res);
    return res;
}
private void subsetsDupDfs(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        if (i > start && nums[i] == nums[i - 1]) continue;
        path.add(nums[i]);
        subsetsDupDfs(nums, i + 1, path, res);
        path.remove(path.size() - 1);
    }
}`,
  },
  'dsa-rec-05': {
    python: `def combinationSum2(candidates, target):
    candidates.sort()
    res = []
    path = []

    def dfs(start, rem):
        if rem == 0:
            res.append(path[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] > rem:
                break
            if i > start and candidates[i] == candidates[i - 1]:
                continue
            path.append(candidates[i])
            dfs(i + 1, rem - candidates[i])
            path.pop()

    dfs(0, target)
    return res`,
    javascript: `function combinationSum2(candidates, target) {
  candidates.sort((a, b) => a - b);
  const res = [];
  const path = [];
  function dfs(start, rem) {
    if (rem === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i < candidates.length; i++) {
      if (candidates[i] > rem) break;
      if (i > start && candidates[i] === candidates[i - 1]) continue;
      path.push(candidates[i]);
      dfs(i + 1, rem - candidates[i]);
      path.pop();
    }
  }
  dfs(0, target);
  return res;
}`,
    cpp: `vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
    sort(candidates.begin(), candidates.end());
    vector<vector<int>> res;
    vector<int> path;
    function<void(int, int)> dfs = [&](int start, int rem) {
        if (rem == 0) { res.push_back(path); return; }
        for (int i = start; i < (int)candidates.size(); i++) {
            if (candidates[i] > rem) break;
            if (i > start && candidates[i] == candidates[i - 1]) continue;
            path.push_back(candidates[i]);
            dfs(i + 1, rem - candidates[i]);
            path.pop_back();
        }
    };
    dfs(0, target);
    return res;
}`,
    java: `public List<List<Integer>> combinationSum2(int[] candidates, int target) {
    Arrays.sort(candidates);
    List<List<Integer>> res = new ArrayList<>();
    combSum2Dfs(candidates, 0, target, new ArrayList<>(), res);
    return res;
}
private void combSum2Dfs(int[] cand, int start, int rem, List<Integer> path, List<List<Integer>> res) {
    if (rem == 0) { res.add(new ArrayList<>(path)); return; }
    for (int i = start; i < cand.length; i++) {
        if (cand[i] > rem) break;
        if (i > start && cand[i] == cand[i - 1]) continue;
        path.add(cand[i]);
        combSum2Dfs(cand, i + 1, rem - cand[i], path, res);
        path.remove(path.size() - 1);
    }
}`,
  },
  'dsa-heap-02': {
    python: `def topKFrequent(nums, k):
    # Bucket sort by frequency achieves O(n) worst-case without full O(n log n) sorting.
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
    buckets = [[] for _ in range(len(nums) + 1)]
    for val, count in freq.items():
        buckets[count].append(val)
    res = []
    for count in range(len(buckets) - 1, 0, -1):
        for val in buckets[count]:
            res.append(val)
            if len(res) == k:
                return res
    return res`,
    javascript: `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const x of nums) freq.set(x, (freq.get(x) ?? 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [val, count] of freq.entries()) buckets[count].push(val);
  const res = [];
  for (let c = buckets.length - 1; c > 0 && res.length < k; c--) {
    for (const val of buckets[c]) {
      res.push(val);
      if (res.length === k) return res;
    }
  }
  return res;
}`,
    cpp: `vector<int> topKFrequent(vector<int>& nums, int k) {
    unordered_map<int, int> freq;
    for (int x : nums) freq[x]++;
    vector<vector<int>> buckets(nums.size() + 1);
    for (auto& [val, c] : freq) buckets[c].push_back(val);
    vector<int> res;
    for (int c = (int)buckets.size() - 1; c > 0 && (int)res.size() < k; c--) {
        for (int val : buckets[c]) {
            res.push_back(val);
            if ((int)res.size() == k) return res;
        }
    }
    return res;
}`,
    java: `public int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    for (int x : nums) freq.put(x, freq.getOrDefault(x, 0) + 1);
    List<Integer>[] buckets = new List[nums.length + 1];
    for (Map.Entry<Integer, Integer> e : freq.entrySet()) {
        int c = e.getValue();
        if (buckets[c] == null) buckets[c] = new ArrayList<>();
        buckets[c].add(e.getKey());
    }
    int[] res = new int[k];
    int idx = 0;
    for (int c = buckets.length - 1; c > 0 && idx < k; c--) {
        if (buckets[c] == null) continue;
        for (int val : buckets[c]) {
            res[idx++] = val;
            if (idx == k) return res;
        }
    }
    return res;
}`,
  },
  'dsa-heap-04': {
    python: `def eraseOverlapIntervals(intervals):
    # Greedy earliest end-time leaves maximum room for subsequent non-overlapping intervals.
    if not intervals:
        return 0
    intervals.sort(key=lambda iv: iv[1])
    end = intervals[0][1]
    removals = 0
    for start, finish in intervals[1:]:
        if start < end:
            removals += 1
        else:
            end = finish
    return removals`,
    javascript: `function eraseOverlapIntervals(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  let end = sorted[0][1];
  let removals = 0;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i][0] < end) removals++;
    else end = sorted[i][1];
  }
  return removals;
}`,
    cpp: `int eraseOverlapIntervals(vector<vector<int>>& intervals) {
    if (intervals.empty()) return 0;
    sort(intervals.begin(), intervals.end(), [](const auto& a, const auto& b) {
        return a[1] < b[1];
    });
    int end = intervals[0][1], removals = 0;
    for (size_t i = 1; i < intervals.size(); i++) {
        if (intervals[i][0] < end) removals++;
        else end = intervals[i][1];
    }
    return removals;
}`,
    java: `public int eraseOverlapIntervals(int[][] intervals) {
    if (intervals.length == 0) return 0;
    Arrays.sort(intervals, Comparator.comparingInt(a -> a[1]));
    int end = intervals[0][1], removals = 0;
    for (int i = 1; i < intervals.length; i++) {
        if (intervals[i][0] < end) removals++;
        else end = intervals[i][1];
    }
    return removals;
}`,
  },
  'dsa-heap-05': {
    python: `def canJump(nums):
    # Track furthest reachable index; fail immediately if current index exceeds reach.
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + jump)
    return True`,
    javascript: `function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}`,
    cpp: `bool canJump(vector<int>& nums) {
    int reach = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i > reach) return false;
        reach = max(reach, i + nums[i]);
    }
    return true;
}`,
    java: `public boolean canJump(int[] nums) {
    int reach = 0;
    for (int i = 0; i < nums.length; i++) {
        if (i > reach) return false;
        reach = Math.max(reach, i + nums[i]);
    }
    return true;
}`,
  },
  'dsa-grp-02': {
    python: `def orangesRotting(grid):
    from collections import deque
    rows, cols = len(grid), len(grid[0])
    q = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                q.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1
    minutes = 0
    # Multi-source BFS spreads rot synchronously layer by layer each minute.
    while q and fresh > 0:
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
        minutes += 1
    return minutes if fresh == 0 else -1`,
    javascript: `function orangesRotting(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const q = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) q.push([r, c]);
      else if (grid[r][c] === 1) fresh++;
    }
  }
  let minutes = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (q.length > 0 && fresh > 0) {
    const size = q.length;
    for (let i = 0; i < size; i++) {
      const [r, c] = q.shift();
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1) {
          grid[nr][nc] = 2;
          fresh--;
          q.push([nr, nc]);
        }
      }
    }
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}`,
    cpp: `int orangesRotting(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size(), fresh = 0;
    queue<pair<int, int>> q;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 2) q.push({r, c});
            else if (grid[r][c] == 1) fresh++;
        }
    }
    int mins = 0;
    int dirs[4][2] = {{1,0},{-1,0},{0,1},{0,-1}};
    while (!q.empty() && fresh > 0) {
        int sz = (int)q.size();
        while (sz--) {
            auto [r, c] = q.front(); q.pop();
            for (auto& d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                    grid[nr][nc] = 2;
                    fresh--;
                    q.push({nr, nc});
                }
            }
        }
        mins++;
    }
    return fresh == 0 ? mins : -1;
}`,
    java: `public int orangesRotting(int[][] grid) {
    int rows = grid.length, cols = grid[0].length, fresh = 0;
    Queue<int[]> q = new ArrayDeque<>();
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 2) q.offer(new int[]{r, c});
            else if (grid[r][c] == 1) fresh++;
        }
    }
    int mins = 0;
    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
    while (!q.isEmpty() && fresh > 0) {
        int sz = q.size();
        for (int i = 0; i < sz; i++) {
            int[] cur = q.poll();
            for (int[] d : dirs) {
                int nr = cur[0] + d[0], nc = cur[1] + d[1];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                    grid[nr][nc] = 2;
                    fresh--;
                    q.offer(new int[]{nr, nc});
                }
            }
        }
        mins++;
    }
    return fresh == 0 ? mins : -1;
}`,
  },
  'dsa-grp-03': {
    python: `def floodFill(image, sr, sc, color):
    orig = image[sr][sc]
    if orig == color:
        return image
    rows, cols = len(image), len(image[0])

    def dfs(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols or image[r][c] != orig:
            return
        image[r][c] = color
        dfs(r + 1, c)
        dfs(r - 1, c)
        dfs(r, c + 1)
        dfs(r, c - 1)

    dfs(sr, sc)
    return image`,
    javascript: `function floodFill(image, sr, sc, color) {
  const orig = image[sr][sc];
  if (orig === color) return image;
  const rows = image.length;
  const cols = image[0].length;
  function dfs(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || image[r][c] !== orig) return;
    image[r][c] = color;
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  }
  dfs(sr, sc);
  return image;
}`,
    cpp: `vector<vector<int>> floodFill(vector<vector<int>>& image, int sr, int sc, int color) {
    int orig = image[sr][sc];
    if (orig == color) return image;
    int rows = (int)image.size(), cols = (int)image[0].size();
    function<void(int, int)> dfs = [&](int r, int c) {
        if (r < 0 || r >= rows || c < 0 || c >= cols || image[r][c] != orig) return;
        image[r][c] = color;
        dfs(r + 1, c);
        dfs(r - 1, c);
        dfs(r, c + 1);
        dfs(r, c - 1);
    };
    dfs(sr, sc);
    return image;
}`,
    java: `public int[][] floodFill(int[][] image, int sr, int sc, int color) {
    int orig = image[sr][sc];
    if (orig == color) return image;
    floodDfs(image, sr, sc, orig, color);
    return image;
}
private void floodDfs(int[][] img, int r, int c, int orig, int color) {
    if (r < 0 || r >= img.length || c < 0 || c >= img[0].length || img[r][c] != orig) return;
    img[r][c] = color;
    floodDfs(img, r + 1, c, orig, color);
    floodDfs(img, r - 1, c, orig, color);
    floodDfs(img, r, c + 1, orig, color);
    floodDfs(img, r, c - 1, orig, color);
}`,
  },
  'dsa-grp-05': {
    python: `def findOrder(numCourses, prerequisites):
    from collections import deque
    adj = [[] for _ in range(numCourses)]
    indegree = [0] * numCourses
    for course, prereq in prerequisites:
        adj[prereq].append(course)
        indegree[course] += 1
    q = deque(i for i in range(numCourses) if indegree[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                q.append(v)
    return order if len(order) == numCourses else []`,
    javascript: `function findOrder(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);
  for (const [course, prereq] of prerequisites) {
    adj[prereq].push(course);
    indegree[course]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) if (indegree[i] === 0) q.push(i);
  const order = [];
  while (q.length > 0) {
    const u = q.shift();
    order.push(u);
    for (const v of adj[u]) {
      if (--indegree[v] === 0) q.push(v);
    }
  }
  return order.length === numCourses ? order : [];
}`,
    cpp: `vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
    vector<vector<int>> adj(numCourses);
    vector<int> indeg(numCourses, 0), order;
    for (auto& e : prerequisites) { adj[e[1]].push_back(e[0]); indeg[e[0]]++; }
    queue<int> q;
    for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.push(i);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return (int)order.size() == numCourses ? order : vector<int>{};
}`,
    java: `public int[] findOrder(int numCourses, int[][] prerequisites) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
    int[] indeg = new int[numCourses];
    for (int[] e : prerequisites) { adj.get(e[1]).add(e[0]); indeg[e[0]]++; }
    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);
    int[] order = new int[numCourses];
    int idx = 0;
    while (!q.isEmpty()) {
        int u = q.poll();
        order[idx++] = u;
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return idx == numCourses ? order : new int[0];
}`,
  },
  'dsa-grp-06': {
    python: `def maxAreaOfIsland(grid):
    rows, cols = len(grid), len(grid[0])

    def dfs(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols or grid[r][c] != 1:
            return 0
        grid[r][c] = 0
        return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1)

    best = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                best = max(best, dfs(r, c))
    return best`,
    javascript: `function maxAreaOfIsland(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  function dfs(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] !== 1) return 0;
    grid[r][c] = 0;
    return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1);
  }
  let best = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) best = Math.max(best, dfs(r, c));
    }
  }
  return best;
}`,
    cpp: `int maxAreaOfIsland(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size(), best = 0;
    function<int(int, int)> dfs = [&](int r, int c) {
        if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] != 1) return 0;
        grid[r][c] = 0;
        return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1);
    };
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 1) best = max(best, dfs(r, c));
        }
    }
    return best;
}`,
    java: `public int maxAreaOfIsland(int[][] grid) {
    int best = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[0].length; c++) {
            if (grid[r][c] == 1) best = Math.max(best, islandAreaDfs(grid, r, c));
        }
    }
    return best;
}
private int islandAreaDfs(int[][] g, int r, int c) {
    if (r < 0 || r >= g.length || c < 0 || c >= g[0].length || g[r][c] != 1) return 0;
    g[r][c] = 0;
    return 1 + islandAreaDfs(g, r + 1, c) + islandAreaDfs(g, r - 1, c)
             + islandAreaDfs(g, r, c + 1) + islandAreaDfs(g, r, c - 1);
}`,
  },
  'dsa-str-02': {
    python: `def findMaxAverage(nums, k):
    # Fixed-size sliding window: seed sum of first k elements, then add incoming / drop outgoing.
    cur = sum(nums[:k])
    best = cur
    for i in range(k, len(nums)):
        cur += nums[i] - nums[i - k]
        if cur > best:
            best = cur
    return best / k`,
    javascript: `function findMaxAverage(nums, k) {
  let cur = 0;
  for (let i = 0; i < k; i++) cur += nums[i];
  let best = cur;
  for (let i = k; i < nums.length; i++) {
    cur += nums[i] - nums[i - k];
    if (cur > best) best = cur;
  }
  return best / k;
}`,
    cpp: `double findMaxAverage(vector<int>& nums, int k) {
    long long cur = 0;
    for (int i = 0; i < k; i++) cur += nums[i];
    long long best = cur;
    for (int i = k; i < (int)nums.size(); i++) {
        cur += nums[i] - nums[i - k];
        best = max(best, cur);
    }
    return (double)best / k;
}`,
    java: `public double findMaxAverage(int[] nums, int k) {
    long cur = 0;
    for (int i = 0; i < k; i++) cur += nums[i];
    long best = cur;
    for (int i = k; i < nums.length; i++) {
        cur += nums[i] - nums[i - k];
        if (cur > best) best = cur;
    }
    return (double) best / k;
}`,
  },
  'dsa-str-07': {
    python: `def longestOnes(nums, k):
    # Maintain a sliding window [left..right] containing at most k flipped zeros.
    left = zeros = best = 0
    for right, val in enumerate(nums):
        if val == 0:
            zeros += 1
        while zeros > k:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
    javascript: `function longestOnes(nums, k) {
  let left = 0;
  let zeros = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeros++;
    while (zeros > k) {
      if (nums[left++] === 0) zeros--;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    cpp: `int longestOnes(vector<int>& nums, int k) {
    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > k) {
            if (nums[left++] == 0) zeros--;
        }
        best = max(best, right - left + 1);
    }
    return best;
}`,
    java: `public int longestOnes(int[] nums, int k) {
    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < nums.length; right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > k) {
            if (nums[left++] == 0) zeros--;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
  },
  'dsa-str-08': {
    python: `def longestPalindrome(s):
    if len(s) < 2:
        return s
    best_l = best_r = 0

    def expand(l, r):
        nonlocal best_l, best_r
        while l >= 0 and r < len(s) and s[l] == s[r]:
            if r - l > best_r - best_l:
                best_l, best_r = l, r
            l -= 1
            r += 1

    # Expand odd (i, i) and even (i, i + 1) centers in O(1) auxiliary space.
    for i in range(len(s)):
        expand(i, i)
        expand(i, i + 1)
    return s[best_l : best_r + 1]`,
    javascript: `function longestPalindrome(s) {
  if (s.length < 2) return s;
  let bestL = 0;
  let bestR = 0;
  const expand = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      if (r - l > bestR - bestL) {
        bestL = l;
        bestR = r;
      }
      l--;
      r++;
    }
  };
  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return s.slice(bestL, bestR + 1);
}`,
    cpp: `string longestPalindrome(string s) {
    if (s.size() < 2) return s;
    int bestL = 0, bestLen = 1, n = (int)s.size();
    auto expand = [&](int l, int r) {
        while (l >= 0 && r < n && s[l] == s[r]) {
            if (r - l + 1 > bestLen) { bestL = l; bestLen = r - l + 1; }
            l--; r++;
        }
    };
    for (int i = 0; i < n; i++) { expand(i, i); expand(i, i + 1); }
    return s.substr(bestL, bestLen);
}`,
    java: `public String longestPalindrome(String s) {
    if (s.length() < 2) return s;
    int bestL = 0, bestR = 0;
    for (int i = 0; i < s.length(); i++) {
        int[] odd = expandCenter(s, i, i);
        if (odd[1] - odd[0] > bestR - bestL) { bestL = odd[0]; bestR = odd[1]; }
        int[] even = expandCenter(s, i, i + 1);
        if (even[1] - even[0] > bestR - bestL) { bestL = even[0]; bestR = even[1]; }
    }
    return s.substring(bestL, bestR + 1);
}
private int[] expandCenter(String s, int l, int r) {
    while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
    return new int[]{l + 1, r - 1};
}`,
  },
  'dsa-bs-02': {
    python: `def searchRange(nums, target):
    def bound(is_first):
        l, r, ans = 0, len(nums) - 1, -1
        while l <= r:
            m = (l + r) // 2
            if nums[m] == target:
                ans = m
                if is_first:
                    r = m - 1
                else:
                    l = m + 1
            elif nums[m] < target:
                l = m + 1
            else:
                r = m - 1
        return ans

    return [bound(True), bound(False)]`,
    javascript: `function searchRange(nums, target) {
  const bound = (isFirst) => {
    let l = 0;
    let r = nums.length - 1;
    let ans = -1;
    while (l <= r) {
      const m = (l + r) >> 1;
      if (nums[m] === target) {
        ans = m;
        if (isFirst) r = m - 1;
        else l = m + 1;
      } else if (nums[m] < target) l = m + 1;
      else r = m - 1;
    }
    return ans;
  };
  return [bound(true), bound(false)];
}`,
    cpp: `vector<int> searchRange(vector<int>& nums, int target) {
    auto bound = [&](bool first) {
        int l = 0, r = (int)nums.size() - 1, ans = -1;
        while (l <= r) {
            int m = l + (r - l) / 2;
            if (nums[m] == target) { ans = m; if (first) r = m - 1; else l = m + 1; }
            else if (nums[m] < target) l = m + 1;
            else r = m - 1;
        }
        return ans;
    };
    return {bound(true), bound(false)};
}`,
    java: `public int[] searchRange(int[] nums, int target) {
    return new int[]{findBound(nums, target, true), findBound(nums, target, false)};
}
private int findBound(int[] nums, int target, boolean first) {
    int l = 0, r = nums.length - 1, ans = -1;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (nums[m] == target) { ans = m; if (first) r = m - 1; else l = m + 1; }
        else if (nums[m] < target) l = m + 1;
        else r = m - 1;
    }
    return ans;
}`,
  },
  'dsa-bs-06': {
    python: `def shipWithinDays(weights, days):
    # Capacity must carry at least the heaviest single package and at most total sum.
    lo, hi = max(weights), sum(weights)
    while lo < hi:
        cap = (lo + hi) // 2
        used_days, load = 1, 0
        for w in weights:
            if load + w > cap:
                used_days += 1
                load = 0
            load += w
        if used_days <= days:
            hi = cap
        else:
            lo = cap + 1
    return lo`,
    javascript: `function shipWithinDays(weights, days) {
  let lo = Math.max(...weights);
  let hi = weights.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const cap = (lo + hi) >> 1;
    let usedDays = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > cap) {
        usedDays++;
        load = 0;
      }
      load += w;
    }
    if (usedDays <= days) hi = cap;
    else lo = cap + 1;
  }
  return lo;
}`,
    cpp: `int shipWithinDays(vector<int>& weights, int days) {
    int lo = *max_element(weights.begin(), weights.end());
    int hi = accumulate(weights.begin(), weights.end(), 0);
    while (lo < hi) {
        int cap = lo + (hi - lo) / 2, used = 1, load = 0;
        for (int w : weights) {
            if (load + w > cap) { used++; load = 0; }
            load += w;
        }
        if (used <= days) hi = cap;
        else lo = cap + 1;
    }
    return lo;
}`,
    java: `public int shipWithinDays(int[] weights, int days) {
    int lo = 0, hi = 0;
    for (int w : weights) { lo = Math.max(lo, w); hi += w; }
    while (lo < hi) {
        int cap = lo + (hi - lo) / 2, used = 1, load = 0;
        for (int w : weights) {
            if (load + w > cap) { used++; load = 0; }
            load += w;
        }
        if (used <= days) hi = cap;
        else lo = cap + 1;
    }
    return lo;
}`,
  },
  'dsa-bs-07': {
    python: `def searchMatrix(matrix, target):
    rows, cols = len(matrix), len(matrix[0])
    lo, hi = 0, rows * cols - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        val = matrix[mid // cols][mid % cols]
        if val == target:
            return True
        if val < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False`,
    javascript: `function searchMatrix(matrix, target) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let lo = 0;
  let hi = rows * cols - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const val = matrix[Math.floor(mid / cols)][mid % cols];
    if (val === target) return true;
    if (val < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}`,
    cpp: `bool searchMatrix(vector<vector<int>>& matrix, int target) {
    int rows = (int)matrix.size(), cols = (int)matrix[0].size();
    int lo = 0, hi = rows * cols - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int val = matrix[mid / cols][mid % cols];
        if (val == target) return true;
        if (val < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}`,
    java: `public boolean searchMatrix(int[][] matrix, int target) {
    int rows = matrix.length, cols = matrix[0].length;
    int lo = 0, hi = rows * cols - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int val = matrix[mid / cols][mid % cols];
        if (val == target) return true;
        if (val < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}`,
  },
  'dsa-bs-08': {
    python: `def findPeakElement(nums):
    # Follow whichever neighbor rises higher to guarantee landing on a local peak in O(log n).
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[mid + 1]:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    javascript: `function findPeakElement(nums) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[mid + 1]) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cpp: `int findPeakElement(vector<int>& nums) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[mid + 1]) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
    java: `public int findPeakElement(int[] nums) {
    int lo = 0, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[mid + 1]) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
  },
  'dsa-bs-09': {
    python: `def mySqrt(x):
    if x < 2:
        return x
    lo, hi, ans = 1, x // 2, 1
    while lo <= hi:
        mid = (lo + hi) // 2
        sq = mid * mid
        if sq == x:
            return mid
        if sq < x:
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans`,
    javascript: `function mySqrt(x) {
  if (x < 2) return x;
  let lo = 1;
  let hi = Math.floor(x / 2);
  let ans = 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const sq = mid * mid;
    if (sq === x) return mid;
    if (sq < x) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}`,
    cpp: `int mySqrt(int x) {
    if (x < 2) return x;
    long long lo = 1, hi = x / 2, ans = 1;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        if (mid * mid == x) return (int)mid;
        if (mid * mid < x) { ans = mid; lo = mid + 1; }
        else hi = mid - 1;
    }
    return (int)ans;
}`,
    java: `public int mySqrt(int x) {
    if (x < 2) return x;
    long lo = 1, hi = x / 2, ans = 1;
    while (lo <= hi) {
        long mid = lo + (hi - lo) / 2;
        if (mid * mid == x) return (int) mid;
        if (mid * mid < x) { ans = mid; lo = mid + 1; }
        else hi = mid - 1;
    }
    return (int) ans;
}`,
  },
  'dsa-tree-05': {
    python: `def lowestCommonAncestor(tree, p, q):
    if not tree or tree[0] is None:
        return 0
    from collections import deque
    n = len(tree)
    children = {}
    build_q = deque([0])
    idx = 1
    while build_q and idx < n:
        u = build_q.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None:
            build_q.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None:
            build_q.append(r)
        idx += 1
        children[u] = (l, r)

    def lca(u):
        if u is None:
            return None
        if tree[u] == p or tree[u] == q:
            return tree[u]
        l_idx, r_idx = children.get(u, (None, None))
        left_hit = lca(l_idx)
        right_hit = lca(r_idx)
        if left_hit is not None and right_hit is not None:
            return tree[u]
        return left_hit if left_hit is not None else right_hit

    res = lca(0)
    return res if res is not None else 0`,
    javascript: `function lowestCommonAncestor(tree, p, q) {
  if (!tree || tree.length === 0 || tree[0] === null) return 0;
  const children = new Map();
  const buildQ = [0];
  let idx = 1;
  while (buildQ.length > 0 && idx < tree.length) {
    const u = buildQ.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) buildQ.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) buildQ.push(r);
    idx++;
    children.set(u, [l, r]);
  }
  const lca = (u) => {
    if (u === null) return null;
    if (tree[u] === p || tree[u] === q) return tree[u];
    const [l, r] = children.get(u) ?? [null, null];
    const lh = lca(l);
    const rh = lca(r);
    if (lh !== null && rh !== null) return tree[u];
    return lh !== null ? lh : rh;
  };
  return lca(0) ?? 0;
}`,
    cpp: `int lowestCommonAncestor(vector<optional<int>>& tree, int p, int q) {
    if (tree.empty() || !tree[0].has_value()) return 0;
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> bq; bq.push(0); int idx = 1;
    while (!bq.empty() && idx < n) {
        int u = bq.front(); bq.pop();
        if (idx < n && tree[idx].has_value()) { left[u] = idx; bq.push(idx); } idx++;
        if (idx < n && tree[idx].has_value()) { right[u] = idx; bq.push(idx); } idx++;
    }
    function<optional<int>(int)> lca = [&](int u) -> optional<int> {
        if (u == -1) return nullopt;
        if (*tree[u] == p || *tree[u] == q) return tree[u];
        auto lh = lca(left[u]), rh = lca(right[u]);
        if (lh.has_value() && rh.has_value()) return tree[u];
        return lh.has_value() ? lh : rh;
    };
    return lca(0).value_or(0);
}`,
    java: `public int lowestCommonAncestor(Integer[] tree, int p, int q) {
    if (tree == null || tree.length == 0 || tree[0] == null) return 0;
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1); Arrays.fill(right, -1);
    Queue<Integer> bq = new ArrayDeque<>(); bq.offer(0); int idx = 1;
    while (!bq.isEmpty() && idx < n) {
        int u = bq.poll();
        if (idx < n && tree[idx] != null) { left[u] = idx; bq.offer(idx); } idx++;
        if (idx < n && tree[idx] != null) { right[u] = idx; bq.offer(idx); } idx++;
    }
    Integer res = lcaDfs(0, tree, left, right, p, q);
    return res != null ? res : 0;
}
private Integer lcaDfs(int u, Integer[] tree, int[] left, int[] right, int p, int q) {
    if (u == -1) return null;
    if (tree[u] == p || tree[u] == q) return tree[u];
    Integer lh = lcaDfs(left[u], tree, left, right, p, q);
    Integer rh = lcaDfs(right[u], tree, left, right, p, q);
    if (lh != null && rh != null) return tree[u];
    return lh != null ? lh : rh;
}`,
  },
  'dsa-tree-06': {
    python: `def isValidBST(tree):
    if not tree or tree[0] is None:
        return True
    from collections import deque
    n = len(tree)
    children = {}
    bq = deque([0])
    idx = 1
    while bq and idx < n:
        u = bq.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None:
            bq.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None:
            bq.append(r)
        idx += 1
        children[u] = (l, r)

    # Propagate strict open bounds (lo, hi) down the tree.
    def dfs(u, lo, hi):
        if u is None:
            return True
        val = tree[u]
        if not (lo < val < hi):
            return False
        l, r = children.get(u, (None, None))
        return dfs(l, lo, val) and dfs(r, val, hi)

    return dfs(0, float('-inf'), float('inf'))`,
    javascript: `function isValidBST(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return true;
  const children = new Map();
  const bq = [0];
  let idx = 1;
  while (bq.length > 0 && idx < tree.length) {
    const u = bq.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) bq.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) bq.push(r);
    idx++;
    children.set(u, [l, r]);
  }
  const dfs = (u, lo, hi) => {
    if (u === null) return true;
    const val = tree[u];
    if (val <= lo || val >= hi) return false;
    const [l, r] = children.get(u) ?? [null, null];
    return dfs(l, lo, val) && dfs(r, val, hi);
  };
  return dfs(0, -Infinity, Infinity);
}`,
    cpp: `bool isValidBST(vector<optional<int>>& tree) {
    if (tree.empty() || !tree[0].has_value()) return true;
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> bq; bq.push(0); int idx = 1;
    while (!bq.empty() && idx < n) {
        int u = bq.front(); bq.pop();
        if (idx < n && tree[idx].has_value()) { left[u] = idx; bq.push(idx); } idx++;
        if (idx < n && tree[idx].has_value()) { right[u] = idx; bq.push(idx); } idx++;
    }
    function<bool(int, long long, long long)> dfs = [&](int u, long long lo, long long hi) {
        if (u == -1) return true;
        long long v = *tree[u];
        if (v <= lo || v >= hi) return false;
        return dfs(left[u], lo, v) && dfs(right[u], v, hi);
    };
    return dfs(0, LLONG_MIN, LLONG_MAX);
}`,
    java: `public boolean isValidBST(Integer[] tree) {
    if (tree == null || tree.length == 0 || tree[0] == null) return true;
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1); Arrays.fill(right, -1);
    Queue<Integer> bq = new ArrayDeque<>(); bq.offer(0); int idx = 1;
    while (!bq.isEmpty() && idx < n) {
        int u = bq.poll();
        if (idx < n && tree[idx] != null) { left[u] = idx; bq.offer(idx); } idx++;
        if (idx < n && tree[idx] != null) { right[u] = idx; bq.offer(idx); } idx++;
    }
    return bstBoundsDfs(0, Long.MIN_VALUE, Long.MAX_VALUE, tree, left, right);
}
private boolean bstBoundsDfs(int u, long lo, long hi, Integer[] tree, int[] left, int[] right) {
    if (u == -1) return true;
    long v = tree[u];
    if (v <= lo || v >= hi) return false;
    return bstBoundsDfs(left[u], lo, v, tree, left, right)
        && bstBoundsDfs(right[u], v, hi, tree, left, right);
}`,
  },
  'dsa-tree-07': {
    python: `def kthSmallest(tree, k):
    from collections import deque
    n = len(tree)
    children = {}
    bq = deque([0])
    idx = 1
    while bq and idx < n:
        u = bq.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None:
            bq.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None:
            bq.append(r)
        idx += 1
        children[u] = (l, r)

    # Iterative inorder traversal yields BST values in sorted ascending order.
    stack = []
    cur = 0
    count = 0
    while cur is not None or stack:
        while cur is not None:
            stack.append(cur)
            cur = children.get(cur, (None, None))[0]
        cur = stack.pop()
        count += 1
        if count == k:
            return tree[cur]
        cur = children.get(cur, (None, None))[1]
    return -1`,
    javascript: `function kthSmallest(tree, k) {
  const children = new Map();
  const bq = [0];
  let idx = 1;
  while (bq.length > 0 && idx < tree.length) {
    const u = bq.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) bq.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) bq.push(r);
    idx++;
    children.set(u, [l, r]);
  }
  const stack = [];
  let cur = 0;
  let count = 0;
  while (cur !== null || stack.length > 0) {
    while (cur !== null) {
      stack.push(cur);
      cur = (children.get(cur) ?? [null, null])[0];
    }
    cur = stack.pop();
    if (++count === k) return tree[cur];
    cur = (children.get(cur) ?? [null, null])[1];
  }
  return -1;
}`,
    cpp: `int kthSmallest(vector<optional<int>>& tree, int k) {
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> bq; bq.push(0); int idx = 1;
    while (!bq.empty() && idx < n) {
        int u = bq.front(); bq.pop();
        if (idx < n && tree[idx].has_value()) { left[u] = idx; bq.push(idx); } idx++;
        if (idx < n && tree[idx].has_value()) { right[u] = idx; bq.push(idx); } idx++;
    }
    stack<int> st;
    int cur = 0, count = 0;
    while (cur != -1 || !st.empty()) {
        while (cur != -1) { st.push(cur); cur = left[cur]; }
        cur = st.top(); st.pop();
        if (++count == k) return *tree[cur];
        cur = right[cur];
    }
    return -1;
}`,
    java: `public int kthSmallest(Integer[] tree, int k) {
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1); Arrays.fill(right, -1);
    Queue<Integer> bq = new ArrayDeque<>(); bq.offer(0); int idx = 1;
    while (!bq.isEmpty() && idx < n) {
        int u = bq.poll();
        if (idx < n && tree[idx] != null) { left[u] = idx; bq.offer(idx); } idx++;
        if (idx < n && tree[idx] != null) { right[u] = idx; bq.offer(idx); } idx++;
    }
    Deque<Integer> st = new ArrayDeque<>();
    int cur = 0, count = 0;
    while (cur != -1 || !st.isEmpty()) {
        while (cur != -1) { st.push(cur); cur = left[cur]; }
        cur = st.pop();
        if (++count == k) return tree[cur];
        cur = right[cur];
    }
    return -1;
}`,
  },
  'dsa-tree-08': {
    python: `def rightSideView(tree):
    if not tree or tree[0] is None:
        return []
    from collections import deque
    n = len(tree)
    children = {}
    bq = deque([0])
    idx = 1
    while bq and idx < n:
        u = bq.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None:
            bq.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None:
            bq.append(r)
        idx += 1
        children[u] = (l, r)

    # Last element popped at each BFS depth is visible from the right side.
    res = []
    bfs = deque([0])
    while bfs:
        size = len(bfs)
        for i in range(size):
            u = bfs.popleft()
            if i == size - 1:
                res.append(tree[u])
            l, r = children.get(u, (None, None))
            if l is not None:
                bfs.append(l)
            if r is not None:
                bfs.append(r)
    return res`,
    javascript: `function rightSideView(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return [];
  const children = new Map();
  const bq = [0];
  let idx = 1;
  while (bq.length > 0 && idx < tree.length) {
    const u = bq.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) bq.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) bq.push(r);
    idx++;
    children.set(u, [l, r]);
  }
  const res = [];
  const bfs = [0];
  while (bfs.length > 0) {
    const sz = bfs.length;
    for (let i = 0; i < sz; i++) {
      const u = bfs.shift();
      if (i === sz - 1) res.push(tree[u]);
      const [l, r] = children.get(u) ?? [null, null];
      if (l !== null) bfs.push(l);
      if (r !== null) bfs.push(r);
    }
  }
  return res;
}`,
    cpp: `vector<int> rightSideView(vector<optional<int>>& tree) {
    if (tree.empty() || !tree[0].has_value()) return {};
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> bq; bq.push(0); int idx = 1;
    while (!bq.empty() && idx < n) {
        int u = bq.front(); bq.pop();
        if (idx < n && tree[idx].has_value()) { left[u] = idx; bq.push(idx); } idx++;
        if (idx < n && tree[idx].has_value()) { right[u] = idx; bq.push(idx); } idx++;
    }
    vector<int> res;
    queue<int> bfs; bfs.push(0);
    while (!bfs.empty()) {
        int sz = (int)bfs.size();
        for (int i = 0; i < sz; i++) {
            int u = bfs.front(); bfs.pop();
            if (i == sz - 1) res.push_back(*tree[u]);
            if (left[u] != -1) bfs.push(left[u]);
            if (right[u] != -1) bfs.push(right[u]);
        }
    }
    return res;
}`,
    java: `public List<Integer> rightSideView(Integer[] tree) {
    List<Integer> res = new ArrayList<>();
    if (tree == null || tree.length == 0 || tree[0] == null) return res;
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1); Arrays.fill(right, -1);
    Queue<Integer> bq = new ArrayDeque<>(); bq.offer(0); int idx = 1;
    while (!bq.isEmpty() && idx < n) {
        int u = bq.poll();
        if (idx < n && tree[idx] != null) { left[u] = idx; bq.offer(idx); } idx++;
        if (idx < n && tree[idx] != null) { right[u] = idx; bq.offer(idx); } idx++;
    }
    Queue<Integer> bfs = new ArrayDeque<>(); bfs.offer(0);
    while (!bfs.isEmpty()) {
        int sz = bfs.size();
        for (int i = 0; i < sz; i++) {
            int u = bfs.poll();
            if (i == sz - 1) res.add(tree[u]);
            if (left[u] != -1) bfs.offer(left[u]);
            if (right[u] != -1) bfs.offer(right[u]);
        }
    }
    return res;
}`,
  },
  'dsa-dsu-03': {
    python: `def findCheapestPrice(n, flights, src, dst, k):
    # Bellman-Ford bounded to k + 1 edges prevents cascading multiple stops inside one round.
    INF = 10**12
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        nxt = dist[:]
        for u, v, w in flights:
            if dist[u] != INF and dist[u] + w < nxt[v]:
                nxt[v] = dist[u] + w
        dist = nxt
    return -1 if dist[dst] == INF else dist[dst]`,
    javascript: `function findCheapestPrice(n, flights, src, dst, k) {
  let dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  for (let i = 0; i <= k; i++) {
    const nxt = [...dist];
    for (const [u, v, w] of flights) {
      if (dist[u] !== Infinity && dist[u] + w < nxt[v]) {
        nxt[v] = dist[u] + w;
      }
    }
    dist = nxt;
  }
  return dist[dst] === Infinity ? -1 : dist[dst];
}`,
    cpp: `int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {
    const int INF = 1e9;
    vector<int> dist(n, INF);
    dist[src] = 0;
    for (int i = 0; i <= k; i++) {
        vector<int> nxt = dist;
        for (auto& e : flights) {
            if (dist[e[0]] != INF && dist[e[0]] + e[2] < nxt[e[1]]) {
                nxt[e[1]] = dist[e[0]] + e[2];
            }
        }
        dist.swap(nxt);
    }
    return dist[dst] == INF ? -1 : dist[dst];
}`,
    java: `public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
    final int INF = 1_000_000_000;
    int[] dist = new int[n];
    Arrays.fill(dist, INF);
    dist[src] = 0;
    for (int i = 0; i <= k; i++) {
        int[] nxt = dist.clone();
        for (int[] e : flights) {
            if (dist[e[0]] != INF && dist[e[0]] + e[2] < nxt[e[1]]) {
                nxt[e[1]] = dist[e[0]] + e[2];
            }
        }
        dist = nxt;
    }
    return dist[dst] == INF ? -1 : dist[dst];
}`,
  },
  'dsa-dsu-06': {
    python: `def makeConnected(n, connections):
    if len(connections) < n - 1:
        return -1
    parent = list(range(n))
    components = n

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for u, v in connections:
        pu, pv = find(u), find(v)
        if pu != pv:
            parent[pu] = pv
            components -= 1
    return components - 1`,
    javascript: `function makeConnected(n, connections) {
  if (connections.length < n - 1) return -1;
  const parent = Array.from({ length: n }, (_, i) => i);
  let components = n;
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  for (const [u, v] of connections) {
    const pu = find(u);
    const pv = find(v);
    if (pu !== pv) {
      parent[pu] = pv;
      components--;
    }
  }
  return components - 1;
}`,
    cpp: `int makeConnected(int n, vector<vector<int>>& connections) {
    if ((int)connections.size() < n - 1) return -1;
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    int components = n;
    auto find = [&](int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    };
    for (auto& e : connections) {
        int pu = find(e[0]), pv = find(e[1]);
        if (pu != pv) { parent[pu] = pv; components--; }
    }
    return components - 1;
}`,
    java: `public int makeConnected(int n, int[][] connections) {
    if (connections.length < n - 1) return -1;
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int components = n;
    for (int[] e : connections) {
        int pu = dsuFindConn(parent, e[0]), pv = dsuFindConn(parent, e[1]);
        if (pu != pv) { parent[pu] = pv; components--; }
    }
    return components - 1;
}
private int dsuFindConn(int[] parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}`,
  },
  'dsa-dp-05': {
    python: `def knapsack01(W, wt, val):
    # Reverse capacity loop ensures each item is considered at most once in O(W) space.
    dp = [0] * (W + 1)
    for weight, value in zip(wt, val):
        for cap in range(W, weight - 1, -1):
            dp[cap] = max(dp[cap], value + dp[cap - weight])
    return dp[W]`,
    javascript: `function knapsack01(W, wt, val) {
  const dp = new Array(W + 1).fill(0);
  for (let i = 0; i < wt.length; i++) {
    for (let cap = W; cap >= wt[i]; cap--) {
      dp[cap] = Math.max(dp[cap], val[i] + dp[cap - wt[i]]);
    }
  }
  return dp[W];
}`,
    cpp: `int knapsack01(int W, vector<int>& wt, vector<int>& val) {
    vector<int> dp(W + 1, 0);
    for (size_t i = 0; i < wt.size(); i++) {
        for (int cap = W; cap >= wt[i]; cap--) {
            dp[cap] = max(dp[cap], val[i] + dp[cap - wt[i]]);
        }
    }
    return dp[W];
}`,
    java: `public int knapsack01(int W, int[] wt, int[] val) {
    int[] dp = new int[W + 1];
    for (int i = 0; i < wt.length; i++) {
        for (int cap = W; cap >= wt[i]; cap--) {
            dp[cap] = Math.max(dp[cap], val[i] + dp[cap - wt[i]]);
        }
    }
    return dp[W];
}`,
  },
  'dsa-fnd-06': {
    python: `def hammingWeight(n):
    # Brian Kernighan trick: n & (n - 1) strips the lowest set bit each iteration.
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count`,
    javascript: `function hammingWeight(n) {
  let count = 0;
  let x = n >>> 0;
  while (x !== 0) {
    x &= x - 1;
    count++;
  }
  return count;
}`,
    cpp: `int hammingWeight(int n) {
    int count = 0;
    unsigned int x = (unsigned int)n;
    while (x != 0) {
        x &= x - 1;
        count++;
    }
    return count;
}`,
    java: `public int hammingWeight(int n) {
    int count = 0;
    while (n != 0) {
        n &= (n - 1);
        count++;
    }
    return count;
}`,
  },
  'dsa-fnd-07': {
    python: `def isPowerOfTwo(n):
    # Powers of two are strictly positive and contain exactly one set bit.
    return n > 0 and (n & (n - 1)) == 0`,
    javascript: `function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;
}`,
    cpp: `bool isPowerOfTwo(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}`,
    java: `public boolean isPowerOfTwo(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}`,
  },
  'dsa-fnd-08': {
    python: `def fib(n):
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
    javascript: `function fib(n) {
  if (n <= 1) return n;
  let a = 0;
  let b = 1;
  for (let i = 2; i <= n; i++) {
    const next = a + b;
    a = b;
    b = next;
  }
  return b;
}`,
    cpp: `int fib(int n) {
    if (n <= 1) return n;
    int a = 0, b = 1;
    for (int i = 2; i <= n; i++) {
        int nxt = a + b;
        a = b;
        b = nxt;
    }
    return b;
}`,
    java: `public int fib(int n) {
    if (n <= 1) return n;
    int a = 0, b = 1;
    for (int i = 2; i <= n; i++) {
        int nxt = a + b;
        a = b;
        b = nxt;
    }
    return b;
}`,
  },
  'dsa-fnd-09': {
    python: `def gcd(a, b):
    # Euclidean division preserves gcd(a, b) = gcd(b, a % b).
    while b:
        a, b = b, a % b
    return abs(a)`,
    javascript: `function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const rem = x % y;
    x = y;
    y = rem;
  }
  return x;
}`,
    cpp: `int gcd(int a, int b) {
    a = abs(a);
    b = abs(b);
    while (b != 0) {
        int rem = a % b;
        a = b;
        b = rem;
    }
    return a;
}`,
    java: `public int gcd(int a, int b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b != 0) {
        int rem = a % b;
        a = b;
        b = rem;
    }
    return a;
}`,
  },
  'dsa-arr-05': {
    python: `def maxArea(height):
    # Advance the shorter vertical wall inward: moving the taller wall can only reduce width without lifting min height.
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        best = max(best, min(height[l], height[r]) * (r - l))
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best`,
    javascript: `function maxArea(height) {
  let l = 0;
  let r = height.length - 1;
  let best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}`,
    cpp: `int maxArea(vector<int>& height) {
    int l = 0, r = (int)height.size() - 1, best = 0;
    while (l < r) {
        best = max(best, min(height[l], height[r]) * (r - l));
        if (height[l] < height[r]) l++;
        else r--;
    }
    return best;
}`,
    java: `public int maxArea(int[] height) {
    int l = 0, r = height.length - 1, best = 0;
    while (l < r) {
        best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
        if (height[l] < height[r]) l++;
        else r--;
    }
    return best;
}`,
  },
  'dsa-arr-07': {
    python: `def moveZeroes(nums):
    # Snowball write pointer keeps non-zero relative order while compacting zeros to the right.
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1
    return nums`,
    javascript: `function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
  return nums;
}`,
    cpp: `vector<int> moveZeroes(vector<int>& nums) {
    int write = 0;
    for (int read = 0; read < (int)nums.size(); read++) {
        if (nums[read] != 0) swap(nums[write++], nums[read]);
    }
    return nums;
}`,
    java: `public int[] moveZeroes(int[] nums) {
    int write = 0;
    for (int read = 0; read < nums.length; read++) {
        if (nums[read] != 0) {
            int tmp = nums[write];
            nums[write++] = nums[read];
            nums[read] = tmp;
        }
    }
    return nums;
}`,
  },
  'dsa-arr-09': {
    python: `def productExceptSelf(nums):
    n = len(nums)
    ans = [1] * n
    prefix = 1
    for i in range(n):
        ans[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):
        ans[i] *= suffix
        suffix *= nums[i]
    return ans`,
    javascript: `function productExceptSelf(nums) {
  const n = nums.length;
  const ans = new Array(n).fill(1);
  let prefix = 1;
  for (let i = 0; i < n; i++) {
    ans[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    ans[i] *= suffix;
    suffix *= nums[i];
  }
  return ans;
}`,
    cpp: `vector<int> productExceptSelf(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> ans(n, 1);
    int prefix = 1;
    for (int i = 0; i < n; i++) { ans[i] = prefix; prefix *= nums[i]; }
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) { ans[i] *= suffix; suffix *= nums[i]; }
    return ans;
}`,
    java: `public int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] ans = new int[n];
    int prefix = 1;
    for (int i = 0; i < n; i++) { ans[i] = prefix; prefix *= nums[i]; }
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) { ans[i] *= suffix; suffix *= nums[i]; }
    return ans;
}`,
  },
  'dsa-arr-10': {
    python: `def rotateArray(nums, k):
    n = len(nums)
    if n == 0:
        return nums
    k %= n

    def rev(l, r):
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1

    # Three in-place reversals achieve O(1) extra space right rotation.
    rev(0, n - 1)
    rev(0, k - 1)
    rev(k, n - 1)
    return nums`,
    javascript: `function rotateArray(nums, k) {
  const n = nums.length;
  if (n === 0) return nums;
  k %= n;
  const rev = (l, r) => {
    while (l < r) {
      [nums[l], nums[r]] = [nums[r], nums[l]];
      l++;
      r--;
    }
  };
  rev(0, n - 1);
  rev(0, k - 1);
  rev(k, n - 1);
  return nums;
}`,
    cpp: `vector<int> rotateArray(vector<int>& nums, int k) {
    int n = (int)nums.size();
    if (n == 0) return nums;
    k %= n;
    reverse(nums.begin(), nums.end());
    reverse(nums.begin(), nums.begin() + k);
    reverse(nums.begin() + k, nums.end());
    return nums;
}`,
    java: `public int[] rotateArray(int[] nums, int k) {
    int n = nums.length;
    if (n == 0) return nums;
    k %= n;
    revRange(nums, 0, n - 1);
    revRange(nums, 0, k - 1);
    revRange(nums, k, n - 1);
    return nums;
}
private void revRange(int[] a, int l, int r) {
    while (l < r) { int t = a[l]; a[l++] = a[r]; a[r--] = t; }
}`,
  },
  'dsa-dp-06': {
    python: `def lengthOfLIS(nums):
    import bisect
    # tails[i] holds smallest possible ending value of an increasing subsequence of length i + 1.
    tails = []
    for x in nums:
        idx = bisect.bisect_left(tails, x)
        if idx == len(tails):
            tails.append(x)
        else:
            tails[idx] = x
    return len(tails)`,
    javascript: `function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x;
  }
  return tails.length;
}`,
    cpp: `int lengthOfLIS(vector<int>& nums) {
    vector<int> tails;
    for (int x : nums) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return (int)tails.size();
}`,
    java: `public int lengthOfLIS(int[] nums) {
    int[] tails = new int[nums.length];
    int size = 0;
    for (int x : nums) {
        int lo = 0, hi = size;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (tails[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        tails[lo] = x;
        if (lo == size) size++;
    }
    return size;
}`,
  },
  'dsa-dp-07': {
    python: `def longestCommonSubsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [0] * (n + 1)
    for i in range(m):
        nxt = [0] * (n + 1)
        for j in range(n):
            if text1[i] == text2[j]:
                nxt[j + 1] = 1 + dp[j]
            else:
                nxt[j + 1] = max(dp[j + 1], nxt[j])
        dp = nxt
    return dp[n]`,
    javascript: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length;
  const n = text2.length;
  let dp = new Array(n + 1).fill(0);
  for (let i = 0; i < m; i++) {
    const nxt = new Array(n + 1).fill(0);
    for (let j = 0; j < n; j++) {
      nxt[j + 1] =
        text1[i] === text2[j] ? 1 + dp[j] : Math.max(dp[j + 1], nxt[j]);
    }
    dp = nxt;
  }
  return dp[n];
}`,
    cpp: `int longestCommonSubsequence(string text1, string text2) {
    int m = (int)text1.size(), n = (int)text2.size();
    vector<int> dp(n + 1, 0), nxt(n + 1, 0);
    for (int i = 0; i < m; i++) {
        fill(nxt.begin(), nxt.end(), 0);
        for (int j = 0; j < n; j++) {
            nxt[j + 1] = (text1[i] == text2[j]) ? 1 + dp[j] : max(dp[j + 1], nxt[j]);
        }
        dp.swap(nxt);
    }
    return dp[n];
}`,
    java: `public int longestCommonSubsequence(String text1, String text2) {
    int m = text1.length(), n = text2.length();
    int[] dp = new int[n + 1];
    for (int i = 0; i < m; i++) {
        int[] nxt = new int[n + 1];
        for (int j = 0; j < n; j++) {
            nxt[j + 1] = (text1.charAt(i) == text2.charAt(j))
                ? 1 + dp[j]
                : Math.max(dp[j + 1], nxt[j]);
        }
        dp = nxt;
    }
    return dp[n];
}`,
  },
  'dsa-dp-08': {
    python: `def uniquePaths(m, n):
    dp = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            dp[c] += dp[c - 1]
    return dp[-1]`,
    javascript: `function uniquePaths(m, n) {
  const dp = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      dp[c] += dp[c - 1];
    }
  }
  return dp[n - 1];
}`,
    cpp: `int uniquePaths(int m, int n) {
    vector<int> dp(n, 1);
    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) dp[c] += dp[c - 1];
    }
    return dp[n - 1];
}`,
    java: `public int uniquePaths(int m, int n) {
    int[] dp = new int[n];
    Arrays.fill(dp, 1);
    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) dp[c] += dp[c - 1];
    }
    return dp[n - 1];
}`,
  },
  'dsa-dp-09': {
    python: `def minPathSum(grid):
    rows, cols = len(grid), len(grid[0])
    dp = [0] * cols
    dp[0] = grid[0][0]
    for c in range(1, cols):
        dp[c] = dp[c - 1] + grid[0][c]
    for r in range(1, rows):
        dp[0] += grid[r][0]
        for c in range(1, cols):
            dp[c] = grid[r][c] + min(dp[c], dp[c - 1])
    return dp[-1]`,
    javascript: `function minPathSum(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const dp = new Array(cols).fill(0);
  dp[0] = grid[0][0];
  for (let c = 1; c < cols; c++) dp[c] = dp[c - 1] + grid[0][c];
  for (let r = 1; r < rows; r++) {
    dp[0] += grid[r][0];
    for (let c = 1; c < cols; c++) {
      dp[c] = grid[r][c] + Math.min(dp[c], dp[c - 1]);
    }
  }
  return dp[cols - 1];
}`,
    cpp: `int minPathSum(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    vector<int> dp(cols, 0);
    dp[0] = grid[0][0];
    for (int c = 1; c < cols; c++) dp[c] = dp[c - 1] + grid[0][c];
    for (int r = 1; r < rows; r++) {
        dp[0] += grid[r][0];
        for (int c = 1; c < cols; c++) dp[c] = grid[r][c] + min(dp[c], dp[c - 1]);
    }
    return dp[cols - 1];
}`,
    java: `public int minPathSum(int[][] grid) {
    int rows = grid.length, cols = grid[0].length;
    int[] dp = new int[cols];
    dp[0] = grid[0][0];
    for (int c = 1; c < cols; c++) dp[c] = dp[c - 1] + grid[0][c];
    for (int r = 1; r < rows; r++) {
        dp[0] += grid[r][0];
        for (int c = 1; c < cols; c++) dp[c] = grid[r][c] + Math.min(dp[c], dp[c - 1]);
    }
    return dp[cols - 1];
}`,
  },
  'dsa-dp-10': {
    python: `def wordBreak(s, wordDict):
    words = set(wordDict)
    n = len(s)
    dp = [False] * (n + 1)
    dp[0] = True
    max_len = max((len(w) for w in words), default=0)
    for i in range(1, n + 1):
        for j in range(max(0, i - max_len), i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[n]`,
    javascript: `function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;
  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && words.has(s.slice(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}`,
    cpp: `bool wordBreak(string s, vector<string>& wordDict) {
    unordered_set<string> words(wordDict.begin(), wordDict.end());
    int n = (int)s.size();
    vector<bool> dp(n + 1, false);
    dp[0] = true;
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j < i; j++) {
            if (dp[j] && words.count(s.substr(j, i - j))) { dp[i] = true; break; }
        }
    }
    return dp[n];
}`,
    java: `public boolean wordBreak(String s, List<String> wordDict) {
    Set<String> words = new HashSet<>(wordDict);
    boolean[] dp = new boolean[s.length() + 1];
    dp[0] = true;
    for (int i = 1; i <= s.length(); i++) {
        for (int j = 0; j < i; j++) {
            if (dp[j] && words.contains(s.substring(j, i))) { dp[i] = true; break; }
        }
    }
    return dp[s.length()];
}`,
  },
  'dsa-adv-05': {
    python: `def spiralOrder(matrix):
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            res.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            res.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                res.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                res.append(matrix[r][left])
            left += 1
    return res`,
    javascript: `function spiralOrder(matrix) {
  const res = [];
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) res.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) res.push(matrix[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) res.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) res.push(matrix[r][left]);
      left++;
    }
  }
  return res;
}`,
    cpp: `vector<int> spiralOrder(vector<vector<int>>& matrix) {
    vector<int> res;
    int top = 0, bottom = (int)matrix.size() - 1;
    int left = 0, right = (int)matrix[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) res.push_back(matrix[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) res.push_back(matrix[r][right]);
        right--;
        if (top <= bottom) { for (int c = right; c >= left; c--) res.push_back(matrix[bottom][c]); bottom--; }
        if (left <= right) { for (int r = bottom; r >= top; r--) res.push_back(matrix[r][left]); left++; }
    }
    return res;
}`,
    java: `public List<Integer> spiralOrder(int[][] matrix) {
    List<Integer> res = new ArrayList<>();
    int top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) res.add(matrix[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) res.add(matrix[r][right]);
        right--;
        if (top <= bottom) { for (int c = right; c >= left; c--) res.add(matrix[bottom][c]); bottom--; }
        if (left <= right) { for (int r = bottom; r >= top; r--) res.add(matrix[r][left]); left++; }
    }
    return res;
}`,
  },
  'dsa-adv-06': {
    python: `def rotateMatrix(matrix):
    n = len(matrix)
    # Step 1: transpose across main diagonal; Step 2: reverse each row.
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    for row in matrix:
        row.reverse()
    return matrix`,
    javascript: `function rotateMatrix(matrix) {
  const n = matrix.length;
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
    }
  }
  for (const row of matrix) row.reverse();
  return matrix;
}`,
    cpp: `vector<vector<int>> rotateMatrix(vector<vector<int>>& matrix) {
    int n = (int)matrix.size();
    for (int r = 0; r < n; r++) {
        for (int c = r + 1; c < n; c++) swap(matrix[r][c], matrix[c][r]);
    }
    for (auto& row : matrix) reverse(row.begin(), row.end());
    return matrix;
}`,
    java: `public int[][] rotateMatrix(int[][] matrix) {
    int n = matrix.length;
    for (int r = 0; r < n; r++) {
        for (int c = r + 1; c < n; c++) {
            int tmp = matrix[r][c];
            matrix[r][c] = matrix[c][r];
            matrix[c][r] = tmp;
        }
    }
    for (int[] row : matrix) {
        for (int l = 0, r = n - 1; l < r; l++, r--) {
            int tmp = row[l]; row[l] = row[r]; row[r] = tmp;
        }
    }
    return matrix;
}`,
  },
  'dsa-adv-07': {
    python: `def setZeroes(matrix):
    rows, cols = len(matrix), len(matrix[0])
    row0_zero = any(matrix[0][c] == 0 for c in range(cols))
    col0_zero = any(matrix[r][0] == 0 for r in range(rows))
    for r in range(1, rows):
        for c in range(1, cols):
            if matrix[r][c] == 0:
                matrix[r][0] = 0
                matrix[0][c] = 0
    for r in range(1, rows):
        for c in range(1, cols):
            if matrix[r][0] == 0 or matrix[0][c] == 0:
                matrix[r][c] = 0
    if row0_zero:
        for c in range(cols):
            matrix[0][c] = 0
    if col0_zero:
        for r in range(rows):
            matrix[r][0] = 0
    return matrix`,
    javascript: `function setZeroes(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const row0 = matrix[0].some((v) => v === 0);
  const col0 = matrix.some((r) => r[0] === 0);
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      if (matrix[r][c] === 0) {
        matrix[r][0] = 0;
        matrix[0][c] = 0;
      }
    }
  }
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      if (matrix[r][0] === 0 || matrix[0][c] === 0) matrix[r][c] = 0;
    }
  }
  if (row0) for (let c = 0; c < cols; c++) matrix[0][c] = 0;
  if (col0) for (let r = 0; r < rows; r++) matrix[r][0] = 0;
  return matrix;
}`,
    cpp: `vector<vector<int>> setZeroes(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size(), cols = (int)matrix[0].size();
    bool row0 = false, col0 = false;
    for (int c = 0; c < cols; c++) if (matrix[0][c] == 0) row0 = true;
    for (int r = 0; r < rows; r++) if (matrix[r][0] == 0) col0 = true;
    for (int r = 1; r < rows; r++) {
        for (int c = 1; c < cols; c++) {
            if (matrix[r][c] == 0) { matrix[r][0] = 0; matrix[0][c] = 0; }
        }
    }
    for (int r = 1; r < rows; r++) {
        for (int c = 1; c < cols; c++) {
            if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
        }
    }
    if (row0) for (int c = 0; c < cols; c++) matrix[0][c] = 0;
    if (col0) for (int r = 0; r < rows; r++) matrix[r][0] = 0;
    return matrix;
}`,
    java: `public int[][] setZeroes(int[][] matrix) {
    int rows = matrix.length, cols = matrix[0].length;
    boolean row0 = false, col0 = false;
    for (int c = 0; c < cols; c++) if (matrix[0][c] == 0) row0 = true;
    for (int r = 0; r < rows; r++) if (matrix[r][0] == 0) col0 = true;
    for (int r = 1; r < rows; r++) {
        for (int c = 1; c < cols; c++) {
            if (matrix[r][c] == 0) { matrix[r][0] = 0; matrix[0][c] = 0; }
        }
    }
    for (int r = 1; r < rows; r++) {
        for (int c = 1; c < cols; c++) {
            if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
        }
    }
    if (row0) for (int c = 0; c < cols; c++) matrix[0][c] = 0;
    if (col0) for (int r = 0; r < rows; r++) matrix[r][0] = 0;
    return matrix;
}`,
  },
  'dsa-llq-06': {
    python: `def runMinStack(ops):
    # Track cumulative minimum per stack frame as (val, cur_min) pairs in O(1) per op.
    stack = []
    out = []
    for item in ops:
        op = item[0]
        if op == 'push':
            v = int(item[1])
            cur_min = v if not stack else min(v, stack[-1][1])
            stack.append((v, cur_min))
        elif op == 'pop':
            stack.pop()
        elif op == 'top':
            out.append(stack[-1][0])
        elif op == 'getMin':
            out.append(stack[-1][1])
    return out`,
    javascript: `function runMinStack(ops) {
  const stack = [];
  const out = [];
  for (const item of ops) {
    const op = item[0];
    if (op === 'push') {
      const v = Number(item[1]);
      const curMin = stack.length === 0 ? v : Math.min(v, stack[stack.length - 1][1]);
      stack.push([v, curMin]);
    } else if (op === 'pop') {
      stack.pop();
    } else if (op === 'top') {
      out.push(stack[stack.length - 1][0]);
    } else if (op === 'getMin') {
      out.push(stack[stack.length - 1][1]);
    }
  }
  return out;
}`,
    cpp: `vector<int> runMinStack(vector<vector<string>>& ops) {
    vector<pair<int, int>> st;
    vector<int> out;
    for (auto& item : ops) {
        if (item[0] == "push") {
            int v = stoi(item[1]);
            int mn = st.empty() ? v : min(v, st.back().second);
            st.push_back({v, mn});
        } else if (item[0] == "pop") {
            st.pop_back();
        } else if (item[0] == "top") {
            out.push_back(st.back().first);
        } else if (item[0] == "getMin") {
            out.push_back(st.back().second);
        }
    }
    return out;
}`,
    java: `public int[] runMinStack(String[][] ops) {
    Deque<int[]> st = new ArrayDeque<>();
    List<Integer> res = new ArrayList<>();
    for (String[] item : ops) {
        String op = item[0];
        if ("push".equals(op)) {
            int v = Integer.parseInt(item[1]);
            int mn = st.isEmpty() ? v : Math.min(v, st.peek()[1]);
            st.push(new int[]{v, mn});
        } else if ("pop".equals(op)) {
            st.pop();
        } else if ("top".equals(op)) {
            res.add(st.peek()[0]);
        } else if ("getMin".equals(op)) {
            res.add(st.peek()[1]);
        }
    }
    int[] out = new int[res.size()];
    for (int i = 0; i < res.size(); i++) out[i] = res.get(i);
    return out;
}`,
  },
  'dsa-llq-08': {
    python: `def evalRPN(tokens):
    stack = []
    for tok in tokens:
        if tok in ('+', '-', '*', '/'):
            b = stack.pop()
            a = stack.pop()
            if tok == '+':
                stack.append(a + b)
            elif tok == '-':
                stack.append(a - b)
            elif tok == '*':
                stack.append(a * b)
            else:
                # Truncate division toward zero instead of floor division on negatives.
                stack.append(int(a / b))
        else:
            stack.append(int(tok))
    return stack[-1]`,
    javascript: `function evalRPN(tokens) {
  const stack = [];
  for (const tok of tokens) {
    if (tok === '+' || tok === '-' || tok === '*' || tok === '/') {
      const b = stack.pop();
      const a = stack.pop();
      if (tok === '+') stack.push(a + b);
      else if (tok === '-') stack.push(a - b);
      else if (tok === '*') stack.push(a * b);
      else stack.push(Math.trunc(a / b));
    } else {
      stack.push(Number(tok));
    }
  }
  return stack[stack.length - 1];
}`,
    cpp: `int evalRPN(vector<string>& tokens) {
    stack<long long> st;
    for (const string& tok : tokens) {
        if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
            long long b = st.top(); st.pop();
            long long a = st.top(); st.pop();
            if (tok == "+") st.push(a + b);
            else if (tok == "-") st.push(a - b);
            else if (tok == "*") st.push(a * b);
            else st.push(a / b);
        } else {
            st.push(stoll(tok));
        }
    }
    return (int)st.top();
}`,
    java: `public int evalRPN(String[] tokens) {
    Deque<Integer> st = new ArrayDeque<>();
    for (String tok : tokens) {
        if ("+".equals(tok) || "-".equals(tok) || "*".equals(tok) || "/".equals(tok)) {
            int b = st.pop(), a = st.pop();
            if ("+".equals(tok)) st.push(a + b);
            else if ("-".equals(tok)) st.push(a - b);
            else if ("*".equals(tok)) st.push(a * b);
            else st.push(a / b);
        } else {
            st.push(Integer.parseInt(tok));
        }
    }
    return st.pop();
}`,
  },
  'dsa-llq-09': {
    python: `def middleNode(head):
    # Fast moves 2 steps while slow moves 1 step; return suffix starting at slow.
    slow = fast = 0
    while fast + 1 < len(head):
        slow += 1
        fast += 2
    return head[slow:]`,
    javascript: `function middleNode(head) {
  let slow = 0;
  let fast = 0;
  while (fast + 1 < head.length) {
    slow++;
    fast += 2;
  }
  return head.slice(slow);
}`,
    cpp: `vector<int> middleNode(vector<int>& head) {
    int slow = 0, fast = 0, n = (int)head.size();
    while (fast + 1 < n) { slow++; fast += 2; }
    return vector<int>(head.begin() + slow, head.end());
}`,
    java: `public int[] middleNode(int[] head) {
    int slow = 0, fast = 0;
    while (fast + 1 < head.length) { slow++; fast += 2; }
    return Arrays.copyOfRange(head, slow, head.length);
}`,
  },
  'dsa-llq-10': {
    python: `def runMyQueue(ops):
    # Two-stack amortized O(1) queue: pour into_stack -> out_stack only when out_stack is empty.
    in_st, out_st = [], []
    out = []

    def move():
        if not out_st:
            while in_st:
                out_st.append(in_st.pop())

    for item in ops:
        op = item[0]
        if op == 'push':
            in_st.append(int(item[1]))
        elif op == 'pop':
            move()
            out.append(out_st.pop())
        elif op == 'peek':
            move()
            out.append(out_st[-1])
    return out`,
    javascript: `function runMyQueue(ops) {
  const inSt = [];
  const outSt = [];
  const out = [];
  const move = () => {
    if (outSt.length === 0) {
      while (inSt.length > 0) outSt.push(inSt.pop());
    }
  };
  for (const item of ops) {
    const op = item[0];
    if (op === 'push') {
      inSt.push(Number(item[1]));
    } else if (op === 'pop') {
      move();
      out.push(outSt.pop());
    } else if (op === 'peek') {
      move();
      out.push(outSt[outSt.length - 1]);
    }
  }
  return out;
}`,
    cpp: `vector<int> runMyQueue(vector<vector<string>>& ops) {
    stack<int> inSt, outSt;
    vector<int> out;
    auto move = [&]() {
        if (outSt.empty()) {
            while (!inSt.empty()) { outSt.push(inSt.top()); inSt.pop(); }
        }
    };
    for (auto& item : ops) {
        if (item[0] == "push") inSt.push(stoi(item[1]));
        else if (item[0] == "pop") { move(); out.push_back(outSt.top()); outSt.pop(); }
        else if (item[0] == "peek") { move(); out.push_back(outSt.top()); }
    }
    return out;
}`,
    java: `public int[] runMyQueue(String[][] ops) {
    Deque<Integer> inSt = new ArrayDeque<>(), outSt = new ArrayDeque<>();
    List<Integer> res = new ArrayList<>();
    for (String[] item : ops) {
        if ("push".equals(item[0])) {
            inSt.push(Integer.parseInt(item[1]));
        } else {
            if (outSt.isEmpty()) while (!inSt.isEmpty()) outSt.push(inSt.pop());
            res.add("pop".equals(item[0]) ? outSt.pop() : outSt.peek());
        }
    }
    int[] out = new int[res.size()];
    for (int i = 0; i < res.size(); i++) out[i] = res.get(i);
    return out;
}`,
  },
  'dsa-rec-06': {
    python: `def generateParenthesis(n):
    res = []
    path = []

    def dfs(open_cnt, close_cnt):
        if len(path) == 2 * n:
            res.append(''.join(path))
            return
        if open_cnt < n:
            path.append('(')
            dfs(open_cnt + 1, close_cnt)
            path.pop()
        if close_cnt < open_cnt:
            path.append(')')
            dfs(open_cnt, close_cnt + 1)
            path.pop()

    dfs(0, 0)
    return res`,
    javascript: `function generateParenthesis(n) {
  const res = [];
  const path = [];
  function dfs(openCnt, closeCnt) {
    if (path.length === 2 * n) {
      res.push(path.join(''));
      return;
    }
    if (openCnt < n) {
      path.push('(');
      dfs(openCnt + 1, closeCnt);
      path.pop();
    }
    if (closeCnt < openCnt) {
      path.push(')');
      dfs(openCnt, closeCnt + 1);
      path.pop();
    }
  }
  dfs(0, 0);
  return res;
}`,
    cpp: `vector<string> generateParenthesis(int n) {
    vector<string> res;
    string path;
    function<void(int, int)> dfs = [&](int openCnt, int closeCnt) {
        if ((int)path.size() == 2 * n) { res.push_back(path); return; }
        if (openCnt < n) { path.push_back('('); dfs(openCnt + 1, closeCnt); path.pop_back(); }
        if (closeCnt < openCnt) { path.push_back(')'); dfs(openCnt, closeCnt + 1); path.pop_back(); }
    };
    dfs(0, 0);
    return res;
}`,
    java: `public List<String> generateParenthesis(int n) {
    List<String> res = new ArrayList<>();
    genParenDfs(n, 0, 0, new StringBuilder(), res);
    return res;
}
private void genParenDfs(int n, int open, int close, StringBuilder sb, List<String> res) {
    if (sb.length() == 2 * n) { res.add(sb.toString()); return; }
    if (open < n) { sb.append('('); genParenDfs(n, open + 1, close, sb, res); sb.deleteCharAt(sb.length() - 1); }
    if (close < open) { sb.append(')'); genParenDfs(n, open, close + 1, sb, res); sb.deleteCharAt(sb.length() - 1); }
}`,
  },
  'dsa-rec-07': {
    python: `def letterCombinations(digits):
    if not digits:
        return []
    pad = {'2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'}
    res = []
    path = []

    def dfs(idx):
        if idx == len(digits):
            res.append(''.join(path))
            return
        for ch in pad.get(digits[idx], ''):
            path.append(ch)
            dfs(idx + 1)
            path.pop()

    dfs(0)
    return res`,
    javascript: `function letterCombinations(digits) {
  if (!digits) return [];
  const pad = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
  const res = [];
  const path = [];
  function dfs(idx) {
    if (idx === digits.length) {
      res.push(path.join(''));
      return;
    }
    for (const ch of pad[digits[idx]] ?? '') {
      path.push(ch);
      dfs(idx + 1);
      path.pop();
    }
  }
  dfs(0);
  return res;
}`,
    cpp: `vector<string> letterCombinations(string digits) {
    if (digits.empty()) return {};
    static const string pad[10] = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    vector<string> res;
    string path;
    function<void(int)> dfs = [&](int idx) {
        if (idx == (int)digits.size()) { res.push_back(path); return; }
        for (char ch : pad[digits[idx] - '0']) {
            path.push_back(ch);
            dfs(idx + 1);
            path.pop_back();
        }
    };
    dfs(0);
    return res;
}`,
    java: `public List<String> letterCombinations(String digits) {
    List<String> res = new ArrayList<>();
    if (digits == null || digits.isEmpty()) return res;
    String[] pad = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    phoneDfs(digits, 0, pad, new StringBuilder(), res);
    return res;
}
private void phoneDfs(String digits, int idx, String[] pad, StringBuilder sb, List<String> res) {
    if (idx == digits.length()) { res.add(sb.toString()); return; }
    String letters = pad[digits.charAt(idx) - '0'];
    for (int i = 0; i < letters.length(); i++) {
        sb.append(letters.charAt(i));
        phoneDfs(digits, idx + 1, pad, sb, res);
        sb.deleteCharAt(sb.length() - 1);
    }
}`,
  },
  'dsa-rec-08': {
    python: `def exist(board, word):
    rows, cols = len(board), len(board[0])

    def dfs(r, c, idx):
        if idx == len(word):
            return True
        if r < 0 or r >= rows or c < 0 or c >= cols or board[r][c] != word[idx]:
            return False
        saved = board[r][c]
        board[r][c] = '#'
        found = (
            dfs(r + 1, c, idx + 1)
            or dfs(r - 1, c, idx + 1)
            or dfs(r, c + 1, idx + 1)
            or dfs(r, c - 1, idx + 1)
        )
        board[r][c] = saved
        return found

    for r in range(rows):
        for c in range(cols):
            if dfs(r, c, 0):
                return True
    return False`,
    javascript: `function exist(board, word) {
  const rows = board.length;
  const cols = board[0].length;
  function dfs(r, c, idx) {
    if (idx === word.length) return true;
    if (r < 0 || r >= rows || c < 0 || c >= cols || board[r][c] !== word[idx]) return false;
    const saved = board[r][c];
    board[r][c] = '#';
    const ok =
      dfs(r + 1, c, idx + 1) ||
      dfs(r - 1, c, idx + 1) ||
      dfs(r, c + 1, idx + 1) ||
      dfs(r, c - 1, idx + 1);
    board[r][c] = saved;
    return ok;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) if (dfs(r, c, 0)) return true;
  }
  return false;
}`,
    cpp: `bool exist(vector<vector<char>>& board, string word) {
    int rows = (int)board.size(), cols = (int)board[0].size();
    function<bool(int, int, int)> dfs = [&](int r, int c, int idx) {
        if (idx == (int)word.size()) return true;
        if (r < 0 || r >= rows || c < 0 || c >= cols || board[r][c] != word[idx]) return false;
        char saved = board[r][c];
        board[r][c] = '#';
        bool ok = dfs(r + 1, c, idx + 1) || dfs(r - 1, c, idx + 1)
               || dfs(r, c + 1, idx + 1) || dfs(r, c - 1, idx + 1);
        board[r][c] = saved;
        return ok;
    };
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) if (dfs(r, c, 0)) return true;
    }
    return false;
}`,
    java: `public boolean exist(char[][] board, String word) {
    for (int r = 0; r < board.length; r++) {
        for (int c = 0; c < board[0].length; c++) {
            if (wordSearchDfs(board, word, r, c, 0)) return true;
        }
    }
    return false;
}
private boolean wordSearchDfs(char[][] b, String w, int r, int c, int idx) {
    if (idx == w.length()) return true;
    if (r < 0 || r >= b.length || c < 0 || c >= b[0].length || b[r][c] != w.charAt(idx)) return false;
    char saved = b[r][c];
    b[r][c] = '#';
    boolean ok = wordSearchDfs(b, w, r + 1, c, idx + 1)
              || wordSearchDfs(b, w, r - 1, c, idx + 1)
              || wordSearchDfs(b, w, r, c + 1, idx + 1)
              || wordSearchDfs(b, w, r, c - 1, idx + 1);
    b[r][c] = saved;
    return ok;
}`,
  },
  'dsa-tree-09': {
    python: `def isBalanced(tree):
    if not tree or tree[0] is None:
        return True
    from collections import deque
    n = len(tree)
    children = {}
    bq = deque([0])
    idx = 1
    while bq and idx < n:
        u = bq.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None:
            bq.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None:
            bq.append(r)
        idx += 1
        children[u] = (l, r)

    # Bottom-up sentinel -1 aborts immediately when any subtree is unbalanced.
    def height(u):
        if u is None:
            return 0
        l, r = children.get(u, (None, None))
        lh = height(l)
        if lh == -1:
            return -1
        rh = height(r)
        if rh == -1 or abs(lh - rh) > 1:
            return -1
        return 1 + max(lh, rh)

    return height(0) != -1`,
    javascript: `function isBalanced(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return true;
  const children = new Map();
  const bq = [0];
  let idx = 1;
  while (bq.length > 0 && idx < tree.length) {
    const u = bq.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) bq.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) bq.push(r);
    idx++;
    children.set(u, [l, r]);
  }
  const height = (u) => {
    if (u === null) return 0;
    const [l, r] = children.get(u) ?? [null, null];
    const lh = height(l);
    if (lh === -1) return -1;
    const rh = height(r);
    if (rh === -1 || Math.abs(lh - rh) > 1) return -1;
    return 1 + Math.max(lh, rh);
  };
  return height(0) !== -1;
}`,
    cpp: `bool isBalanced(vector<optional<int>>& tree) {
    if (tree.empty() || !tree[0].has_value()) return true;
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> bq; bq.push(0); int idx = 1;
    while (!bq.empty() && idx < n) {
        int u = bq.front(); bq.pop();
        if (idx < n && tree[idx].has_value()) { left[u] = idx; bq.push(idx); } idx++;
        if (idx < n && tree[idx].has_value()) { right[u] = idx; bq.push(idx); } idx++;
    }
    function<int(int)> height = [&](int u) {
        if (u == -1) return 0;
        int lh = height(left[u]); if (lh == -1) return -1;
        int rh = height(right[u]); if (rh == -1 || abs(lh - rh) > 1) return -1;
        return 1 + max(lh, rh);
    };
    return height(0) != -1;
}`,
    java: `public boolean isBalanced(Integer[] tree) {
    if (tree == null || tree.length == 0 || tree[0] == null) return true;
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1); Arrays.fill(right, -1);
    Queue<Integer> bq = new ArrayDeque<>(); bq.offer(0); int idx = 1;
    while (!bq.isEmpty() && idx < n) {
        int u = bq.poll();
        if (idx < n && tree[idx] != null) { left[u] = idx; bq.offer(idx); } idx++;
        if (idx < n && tree[idx] != null) { right[u] = idx; bq.offer(idx); } idx++;
    }
    return balHeight(0, left, right) != -1;
}
private int balHeight(int u, int[] left, int[] right) {
    if (u == -1) return 0;
    int lh = balHeight(left[u], left, right); if (lh == -1) return -1;
    int rh = balHeight(right[u], left, right); if (rh == -1 || Math.abs(lh - rh) > 1) return -1;
    return 1 + Math.max(lh, rh);
}`,
  },
  'dsa-tree-10': {
    python: `def isSymmetric(tree):
    if not tree or tree[0] is None:
        return True
    from collections import deque
    n = len(tree)
    children = {}
    bq = deque([0])
    idx = 1
    while bq and idx < n:
        u = bq.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None:
            bq.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None:
            bq.append(r)
        idx += 1
        children[u] = (l, r)

    def mirror(a, b):
        if a is None and b is None:
            return True
        if a is None or b is None or tree[a] != tree[b]:
            return False
        la, ra = children.get(a, (None, None))
        lb, rb = children.get(b, (None, None))
        return mirror(la, rb) and mirror(ra, lb)

    l0, r0 = children.get(0, (None, None))
    return mirror(l0, r0)`,
    javascript: `function isSymmetric(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return true;
  const children = new Map();
  const bq = [0];
  let idx = 1;
  while (bq.length > 0 && idx < tree.length) {
    const u = bq.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) bq.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) bq.push(r);
    idx++;
    children.set(u, [l, r]);
  }
  const mirror = (a, b) => {
    if (a === null && b === null) return true;
    if (a === null || b === null || tree[a] !== tree[b]) return false;
    const [la, ra] = children.get(a) ?? [null, null];
    const [lb, rb] = children.get(b) ?? [null, null];
    return mirror(la, rb) && mirror(ra, lb);
  };
  const [l0, r0] = children.get(0) ?? [null, null];
  return mirror(l0, r0);
}`,
    cpp: `bool isSymmetric(vector<optional<int>>& tree) {
    if (tree.empty() || !tree[0].has_value()) return true;
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> bq; bq.push(0); int idx = 1;
    while (!bq.empty() && idx < n) {
        int u = bq.front(); bq.pop();
        if (idx < n && tree[idx].has_value()) { left[u] = idx; bq.push(idx); } idx++;
        if (idx < n && tree[idx].has_value()) { right[u] = idx; bq.push(idx); } idx++;
    }
    function<bool(int, int)> mirror = [&](int a, int b) {
        if (a == -1 && b == -1) return true;
        if (a == -1 || b == -1 || *tree[a] != *tree[b]) return false;
        return mirror(left[a], right[b]) && mirror(right[a], left[b]);
    };
    return mirror(left[0], right[0]);
}`,
    java: `public boolean isSymmetric(Integer[] tree) {
    if (tree == null || tree.length == 0 || tree[0] == null) return true;
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1); Arrays.fill(right, -1);
    Queue<Integer> bq = new ArrayDeque<>(); bq.offer(0); int idx = 1;
    while (!bq.isEmpty() && idx < n) {
        int u = bq.poll();
        if (idx < n && tree[idx] != null) { left[u] = idx; bq.offer(idx); } idx++;
        if (idx < n && tree[idx] != null) { right[u] = idx; bq.offer(idx); } idx++;
    }
    return isMirrorDfs(left[0], right[0], tree, left, right);
}
private boolean isMirrorDfs(int a, int b, Integer[] tree, int[] left, int[] right) {
    if (a == -1 && b == -1) return true;
    if (a == -1 || b == -1 || !Objects.equals(tree[a], tree[b])) return false;
    return isMirrorDfs(left[a], right[b], tree, left, right)
        && isMirrorDfs(right[a], left[b], tree, left, right);
}`,
  },
  'dsa-heap-06': {
    python: `def jump(nums):
    # Greedy BFS layer bounds: track farthest reach within current jump range [0..cur_end].
    jumps = cur_end = farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == cur_end:
            jumps += 1
            cur_end = farthest
    return jumps`,
    javascript: `function jump(nums) {
  let jumps = 0;
  let curEnd = 0;
  let farthest = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === curEnd) {
      jumps++;
      curEnd = farthest;
    }
  }
  return jumps;
}`,
    cpp: `int jump(vector<int>& nums) {
    int jumps = 0, curEnd = 0, farthest = 0;
    for (int i = 0; i < (int)nums.size() - 1; i++) {
        farthest = max(farthest, i + nums[i]);
        if (i == curEnd) { jumps++; curEnd = farthest; }
    }
    return jumps;
}`,
    java: `public int jump(int[] nums) {
    int jumps = 0, curEnd = 0, farthest = 0;
    for (int i = 0; i < nums.length - 1; i++) {
        farthest = Math.max(farthest, i + nums[i]);
        if (i == curEnd) { jumps++; curEnd = farthest; }
    }
    return jumps;
}`,
  },
  'dsa-heap-09': {
    python: `def lastStoneWeight(stones):
    import heapq
    # Python heapq is a min-heap, so negate weights to pop two heaviest stones in O(log n).
    pq = [-s for s in stones]
    heapq.heapify(pq)
    while len(pq) > 1:
        y = -heapq.heappop(pq)
        x = -heapq.heappop(pq)
        if y != x:
            heapq.heappush(pq, -(y - x))
    return -pq[0] if pq else 0`,
    javascript: `function lastStoneWeight(stones) {
  const arr = [...stones].sort((a, b) => a - b);
  while (arr.length > 1) {
    const y = arr.pop();
    const x = arr.pop();
    if (y !== x) {
      const diff = y - x;
      let idx = arr.findIndex((v) => v >= diff);
      if (idx === -1) idx = arr.length;
      arr.splice(idx, 0, diff);
    }
  }
  return arr.length === 1 ? arr[0] : 0;
}`,
    cpp: `int lastStoneWeight(vector<int>& stones) {
    priority_queue<int> pq(stones.begin(), stones.end());
    while (pq.size() > 1) {
        int y = pq.top(); pq.pop();
        int x = pq.top(); pq.pop();
        if (y != x) pq.push(y - x);
    }
    return pq.empty() ? 0 : pq.top();
}`,
    java: `public int lastStoneWeight(int[] stones) {
    PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
    for (int s : stones) pq.offer(s);
    while (pq.size() > 1) {
        int y = pq.poll(), x = pq.poll();
        if (y != x) pq.offer(y - x);
    }
    return pq.isEmpty() ? 0 : pq.peek();
}`,
  },
  'dsa-heap-10': {
    python: `def canCompleteCircuit(gas, cost):
    # If total gas >= total cost a unique tour exists; reset start whenever running tank dips below 0.
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            start = i + 1
            tank = 0
    return start`,
    javascript: `function canCompleteCircuit(gas, cost) {
  let total = 0;
  let tank = 0;
  let start = 0;
  for (let i = 0; i < gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank < 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total >= 0 ? start : -1;
}`,
    cpp: `int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < (int)gas.size(); i++) {
        int diff = gas[i] - cost[i];
        total += diff;
        tank += diff;
        if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total >= 0 ? start : -1;
}`,
    java: `public int canCompleteCircuit(int[] gas, int[] cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < gas.length; i++) {
        int diff = gas[i] - cost[i];
        total += diff;
        tank += diff;
        if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total >= 0 ? start : -1;
}`,
  },
  'dsa-dsu-04': {
    python: `def minimumEffortPath(heights):
    import heapq
    rows, cols = len(heights), len(heights[0])
    dist = [[10**9] * cols for _ in range(rows)]
    dist[0][0] = 0
    pq = [(0, 0, 0)]
    while pq:
        eff, r, c = heapq.heappop(pq)
        if r == rows - 1 and c == cols - 1:
            return eff
        if eff > dist[r][c]:
            continue
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols:
                nxt = max(eff, abs(heights[nr][nc] - heights[r][c]))
                if nxt < dist[nr][nc]:
                    dist[nr][nc] = nxt
                    heapq.heappush(pq, (nxt, nr, nc))
    return 0`,
    javascript: `function minimumEffortPath(heights) {
  const rows = heights.length;
  const cols = heights[0].length;
  const dist = Array.from({ length: rows }, () => new Array(cols).fill(Infinity));
  dist[0][0] = 0;
  const pq = [[0, 0, 0]];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [eff, r, c] = pq.shift();
    if (r === rows - 1 && c === cols - 1) return eff;
    if (eff > dist[r][c]) continue;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const nxt = Math.max(eff, Math.abs(heights[nr][nc] - heights[r][c]));
        if (nxt < dist[nr][nc]) {
          dist[nr][nc] = nxt;
          pq.push([nxt, nr, nc]);
        }
      }
    }
  }
  return 0;
}`,
    cpp: `int minimumEffortPath(vector<vector<int>>& heights) {
    int rows = (int)heights.size(), cols = (int)heights[0].size();
    vector<vector<int>> dist(rows, vector<int>(cols, INT_MAX));
    dist[0][0] = 0;
    using T = tuple<int, int, int>;
    priority_queue<T, vector<T>, greater<T>> pq;
    pq.push({0, 0, 0});
    int dirs[4][2] = {{1,0},{-1,0},{0,1},{0,-1}};
    while (!pq.empty()) {
        auto [eff, r, c] = pq.top(); pq.pop();
        if (r == rows - 1 && c == cols - 1) return eff;
        if (eff > dist[r][c]) continue;
        for (auto& d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                int nxt = max(eff, abs(heights[nr][nc] - heights[r][c]));
                if (nxt < dist[nr][nc]) { dist[nr][nc] = nxt; pq.push({nxt, nr, nc}); }
            }
        }
    }
    return 0;
}`,
    java: `public int minimumEffortPath(int[][] heights) {
    int rows = heights.length, cols = heights[0].length;
    int[][] dist = new int[rows][cols];
    for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
    dist[0][0] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
    pq.offer(new int[]{0, 0, 0});
    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
    while (!pq.isEmpty()) {
        int[] cur = pq.poll();
        int eff = cur[0], r = cur[1], c = cur[2];
        if (r == rows - 1 && c == cols - 1) return eff;
        if (eff > dist[r][c]) continue;
        for (int[] d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                int nxt = Math.max(eff, Math.abs(heights[nr][nc] - heights[r][c]));
                if (nxt < dist[nr][nc]) { dist[nr][nc] = nxt; pq.offer(new int[]{nxt, nr, nc}); }
            }
        }
    }
    return 0;
}`,
  },
  'dsa-dsu-05': {
    python: `def minCostConnectPoints(points):
    # Prim's MST in O(n^2) avoids allocating O(n^2) edges for dense Manhattan graphs.
    n = len(points)
    min_dist = [10**9] * n
    min_dist[0] = 0
    used = [False] * n
    total = 0
    for _ in range(n):
        u = -1
        for i in range(n):
            if not used[i] and (u == -1 or min_dist[i] < min_dist[u]):
                u = i
        used[u] = True
        total += min_dist[u]
        ux, uy = points[u]
        for v in range(n):
            if not used[v]:
                d = abs(ux - points[v][0]) + abs(uy - points[v][1])
                if d < min_dist[v]:
                    min_dist[v] = d
    return total`,
    javascript: `function minCostConnectPoints(points) {
  const n = points.length;
  const minDist = new Array(n).fill(Infinity);
  minDist[0] = 0;
  const used = new Array(n).fill(false);
  let total = 0;
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!used[i] && (u === -1 || minDist[i] < minDist[u])) u = i;
    }
    used[u] = true;
    total += minDist[u];
    const [ux, uy] = points[u];
    for (let v = 0; v < n; v++) {
      if (!used[v]) {
        const d = Math.abs(ux - points[v][0]) + Math.abs(uy - points[v][1]);
        if (d < minDist[v]) minDist[v] = d;
      }
    }
  }
  return total;
}`,
    cpp: `int minCostConnectPoints(vector<vector<int>>& points) {
    int n = (int)points.size(), total = 0;
    vector<int> minDist(n, INT_MAX);
    vector<bool> used(n, false);
    minDist[0] = 0;
    for (int step = 0; step < n; step++) {
        int u = -1;
        for (int i = 0; i < n; i++) if (!used[i] && (u == -1 || minDist[i] < minDist[u])) u = i;
        used[u] = true;
        total += minDist[u];
        for (int v = 0; v < n; v++) {
            if (!used[v]) {
                int d = abs(points[u][0] - points[v][0]) + abs(points[u][1] - points[v][1]);
                minDist[v] = min(minDist[v], d);
            }
        }
    }
    return total;
}`,
    java: `public int minCostConnectPoints(int[][] points) {
    int n = points.length, total = 0;
    int[] minDist = new int[n];
    boolean[] used = new boolean[n];
    Arrays.fill(minDist, Integer.MAX_VALUE);
    minDist[0] = 0;
    for (int step = 0; step < n; step++) {
        int u = -1;
        for (int i = 0; i < n; i++) if (!used[i] && (u == -1 || minDist[i] < minDist[u])) u = i;
        used[u] = true;
        total += minDist[u];
        for (int v = 0; v < n; v++) {
            if (!used[v]) {
                int d = Math.abs(points[u][0] - points[v][0]) + Math.abs(points[u][1] - points[v][1]);
                if (d < minDist[v]) minDist[v] = d;
            }
        }
    }
    return total;
}`,
  },
  'dsa-dsu-09': {
    python: `def equationsPossible(equations):
    parent = list(range(26))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    # Union all '==' equivalences first, then check whether any '!=' joins same component.
    for eq in equations:
        if eq[1] == '=':
            a, b = ord(eq[0]) - 97, ord(eq[3]) - 97
            parent[find(a)] = find(b)
    for eq in equations:
        if eq[1] == '!':
            if find(ord(eq[0]) - 97) == find(ord(eq[3]) - 97):
                return False
    return True`,
    javascript: `function equationsPossible(equations) {
  const parent = Array.from({ length: 26 }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  for (const eq of equations) {
    if (eq[1] === '=') {
      parent[find(eq.charCodeAt(0) - 97)] = find(eq.charCodeAt(3) - 97);
    }
  }
  for (const eq of equations) {
    if (eq[1] === '!' && find(eq.charCodeAt(0) - 97) === find(eq.charCodeAt(3) - 97)) {
      return false;
    }
  }
  return true;
}`,
    cpp: `bool equationsPossible(vector<string>& equations) {
    int parent[26];
    iota(parent, parent + 26, 0);
    auto find = [&](int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    };
    for (const string& eq : equations) {
        if (eq[1] == '=') parent[find(eq[0] - 'a')] = find(eq[3] - 'a');
    }
    for (const string& eq : equations) {
        if (eq[1] == '!' && find(eq[0] - 'a') == find(eq[3] - 'a')) return false;
    }
    return true;
}`,
    java: `public boolean equationsPossible(String[] equations) {
    int[] parent = new int[26];
    for (int i = 0; i < 26; i++) parent[i] = i;
    for (String eq : equations) {
        if (eq.charAt(1) == '=') {
            parent[dsuEqFind(parent, eq.charAt(0) - 'a')] = dsuEqFind(parent, eq.charAt(3) - 'a');
        }
    }
    for (String eq : equations) {
        if (eq.charAt(1) == '!' && dsuEqFind(parent, eq.charAt(0) - 'a') == dsuEqFind(parent, eq.charAt(3) - 'a')) {
            return false;
        }
    }
    return true;
}
private int dsuEqFind(int[] p, int x) {
    while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }
    return x;
}`,
  },
  'dsa-adv-08': {
    python: `def minMeetingRooms(intervals):
    import heapq
    if not intervals:
        return 0
    intervals.sort(key=lambda iv: iv[0])
    # Min-heap tracks earliest ending time among occupied rooms.
    ends = []
    for start, end in intervals:
        if ends and ends[0] <= start:
            heapq.heappop(ends)
        heapq.heappush(ends, end)
    return len(ends)`,
    javascript: `function minMeetingRooms(intervals) {
  if (intervals.length === 0) return 0;
  const starts = intervals.map((iv) => iv[0]).sort((a, b) => a - b);
  const ends = intervals.map((iv) => iv[1]).sort((a, b) => a - b);
  let rooms = 0;
  let endPtr = 0;
  for (let i = 0; i < starts.length; i++) {
    if (starts[i] < ends[endPtr]) rooms++;
    else endPtr++;
  }
  return rooms;
}`,
    cpp: `int minMeetingRooms(vector<vector<int>>& intervals) {
    vector<int> starts, ends;
    for (auto& iv : intervals) { starts.push_back(iv[0]); ends.push_back(iv[1]); }
    sort(starts.begin(), starts.end());
    sort(ends.begin(), ends.end());
    int rooms = 0, endPtr = 0;
    for (size_t i = 0; i < starts.size(); i++) {
        if (starts[i] < ends[endPtr]) rooms++;
        else endPtr++;
    }
    return rooms;
}`,
    java: `public int minMeetingRooms(int[][] intervals) {
    int n = intervals.length;
    int[] starts = new int[n], ends = new int[n];
    for (int i = 0; i < n; i++) { starts[i] = intervals[i][0]; ends[i] = intervals[i][1]; }
    Arrays.sort(starts);
    Arrays.sort(ends);
    int rooms = 0, endPtr = 0;
    for (int i = 0; i < n; i++) {
        if (starts[i] < ends[endPtr]) rooms++;
        else endPtr++;
    }
    return rooms;
}`,
  },
  'dsa-fnd-10': {
    python: `def groupAnagrams(strs):
    from collections import defaultdict
    groups = defaultdict(list)
    for w in strs:
        key = ''.join(sorted(w))
        groups[key].append(w)
    # Sort each group and outer groups deterministically.
    return sorted(sorted(g) for g in groups.values())`,
    javascript: `function groupAnagrams(strs) {
  const groups = new Map();
  for (const w of strs) {
    const key = w.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()]
    .map((g) => g.slice().sort())
    .sort((a, b) => a[0].localeCompare(b[0]));
}`,
    cpp: `vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> groups;
    for (const string& w : strs) {
        string key = w;
        sort(key.begin(), key.end());
        groups[key].push_back(w);
    }
    vector<vector<string>> out;
    for (auto& [k, g] : groups) { sort(g.begin(), g.end()); out.push_back(g); }
    sort(out.begin(), out.end());
    return out;
}`,
    java: `public List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String w : strs) {
        char[] ch = w.toCharArray();
        Arrays.sort(ch);
        groups.computeIfAbsent(new String(ch), k -> new ArrayList<>()).add(w);
    }
    List<List<String>> out = new ArrayList<>();
    for (List<String> g : groups.values()) { Collections.sort(g); out.add(g); }
    out.sort(Comparator.comparing(g -> g.get(0)));
    return out;
}`,
  },
  'dsa-str-09': {
    python: `def totalFruit(fruits):
    # Variable sliding window tracking at most 2 distinct fruit types in freq map.
    freq = {}
    left = best = 0
    for right, f in enumerate(fruits):
        freq[f] = freq.get(f, 0) + 1
        while len(freq) > 2:
            lf = fruits[left]
            freq[lf] -= 1
            if freq[lf] == 0:
                del freq[lf]
            left += 1
        best = max(best, right - left + 1)
    return best`,
    javascript: `function totalFruit(fruits) {
  const freq = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < fruits.length; right++) {
    freq.set(fruits[right], (freq.get(fruits[right]) ?? 0) + 1);
    while (freq.size > 2) {
      const lf = fruits[left++];
      const next = freq.get(lf) - 1;
      if (next === 0) freq.delete(lf);
      else freq.set(lf, next);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    cpp: `int totalFruit(vector<int>& fruits) {
    unordered_map<int, int> freq;
    int left = 0, best = 0;
    for (int right = 0; right < (int)fruits.size(); right++) {
        freq[fruits[right]]++;
        while ((int)freq.size() > 2) {
            int lf = fruits[left++];
            if (--freq[lf] == 0) freq.erase(lf);
        }
        best = max(best, right - left + 1);
    }
    return best;
}`,
    java: `public int totalFruit(int[] fruits) {
    Map<Integer, Integer> freq = new HashMap<>();
    int left = 0, best = 0;
    for (int right = 0; right < fruits.length; right++) {
        freq.put(fruits[right], freq.getOrDefault(fruits[right], 0) + 1);
        while (freq.size() > 2) {
            int lf = fruits[left++];
            int c = freq.get(lf) - 1;
            if (c == 0) freq.remove(lf); else freq.put(lf, c);
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
  },
  'dsa-str-10': {
    python: `def longestCommonPrefix(strs):
    if not strs:
        return ''
    prefix = strs[0]
    for s in strs[1:]:
        while not s.startswith(prefix):
            prefix = prefix[:-1]
            if not prefix:
                return ''
    return prefix`,
    javascript: `function longestCommonPrefix(strs) {
  if (strs.length === 0) return '';
  let prefix = strs[0];
  for (let i = 1; i < strs.length; i++) {
    while (!strs[i].startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (!prefix) return '';
    }
  }
  return prefix;
}`,
    cpp: `string longestCommonPrefix(vector<string>& strs) {
    if (strs.empty()) return "";
    string prefix = strs[0];
    for (size_t i = 1; i < strs.size(); i++) {
        while (strs[i].rfind(prefix, 0) != 0) {
            prefix.pop_back();
            if (prefix.empty()) return "";
        }
    }
    return prefix;
}`,
    java: `public String longestCommonPrefix(String[] strs) {
    if (strs.length == 0) return "";
    String prefix = strs[0];
    for (int i = 1; i < strs.length; i++) {
        while (!strs[i].startsWith(prefix)) {
            prefix = prefix.substring(0, prefix.length() - 1);
            if (prefix.isEmpty()) return "";
        }
    }
    return prefix;
}`,
  },
  'dsa-bs-10': {
    python: `def singleNonDuplicate(nums):
    # Force mid to even index; intact pairs align at (even, odd), broken alignment means single lies left.
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if mid % 2 == 1:
            mid -= 1
        if nums[mid] == nums[mid + 1]:
            lo = mid + 2
        else:
            hi = mid
    return nums[lo]`,
    javascript: `function singleNonDuplicate(nums) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    let mid = (lo + hi) >> 1;
    if (mid % 2 === 1) mid--;
    if (nums[mid] === nums[mid + 1]) lo = mid + 2;
    else hi = mid;
  }
  return nums[lo];
}`,
    cpp: `int singleNonDuplicate(vector<int>& nums) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (mid & 1) mid--;
        if (nums[mid] == nums[mid + 1]) lo = mid + 2;
        else hi = mid;
    }
    return nums[lo];
}`,
    java: `public int singleNonDuplicate(int[] nums) {
    int lo = 0, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if ((mid & 1) == 1) mid--;
        if (nums[mid] == nums[mid + 1]) lo = mid + 2;
        else hi = mid;
    }
    return nums[lo];
}`,
  },
  'dsa-rec-09': {
    python: `def partitionPalindromes(s):
    res = []
    path = []

    def dfs(start):
        if start == len(s):
            res.append(path[:])
            return
        for end in range(start + 1, len(s) + 1):
            sub = s[start:end]
            if sub == sub[::-1]:
                path.append(sub)
                dfs(end)
                path.pop()

    dfs(0)
    return res`,
    javascript: `function partitionPalindromes(s) {
  const res = [];
  const path = [];
  const isPal = (l, r) => {
    while (l < r) if (s[l++] !== s[r--]) return false;
    return true;
  };
  function dfs(start) {
    if (start === s.length) {
      res.push([...path]);
      return;
    }
    for (let end = start; end < s.length; end++) {
      if (isPal(start, end)) {
        path.push(s.slice(start, end + 1));
        dfs(end + 1);
        path.pop();
      }
    }
  }
  dfs(0);
  return res;
}`,
    cpp: `vector<vector<string>> partitionPalindromes(string s) {
    vector<vector<string>> res;
    vector<string> path;
    auto isPal = [&](int l, int r) {
        while (l < r) if (s[l++] != s[r--]) return false;
        return true;
    };
    function<void(int)> dfs = [&](int start) {
        if (start == (int)s.size()) { res.push_back(path); return; }
        for (int end = start; end < (int)s.size(); end++) {
            if (isPal(start, end)) {
                path.push_back(s.substr(start, end - start + 1));
                dfs(end + 1);
                path.pop_back();
            }
        }
    };
    dfs(0);
    return res;
}`,
    java: `public List<List<String>> partitionPalindromes(String s) {
    List<List<String>> res = new ArrayList<>();
    palPartDfs(s, 0, new ArrayList<>(), res);
    return res;
}
private void palPartDfs(String s, int start, List<String> path, List<List<String>> res) {
    if (start == s.length()) { res.add(new ArrayList<>(path)); return; }
    for (int end = start; end < s.length(); end++) {
        if (isSubPal(s, start, end)) {
            path.add(s.substring(start, end + 1));
            palPartDfs(s, end + 1, path, res);
            path.remove(path.size() - 1);
        }
    }
}
private boolean isSubPal(String s, int l, int r) {
    while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;
    return true;
}`,
  },
  'dsa-rec-10': {
    python: `def combine(n, k):
    res = []
    path = []

    def dfs(start):
        if len(path) == k:
            res.append(path[:])
            return
        # Prune upper bound when fewer than (k - len(path)) numbers remain.
        need = k - len(path)
        for num in range(start, n - need + 2):
            path.append(num)
            dfs(num + 1)
            path.pop()

    dfs(1)
    return res`,
    javascript: `function combine(n, k) {
  const res = [];
  const path = [];
  function dfs(start) {
    if (path.length === k) {
      res.push([...path]);
      return;
    }
    const need = k - path.length;
    for (let num = start; num <= n - need + 1; num++) {
      path.push(num);
      dfs(num + 1);
      path.pop();
    }
  }
  dfs(1);
  return res;
}`,
    cpp: `vector<vector<int>> combine(int n, int k) {
    vector<vector<int>> res;
    vector<int> path;
    function<void(int)> dfs = [&](int start) {
        if ((int)path.size() == k) { res.push_back(path); return; }
        int need = k - (int)path.size();
        for (int num = start; num <= n - need + 1; num++) {
            path.push_back(num);
            dfs(num + 1);
            path.pop_back();
        }
    };
    dfs(1);
    return res;
}`,
    java: `public List<List<Integer>> combine(int n, int k) {
    List<List<Integer>> res = new ArrayList<>();
    combDfs(n, k, 1, new ArrayList<>(), res);
    return res;
}
private void combDfs(int n, int k, int start, List<Integer> path, List<List<Integer>> res) {
    if (path.size() == k) { res.add(new ArrayList<>(path)); return; }
    int need = k - path.size();
    for (int num = start; num <= n - need + 1; num++) {
        path.add(num);
        combDfs(n, k, num + 1, path, res);
        path.remove(path.size() - 1);
    }
}`,
  },
  'dsa-heap-07': {
    python: `def mergeKLists(lists):
    import heapq
    # Min-heap tracks (value, list_index, elem_index) across k heads in O(N log k).
    pq = [(arr[0], li, 0) for li, arr in enumerate(lists) if arr]
    heapq.heapify(pq)
    out = []
    while pq:
        val, li, ei = heapq.heappop(pq)
        out.append(val)
        if ei + 1 < len(lists[li]):
            heapq.heappush(pq, (lists[li][ei + 1], li, ei + 1))
    return out`,
    javascript: `function mergeKLists(lists) {
  const pq = [];
  for (let li = 0; li < lists.length; li++) {
    if (lists[li].length > 0) pq.push([lists[li][0], li, 0]);
  }
  const out = [];
  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [val, li, ei] = pq.shift();
    out.push(val);
    if (ei + 1 < lists[li].length) pq.push([lists[li][ei + 1], li, ei + 1]);
  }
  return out;
}`,
    cpp: `vector<int> mergeKLists(vector<vector<int>>& lists) {
    using T = tuple<int, int, int>;
    priority_queue<T, vector<T>, greater<T>> pq;
    for (int i = 0; i < (int)lists.size(); i++) {
        if (!lists[i].empty()) pq.push({lists[i][0], i, 0});
    }
    vector<int> out;
    while (!pq.empty()) {
        auto [val, li, ei] = pq.top(); pq.pop();
        out.push_back(val);
        if (ei + 1 < (int)lists[li].size()) pq.push({lists[li][ei + 1], li, ei + 1});
    }
    return out;
}`,
    java: `public int[] mergeKLists(int[][] lists) {
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
    int total = 0;
    for (int i = 0; i < lists.length; i++) {
        total += lists[i].length;
        if (lists[i].length > 0) pq.offer(new int[]{lists[i][0], i, 0});
    }
    int[] out = new int[total];
    int k = 0;
    while (!pq.isEmpty()) {
        int[] cur = pq.poll();
        out[k++] = cur[0];
        if (cur[2] + 1 < lists[cur[1]].length) {
            pq.offer(new int[]{lists[cur[1]][cur[2] + 1], cur[1], cur[2] + 1});
        }
    }
    return out;
}`,
  },
  'dsa-heap-08': {
    python: `def findPlatform(arr, dep):
    arr = sorted(arr)
    dep = sorted(dep)
    i = j = cur = best = 0
    n = len(arr)
    # Same-minute arrival and departure require separate platforms (arr[i] <= dep[j]).
    while i < n and j < n:
        if arr[i] <= dep[j]:
            cur += 1
            best = max(best, cur)
            i += 1
        else:
            cur -= 1
            j += 1
    return best`,
    javascript: `function findPlatform(arr, dep) {
  const a = [...arr].sort((x, y) => x - y);
  const d = [...dep].sort((x, y) => x - y);
  let i = 0;
  let j = 0;
  let cur = 0;
  let best = 0;
  while (i < a.length && j < d.length) {
    if (a[i] <= d[j]) {
      cur++;
      best = Math.max(best, cur);
      i++;
    } else {
      cur--;
      j++;
    }
  }
  return best;
}`,
    cpp: `int findPlatform(vector<int>& arr, vector<int>& dep) {
    sort(arr.begin(), arr.end());
    sort(dep.begin(), dep.end());
    int i = 0, j = 0, cur = 0, best = 0, n = (int)arr.size();
    while (i < n && j < n) {
        if (arr[i] <= dep[j]) { cur++; best = max(best, cur); i++; }
        else { cur--; j++; }
    }
    return best;
}`,
    java: `public int findPlatform(int[] arr, int[] dep) {
    Arrays.sort(arr);
    Arrays.sort(dep);
    int i = 0, j = 0, cur = 0, best = 0, n = arr.length;
    while (i < n && j < n) {
        if (arr[i] <= dep[j]) { cur++; best = Math.max(best, cur); i++; }
        else { cur--; j++; }
    }
    return best;
}`,
  },
  'dsa-grp-07': {
    python: `def isBipartite(graph):
    from collections import deque
    n = len(graph)
    color = [-1] * n
    for start in range(n):
        if color[start] != -1:
            continue
        color[start] = 0
        q = deque([start])
        while q:
            u = q.popleft()
            for v in graph[u]:
                if color[v] == -1:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False
    return True`,
    javascript: `function isBipartite(graph) {
  const n = graph.length;
  const color = new Array(n).fill(-1);
  for (let s = 0; s < n; s++) {
    if (color[s] !== -1) continue;
    color[s] = 0;
    const q = [s];
    while (q.length > 0) {
      const u = q.shift();
      for (const v of graph[u]) {
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          q.push(v);
        } else if (color[v] === color[u]) {
          return false;
        }
      }
    }
  }
  return true;
}`,
    cpp: `bool isBipartite(vector<vector<int>>& graph) {
    int n = (int)graph.size();
    vector<int> color(n, -1);
    for (int s = 0; s < n; s++) {
        if (color[s] != -1) continue;
        color[s] = 0;
        queue<int> q; q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : graph[u]) {
                if (color[v] == -1) { color[v] = 1 - color[u]; q.push(v); }
                else if (color[v] == color[u]) return false;
            }
        }
    }
    return true;
}`,
    java: `public boolean isBipartite(int[][] graph) {
    int n = graph.length;
    int[] color = new int[n];
    Arrays.fill(color, -1);
    for (int s = 0; s < n; s++) {
        if (color[s] != -1) continue;
        color[s] = 0;
        Queue<Integer> q = new ArrayDeque<>(); q.offer(s);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : graph[u]) {
                if (color[v] == -1) { color[v] = 1 - color[u]; q.offer(v); }
                else if (color[v] == color[u]) return false;
            }
        }
    }
    return true;
}`,
  },
  'dsa-grp-08': {
    python: `def updateMatrix(mat):
    from collections import deque
    rows, cols = len(mat), len(mat[0])
    dist = [[-1] * cols for _ in range(rows)]
    q = deque()
    for r in range(rows):
        for c in range(cols):
            if mat[r][c] == 0:
                dist[r][c] = 0
                q.append((r, c))
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return dist`,
    javascript: `function updateMatrix(mat) {
  const rows = mat.length;
  const cols = mat[0].length;
  const dist = Array.from({ length: rows }, () => new Array(cols).fill(-1));
  const q = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (mat[r][c] === 0) {
        dist[r][c] = 0;
        q.push([r, c]);
      }
    }
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;
  while (head < q.length) {
    const [r, c] = q[head++];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && dist[nr][nc] === -1) {
        dist[nr][nc] = dist[r][c] + 1;
        q.push([nr, nc]);
      }
    }
  }
  return dist;
}`,
    cpp: `vector<vector<int>> updateMatrix(vector<vector<int>>& mat) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<vector<int>> dist(rows, vector<int>(cols, -1));
    queue<pair<int, int>> q;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (mat[r][c] == 0) { dist[r][c] = 0; q.push({r, c}); }
        }
    }
    int dirs[4][2] = {{1,0},{-1,0},{0,1},{0,-1}};
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        for (auto& d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1; q.push({nr, nc});
            }
        }
    }
    return dist;
}`,
    java: `public int[][] updateMatrix(int[][] mat) {
    int rows = mat.length, cols = mat[0].length;
    int[][] dist = new int[rows][cols];
    Queue<int[]> q = new ArrayDeque<>();
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (mat[r][c] == 0) { dist[r][c] = 0; q.offer(new int[]{r, c}); }
            else dist[r][c] = -1;
        }
    }
    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
    while (!q.isEmpty()) {
        int[] cur = q.poll();
        for (int[] d : dirs) {
            int nr = cur[0] + d[0], nc = cur[1] + d[1];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[cur[0]][cur[1]] + 1; q.offer(new int[]{nr, nc});
            }
        }
    }
    return dist;
}`,
  },
  'dsa-grp-09': {
    python: `def solveSurrounded(board):
    rows, cols = len(board), len(board[0])

    def dfs(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols or board[r][c] != 'O':
            return
        board[r][c] = 'S'
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)

    for r in range(rows):
        dfs(r, 0); dfs(r, cols - 1)
    for c in range(cols):
        dfs(0, c); dfs(rows - 1, c)

    for r in range(rows):
        for c in range(cols):
            board[r][c] = 'O' if board[r][c] == 'S' else 'X'
    return board`,
    javascript: `function solveSurrounded(board) {
  const rows = board.length;
  const cols = board[0].length;
  function dfs(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || board[r][c] !== 'O') return;
    board[r][c] = 'S';
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  }
  for (let r = 0; r < rows; r++) {
    dfs(r, 0);
    dfs(r, cols - 1);
  }
  for (let c = 0; c < cols; c++) {
    dfs(0, c);
    dfs(rows - 1, c);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      board[r][c] = board[r][c] === 'S' ? 'O' : 'X';
    }
  }
  return board;
}`,
    cpp: `vector<vector<string>> solveSurrounded(vector<vector<string>>& board) {
    int rows = (int)board.size(), cols = (int)board[0].size();
    function<void(int, int)> dfs = [&](int r, int c) {
        if (r < 0 || r >= rows || c < 0 || c >= cols || board[r][c] != "O") return;
        board[r][c] = "S";
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
    };
    for (int r = 0; r < rows; r++) { dfs(r, 0); dfs(r, cols - 1); }
    for (int c = 0; c < cols; c++) { dfs(0, c); dfs(rows - 1, c); }
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) board[r][c] = (board[r][c] == "S") ? "O" : "X";
    }
    return board;
}`,
    java: `public String[][] solveSurrounded(String[][] board) {
    int rows = board.length, cols = board[0].length;
    for (int r = 0; r < rows; r++) { markSafe(board, r, 0); markSafe(board, r, cols - 1); }
    for (int c = 0; c < cols; c++) { markSafe(board, 0, c); markSafe(board, rows - 1, c); }
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) board[r][c] = "S".equals(board[r][c]) ? "O" : "X";
    }
    return board;
}
private void markSafe(String[][] b, int r, int c) {
    if (r < 0 || r >= b.length || c < 0 || c >= b[0].length || !"O".equals(b[r][c])) return;
    b[r][c] = "S";
    markSafe(b, r + 1, c); markSafe(b, r - 1, c); markSafe(b, r, c + 1); markSafe(b, r, c - 1);
}`,
  },
  'dsa-grp-10': {
    python: `def findCircleNum(isConnected):
    n = len(isConnected)
    seen = [False] * n

    def dfs(u):
        seen[u] = True
        for v in range(n):
            if isConnected[u][v] == 1 and not seen[v]:
                dfs(v)

    provinces = 0
    for i in range(n):
        if not seen[i]:
            provinces += 1
            dfs(i)
    return provinces`,
    javascript: `function findCircleNum(isConnected) {
  const n = isConnected.length;
  const seen = new Array(n).fill(false);
  function dfs(u) {
    seen[u] = true;
    for (let v = 0; v < n; v++) {
      if (isConnected[u][v] === 1 && !seen[v]) dfs(v);
    }
  }
  let provinces = 0;
  for (let i = 0; i < n; i++) {
    if (!seen[i]) {
      provinces++;
      dfs(i);
    }
  }
  return provinces;
}`,
    cpp: `int findCircleNum(vector<vector<int>>& isConnected) {
    int n = (int)isConnected.size(), provinces = 0;
    vector<bool> seen(n, false);
    function<void(int)> dfs = [&](int u) {
        seen[u] = true;
        for (int v = 0; v < n; v++) if (isConnected[u][v] == 1 && !seen[v]) dfs(v);
    };
    for (int i = 0; i < n; i++) {
        if (!seen[i]) { provinces++; dfs(i); }
    }
    return provinces;
}`,
    java: `public int findCircleNum(int[][] isConnected) {
    int n = isConnected.length, provinces = 0;
    boolean[] seen = new boolean[n];
    for (int i = 0; i < n; i++) {
        if (!seen[i]) { provinces++; provDfs(isConnected, seen, i); }
    }
    return provinces;
}
private void provDfs(int[][] g, boolean[] seen, int u) {
    seen[u] = true;
    for (int v = 0; v < g.length; v++) {
        if (g[u][v] == 1 && !seen[v]) provDfs(g, seen, v);
    }
}`,
  },
  'dsa-dsu-07': {
    python: `def accountsMerge(accounts):
    from collections import defaultdict
    parent = {}
    owner = {}

    def find(x):
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent.get(parent[x], parent[x])
            x = parent[x]
        return x

    def union(a, b):
        pa, pb = find(a), find(b)
        if pa != pb:
            parent[pb] = pa

    for acc in accounts:
        name = acc[0]
        first = acc[1]
        for email in acc[1:]:
            owner[email] = name
            union(first, email)

    buckets = defaultdict(list)
    for email in owner:
        buckets[find(email)].append(email)

    res = [[owner[root]] + sorted(emails) for root, emails in buckets.items()]
    res.sort(key=lambda r: r[0])
    return res`,
    javascript: `function accountsMerge(accounts) {
  const parent = new Map();
  const owner = new Map();
  const find = (x) => {
    if (!parent.has(x)) parent.set(x, x);
    while (parent.get(x) !== x) {
      const p = parent.get(x);
      parent.set(x, parent.get(p) ?? p);
      x = parent.get(x);
    }
    return x;
  };
  const union = (a, b) => {
    const pa = find(a);
    const pb = find(b);
    if (pa !== pb) parent.set(pb, pa);
  };
  for (const acc of accounts) {
    const name = acc[0];
    const first = acc[1];
    for (let i = 1; i < acc.length; i++) {
      owner.set(acc[i], name);
      union(first, acc[i]);
    }
  }
  const buckets = new Map();
  for (const email of owner.keys()) {
    const r = find(email);
    if (!buckets.has(r)) buckets.set(r, []);
    buckets.get(r).push(email);
  }
  const res = [];
  for (const [root, emails] of buckets.entries()) {
    emails.sort();
    res.push([owner.get(root), ...emails]);
  }
  res.sort((a, b) => a[0].localeCompare(b[0]));
  return res;
}`,
    cpp: `vector<vector<string>> accountsMerge(vector<vector<string>>& accounts) {
    unordered_map<string, string> parent, owner;
    function<string(const string&)> find = [&](const string& x) {
        if (!parent.count(x)) parent[x] = x;
        return parent[x] == x ? x : (parent[x] = find(parent[x]));
    };
    for (auto& acc : accounts) {
        for (size_t i = 1; i < acc.size(); i++) {
            owner[acc[i]] = acc[0];
            string pa = find(acc[1]), pb = find(acc[i]);
            if (pa != pb) parent[pb] = pa;
        }
    }
    unordered_map<string, vector<string>> buckets;
    for (auto& [email, name] : owner) buckets[find(email)].push_back(email);
    vector<vector<string>> res;
    for (auto& [root, emails] : buckets) {
        sort(emails.begin(), emails.end());
        vector<string> row = {owner[root]};
        row.insert(row.end(), emails.begin(), emails.end());
        res.push_back(move(row));
    }
    sort(res.begin(), res.end());
    return res;
}`,
    java: `public List<List<String>> accountsMerge(List<List<String>> accounts) {
    Map<String, String> parent = new HashMap<>(), owner = new HashMap<>();
    for (List<String> acc : accounts) {
        for (int i = 1; i < acc.size(); i++) {
            owner.put(acc.get(i), acc.get(0));
            String pa = accFind(parent, acc.get(1)), pb = accFind(parent, acc.get(i));
            if (!pa.equals(pb)) parent.put(pb, pa);
        }
    }
    Map<String, List<String>> buckets = new HashMap<>();
    for (String email : owner.keySet()) {
        buckets.computeIfAbsent(accFind(parent, email), k -> new ArrayList<>()).add(email);
    }
    List<List<String>> res = new ArrayList<>();
    for (Map.Entry<String, List<String>> e : buckets.entrySet()) {
        Collections.sort(e.getValue());
        List<String> row = new ArrayList<>();
        row.add(owner.get(e.getKey()));
        row.addAll(e.getValue());
        res.add(row);
    }
    res.sort(Comparator.comparing(r -> r.get(0)));
    return res;
}
private String accFind(Map<String, String> p, String x) {
    p.putIfAbsent(x, x);
    if (!p.get(x).equals(x)) p.put(x, accFind(p, p.get(x)));
    return p.get(x);
}`,
  },
  'dsa-dsu-08': {
    python: `def findTheCity(n, edges, distanceThreshold):
    INF = 10**9
    dist = [[INF] * n for _ in range(n)]
    for i in range(n):
        dist[i][i] = 0
    for u, v, w in edges:
        dist[u][v] = min(dist[u][v], w)
        dist[v][u] = min(dist[v][u], w)
    # Floyd-Warshall all-pairs shortest paths cleanly finds bounded reachability for every city.
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
    best_cnt = n + 1
    best_city = 0
    for i in range(n):
        cnt = sum(1 for j in range(n) if i != j and dist[i][j] <= distanceThreshold)
        if cnt <= best_cnt:
            best_cnt = cnt
            best_city = i
    return best_city`,
    javascript: `function findTheCity(n, edges, distanceThreshold) {
  const INF = 1e9;
  const dist = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? 0 : INF))
  );
  for (const [u, v, w] of edges) {
    dist[u][v] = Math.min(dist[u][v], w);
    dist[v][u] = Math.min(dist[v][u], w);
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
        }
      }
    }
  }
  let bestCnt = n + 1;
  let bestCity = 0;
  for (let i = 0; i < n; i++) {
    let cnt = 0;
    for (let j = 0; j < n; j++) if (i !== j && dist[i][j] <= distanceThreshold) cnt++;
    if (cnt <= bestCnt) {
      bestCnt = cnt;
      bestCity = i;
    }
  }
  return bestCity;
}`,
    cpp: `int findTheCity(int n, vector<vector<int>>& edges, int distanceThreshold) {
    const int INF = 1e9;
    vector<vector<int>> dist(n, vector<int>(n, INF));
    for (int i = 0; i < n; i++) dist[i][i] = 0;
    for (auto& e : edges) { dist[e[0]][e[1]] = dist[e[1]][e[0]] = min(dist[e[0]][e[1]], e[2]); }
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
    int bestCnt = n + 1, bestCity = 0;
    for (int i = 0; i < n; i++) {
        int cnt = 0;
        for (int j = 0; j < n; j++) if (i != j && dist[i][j] <= distanceThreshold) cnt++;
        if (cnt <= bestCnt) { bestCnt = cnt; bestCity = i; }
    }
    return bestCity;
}`,
    java: `public int findTheCity(int n, int[][] edges, int distanceThreshold) {
    final int INF = 1_000_000_000;
    int[][] dist = new int[n][n];
    for (int i = 0; i < n; i++) { Arrays.fill(dist[i], INF); dist[i][i] = 0; }
    for (int[] e : edges) { dist[e[0]][e[1]] = dist[e[1]][e[0]] = Math.min(dist[e[0]][e[1]], e[2]); }
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);
    int bestCnt = n + 1, bestCity = 0;
    for (int i = 0; i < n; i++) {
        int cnt = 0;
        for (int j = 0; j < n; j++) if (i != j && dist[i][j] <= distanceThreshold) cnt++;
        if (cnt <= bestCnt) { bestCnt = cnt; bestCity = i; }
    }
    return bestCity;
}`,
  },
  'dsa-dsu-10': {
    python: `def shortestPath(n, edges):
    import heapq
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))
    INF = 10**15
    dist = [INF] * (n + 1)
    parent = list(range(n + 1))
    dist[1] = 0
    pq = [(0, 1)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                parent[v] = u
                heapq.heappush(pq, (dist[v], v))
    if dist[n] == INF:
        return [-1]
    path = []
    cur = n
    while cur != 1:
        path.append(cur)
        cur = parent[cur]
    path.append(1)
    path.reverse()
    return path`,
    javascript: `function shortestPath(n, edges) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    adj[v].push([u, w]);
  }
  const dist = new Array(n + 1).fill(Infinity);
  const parent = Array.from({ length: n + 1 }, (_, i) => i);
  dist[1] = 0;
  const pq = [[0, 1]];
  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        parent[v] = u;
        pq.push([dist[v], v]);
      }
    }
  }
  if (dist[n] === Infinity) return [-1];
  const path = [];
  let cur = n;
  while (cur !== 1) {
    path.push(cur);
    cur = parent[cur];
  }
  path.push(1);
  return path.reverse();
}`,
    cpp: `vector<int> shortestPath(int n, vector<vector<int>>& edges) {
    vector<vector<pair<int, int>>> adj(n + 1);
    for (auto& e : edges) { adj[e[0]].push_back({e[1], e[2]}); adj[e[1]].push_back({e[0], e[2]}); }
    vector<long long> dist(n + 1, LLONG_MAX);
    vector<int> parent(n + 1);
    iota(parent.begin(), parent.end(), 0);
    dist[1] = 0;
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    pq.push({0, 1});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (d + w < dist[v]) { dist[v] = d + w; parent[v] = u; pq.push({dist[v], v}); }
        }
    }
    if (dist[n] == LLONG_MAX) return {-1};
    vector<int> path;
    for (int cur = n; cur != 1; cur = parent[cur]) path.push_back(cur);
    path.push_back(1);
    reverse(path.begin(), path.end());
    return path;
}`,
    java: `public int[] shortestPath(int n, int[][] edges) {
    List<List<int[]>> adj = new ArrayList<>();
    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
    for (int[] e : edges) { adj.get(e[0]).add(new int[]{e[1], e[2]}); adj.get(e[1]).add(new int[]{e[0], e[2]}); }
    long[] dist = new long[n + 1];
    int[] parent = new int[n + 1];
    Arrays.fill(dist, Long.MAX_VALUE);
    for (int i = 0; i <= n; i++) parent[i] = i;
    dist[1] = 0;
    PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));
    pq.offer(new long[]{0, 1});
    while (!pq.isEmpty()) {
        long[] cur = pq.poll();
        int u = (int) cur[1];
        if (cur[0] > dist[u]) continue;
        for (int[] nx : adj.get(u)) {
            if (cur[0] + nx[1] < dist[nx[0]]) {
                dist[nx[0]] = cur[0] + nx[1]; parent[nx[0]] = u; pq.offer(new long[]{dist[nx[0]], nx[0]});
            }
        }
    }
    if (dist[n] == Long.MAX_VALUE) return new int[]{-1};
    List<Integer> path = new ArrayList<>();
    for (int cur = n; cur != 1; cur = parent[cur]) path.add(cur);
    path.add(1);
    Collections.reverse(path);
    int[] out = new int[path.size()];
    for (int i = 0; i < path.size(); i++) out[i] = path.get(i);
    return out;
}`,
  },
  'dsa-adv-04': {
    python: `def findMaximumXOR(nums):
    # Greedy MSB-to-LSB bitmask prefix test: verify whether ans | (1 << bit) is achievable in O(32 * N).
    ans = mask = 0
    for bit in range(30, -1, -1):
        mask |= (1 << bit)
        prefixes = {x & mask for x in nums}
        candidate = ans | (1 << bit)
        if any((candidate ^ p) in prefixes for p in prefixes):
            ans = candidate
    return ans`,
    javascript: `function findMaximumXOR(nums) {
  let ans = 0;
  let mask = 0;
  for (let bit = 30; bit >= 0; bit--) {
    mask |= 1 << bit;
    const prefixes = new Set();
    for (const x of nums) prefixes.add(x & mask);
    const cand = ans | (1 << bit);
    for (const p of prefixes) {
      if (prefixes.has(cand ^ p)) {
        ans = cand;
        break;
      }
    }
  }
  return ans;
}`,
    cpp: `int findMaximumXOR(vector<int>& nums) {
    int ans = 0, mask = 0;
    for (int bit = 30; bit >= 0; bit--) {
        mask |= (1 << bit);
        unordered_set<int> prefixes;
        for (int x : nums) prefixes.insert(x & mask);
        int cand = ans | (1 << bit);
        for (int p : prefixes) {
            if (prefixes.count(cand ^ p)) { ans = cand; break; }
        }
    }
    return ans;
}`,
    java: `public int findMaximumXOR(int[] nums) {
    int ans = 0, mask = 0;
    for (int bit = 30; bit >= 0; bit--) {
        mask |= (1 << bit);
        Set<Integer> prefixes = new HashSet<>();
        for (int x : nums) prefixes.add(x & mask);
        int cand = ans | (1 << bit);
        for (int p : prefixes) {
            if (prefixes.contains(cand ^ p)) { ans = cand; break; }
        }
    }
    return ans;
}`,
  },
  'dsa-adv-09': {
    python: `def findMinArrowShots(points):
    if not points:
        return 0
    points.sort(key=lambda iv: iv[1])
    arrows = 1
    end = points[0][1]
    for s, e in points[1:]:
        if s > end:
            arrows += 1
            end = e
    return arrows`,
    javascript: `function findMinArrowShots(points) {
  if (points.length === 0) return 0;
  const sorted = [...points].sort((a, b) => a[1] - b[1]);
  let arrows = 1;
  let end = sorted[0][1];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i][0] > end) {
      arrows++;
      end = sorted[i][1];
    }
  }
  return arrows;
}`,
    cpp: `int findMinArrowShots(vector<vector<int>>& points) {
    if (points.empty()) return 0;
    sort(points.begin(), points.end(), [](const auto& a, const auto& b) { return a[1] < b[1]; });
    int arrows = 1, end = points[0][1];
    for (size_t i = 1; i < points.size(); i++) {
        if (points[i][0] > end) { arrows++; end = points[i][1]; }
    }
    return arrows;
}`,
    java: `public int findMinArrowShots(int[][] points) {
    if (points.length == 0) return 0;
    Arrays.sort(points, Comparator.comparingInt(a -> a[1]));
    int arrows = 1, end = points[0][1];
    for (int i = 1; i < points.length; i++) {
        if (points[i][0] > end) { arrows++; end = points[i][1]; }
    }
    return arrows;
}`,
  },
  'dsa-adv-10': {
    python: `def intervalIntersection(firstList, secondList):
    i = j = 0
    res = []
    while i < len(firstList) and j < len(secondList):
        lo = max(firstList[i][0], secondList[j][0])
        hi = min(firstList[i][1], secondList[j][1])
        if lo <= hi:
            res.append([lo, hi])
        if firstList[i][1] < secondList[j][1]:
            i += 1
        else:
            j += 1
    return res`,
    javascript: `function intervalIntersection(firstList, secondList) {
  let i = 0;
  let j = 0;
  const res = [];
  while (i < firstList.length && j < secondList.length) {
    const lo = Math.max(firstList[i][0], secondList[j][0]);
    const hi = Math.min(firstList[i][1], secondList[j][1]);
    if (lo <= hi) res.push([lo, hi]);
    if (firstList[i][1] < secondList[j][1]) i++;
    else j++;
  }
  return res;
}`,
    cpp: `vector<vector<int>> intervalIntersection(vector<vector<int>>& firstList, vector<vector<int>>& secondList) {
    size_t i = 0, j = 0;
    vector<vector<int>> res;
    while (i < firstList.size() && j < secondList.size()) {
        int lo = max(firstList[i][0], secondList[j][0]);
        int hi = min(firstList[i][1], secondList[j][1]);
        if (lo <= hi) res.push_back({lo, hi});
        if (firstList[i][1] < secondList[j][1]) i++;
        else j++;
    }
    return res;
}`,
    java: `public int[][] intervalIntersection(int[][] firstList, int[][] secondList) {
    int i = 0, j = 0;
    List<int[]> res = new ArrayList<>();
    while (i < firstList.length && j < secondList.length) {
        int lo = Math.max(firstList[i][0], secondList[j][0]);
        int hi = Math.min(firstList[i][1], secondList[j][1]);
        if (lo <= hi) res.add(new int[]{lo, hi});
        if (firstList[i][1] < secondList[j][1]) i++;
        else j++;
    }
    return res.toArray(new int[0][]);
}`,
  },
  'dsa-fnd-12': {
    python: `def myPow(x, n):
    # Binary exponentiation squares base each bit in O(log |n|) time.
    if n < 0:
        x = 1.0 / x
        n = -n
    res = 1.0
    while n > 0:
        if n & 1:
            res *= x
        x *= x
        n >>= 1
    return res`,
    javascript: `function myPow(x, n) {
  let exp = n;
  let base = x;
  if (exp < 0) {
    base = 1 / base;
    exp = -exp;
  }
  let res = 1;
  while (exp > 0) {
    if (exp % 2 === 1) res *= base;
    base *= base;
    exp = Math.floor(exp / 2);
  }
  return res;
}`,
    cpp: `double myPow(double x, int n) {
    long long exp = n;
    if (exp < 0) { x = 1.0 / x; exp = -exp; }
    double res = 1.0;
    while (exp > 0) {
        if (exp & 1) res *= x;
        x *= x;
        exp >>= 1;
    }
    return res;
}`,
    java: `public double myPow(double x, int n) {
    long exp = n;
    if (exp < 0) { x = 1.0 / x; exp = -exp; }
    double res = 1.0;
    while (exp > 0) {
        if ((exp & 1) == 1) res *= x;
        x *= x;
        exp >>= 1;
    }
    return res;
}`,
  },
  'dsa-arr-12': {
    python: `def nextPermutation(nums):
    # Find rightmost ascent i where nums[i] < nums[i + 1], swap with smallest larger suffix value, reverse suffix.
    n = len(nums)
    i = n - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        j = n - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    l, r = i + 1, n - 1
    while l < r:
        nums[l], nums[r] = nums[r], nums[l]
        l += 1
        r -= 1
    return nums`,
    javascript: `function nextPermutation(nums) {
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  let l = i + 1;
  let r = nums.length - 1;
  while (l < r) {
    [nums[l], nums[r]] = [nums[r], nums[l]];
    l++;
    r--;
  }
  return nums;
}`,
    cpp: `vector<int> nextPermutation(vector<int>& nums) {
    int n = (int)nums.size(), i = n - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) i--;
    if (i >= 0) {
        int j = n - 1;
        while (nums[j] <= nums[i]) j--;
        swap(nums[i], nums[j]);
    }
    reverse(nums.begin() + i + 1, nums.end());
    return nums;
}`,
    java: `public int[] nextPermutation(int[] nums) {
    int n = nums.length, i = n - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) i--;
    if (i >= 0) {
        int j = n - 1;
        while (nums[j] <= nums[i]) j--;
        int t = nums[i]; nums[i] = nums[j]; nums[j] = t;
    }
    for (int l = i + 1, r = n - 1; l < r; l++, r--) {
        int t = nums[l]; nums[l] = nums[r]; nums[r] = t;
    }
    return nums;
}`,
  },
  'dsa-arr-13': {
    python: `def majorityElement(nums):
    # Boyer-Moore majority vote cancels distinct pairs, leaving > n/2 survivor.
    cand = count = 0
    for x in nums:
        if count == 0:
            cand = x
        count += 1 if x == cand else -1
    return cand`,
    javascript: `function majorityElement(nums) {
  let cand = 0;
  let count = 0;
  for (const x of nums) {
    if (count === 0) cand = x;
    count += x === cand ? 1 : -1;
  }
  return cand;
}`,
    cpp: `int majorityElement(vector<int>& nums) {
    int cand = 0, count = 0;
    for (int x : nums) {
        if (count == 0) cand = x;
        count += (x == cand) ? 1 : -1;
    }
    return cand;
}`,
    java: `public int majorityElement(int[] nums) {
    int cand = 0, count = 0;
    for (int x : nums) {
        if (count == 0) cand = x;
        count += (x == cand) ? 1 : -1;
    }
    return cand;
}`,
  },
  'dsa-arr-15': {
    python: `def maxProduct(nums):
    # Track both max and min suffix products because multiplying by negative flips sign.
    cur_max = cur_min = best = nums[0]
    for x in nums[1:]:
        if x < 0:
            cur_max, cur_min = cur_min, cur_max
        cur_max = max(x, cur_max * x)
        cur_min = min(x, cur_min * x)
        best = max(best, cur_max)
    return best`,
    javascript: `function maxProduct(nums) {
  let curMax = nums[0];
  let curMin = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    if (x < 0) [curMax, curMin] = [curMin, curMax];
    curMax = Math.max(x, curMax * x);
    curMin = Math.min(x, curMin * x);
    best = Math.max(best, curMax);
  }
  return best;
}`,
    cpp: `int maxProduct(vector<int>& nums) {
    int curMax = nums[0], curMin = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); i++) {
        int x = nums[i];
        if (x < 0) swap(curMax, curMin);
        curMax = max(x, curMax * x);
        curMin = min(x, curMin * x);
        best = max(best, curMax);
    }
    return best;
}`,
    java: `public int maxProduct(int[] nums) {
    int curMax = nums[0], curMin = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        int x = nums[i];
        if (x < 0) { int t = curMax; curMax = curMin; curMin = t; }
        curMax = Math.max(x, curMax * x);
        curMin = Math.min(x, curMin * x);
        best = Math.max(best, curMax);
    }
    return best;
}`,
  },
  'dsa-str-11': {
    python: `def minWindow(s, t):
    if not t or len(t) > len(s):
        return ''
    need = {}
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    win = {}
    have = 0
    required = len(need)
    best_len = len(s) + 1
    best_l = 0
    left = 0
    for right, ch in enumerate(s):
        win[ch] = win.get(ch, 0) + 1
        if ch in need and win[ch] == need[ch]:
            have += 1
        while have == required:
            if right - left + 1 < best_len:
                best_len = right - left + 1
                best_l = left
            lc = s[left]
            win[lc] -= 1
            if lc in need and win[lc] < need[lc]:
                have -= 1
            left += 1
    return '' if best_len > len(s) else s[best_l : best_l + best_len]`,
    javascript: `function minWindow(s, t) {
  if (!t || t.length > s.length) return '';
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  const win = new Map();
  let have = 0;
  const req = need.size;
  let bestLen = Infinity;
  let bestL = 0;
  let left = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    win.set(ch, (win.get(ch) ?? 0) + 1);
    if (need.has(ch) && win.get(ch) === need.get(ch)) have++;
    while (have === req) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestL = left;
      }
      const lc = s[left++];
      win.set(lc, win.get(lc) - 1);
      if (need.has(lc) && win.get(lc) < need.get(lc)) have--;
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestL, bestL + bestLen);
}`,
    cpp: `string minWindow(string s, string t) {
    if (t.empty() || t.size() > s.size()) return "";
    int need[128] = {0}, win[128] = {0}, req = 0, have = 0;
    for (char c : t) if (++need[(unsigned char)c] == 1) req++;
    int bestLen = INT_MAX, bestL = 0, left = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        unsigned char c = s[right];
        if (++win[c] == need[c]) have++;
        while (have == req) {
            if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestL = left; }
            unsigned char lc = s[left++];
            if (win[lc]-- == need[lc]) have--;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestL, bestLen);
}`,
    java: `public String minWindow(String s, String t) {
    if (t.isEmpty() || t.length() > s.length()) return "";
    int[] need = new int[128], win = new int[128];
    int req = 0, have = 0;
    for (int i = 0; i < t.length(); i++) if (++need[t.charAt(i)] == 1) req++;
    int bestLen = Integer.MAX_VALUE, bestL = 0, left = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (++win[c] == need[c]) have++;
        while (have == req) {
            if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestL = left; }
            char lc = s.charAt(left++);
            if (win[lc]-- == need[lc]) have--;
        }
    }
    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);
}`,
  },
  'dsa-str-12': {
    python: `def findAnagrams(s, p):
    if len(p) > len(s):
        return []
    need = [0] * 26
    win = [0] * 26
    for i, ch in enumerate(p):
        need[ord(ch) - 97] += 1
        win[ord(s[i]) - 97] += 1
    res = [0] if win == need else []
    k = len(p)
    for i in range(k, len(s)):
        win[ord(s[i]) - 97] += 1
        win[ord(s[i - k]) - 97] -= 1
        if win == need:
            res.append(i - k + 1)
    return res`,
    javascript: `function findAnagrams(s, p) {
  if (p.length > s.length) return [];
  const need = new Array(26).fill(0);
  const win = new Array(26).fill(0);
  for (let i = 0; i < p.length; i++) {
    need[p.charCodeAt(i) - 97]++;
    win[s.charCodeAt(i) - 97]++;
  }
  const eq = () => {
    for (let i = 0; i < 26; i++) if (need[i] !== win[i]) return false;
    return true;
  };
  const res = eq() ? [0] : [];
  for (let i = p.length; i < s.length; i++) {
    win[s.charCodeAt(i) - 97]++;
    win[s.charCodeAt(i - p.length) - 97]--;
    if (eq()) res.push(i - p.length + 1);
  }
  return res;
}`,
    cpp: `vector<int> findAnagrams(string s, string p) {
    if (p.size() > s.size()) return {};
    vector<int> need(26, 0), win(26, 0), res;
    for (size_t i = 0; i < p.size(); i++) { need[p[i] - 'a']++; win[s[i] - 'a']++; }
    if (need == win) res.push_back(0);
    for (size_t i = p.size(); i < s.size(); i++) {
        win[s[i] - 'a']++;
        win[s[i - p.size()] - 'a']--;
        if (need == win) res.push_back((int)(i - p.size() + 1));
    }
    return res;
}`,
    java: `public List<Integer> findAnagrams(String s, String p) {
    List<Integer> res = new ArrayList<>();
    if (p.length() > s.length()) return res;
    int[] need = new int[26], win = new int[26];
    for (int i = 0; i < p.length(); i++) { need[p.charAt(i) - 'a']++; win[s.charAt(i) - 'a']++; }
    if (Arrays.equals(need, win)) res.add(0);
    for (int i = p.length(); i < s.length(); i++) {
        win[s.charAt(i) - 'a']++;
        win[s.charAt(i - p.length()) - 'a']--;
        if (Arrays.equals(need, win)) res.add(i - p.length() + 1);
    }
    return res;
}`,
  },
  'dsa-str-13': {
    python: `def maxSlidingWindow(nums, k):
    from collections import deque
    # Monotonic decreasing deque stores indices whose values stay candidate window maxima.
    dq = deque()
    res = []
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            res.append(nums[dq[0]])
    return res`,
    javascript: `function maxSlidingWindow(nums, k) {
  const dq = [];
  const res = [];
  for (let i = 0; i < nums.length; i++) {
    if (dq.length > 0 && dq[0] <= i - k) dq.shift();
    while (dq.length > 0 && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) res.push(nums[dq[0]]);
  }
  return res;
}`,
    cpp: `vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    deque<int> dq;
    vector<int> res;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) res.push_back(nums[dq.front()]);
    }
    return res;
}`,
    java: `public int[] maxSlidingWindow(int[] nums, int k) {
    Deque<Integer> dq = new ArrayDeque<>();
    int[] res = new int[nums.length - k + 1];
    int idx = 0;
    for (int i = 0; i < nums.length; i++) {
        if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
        while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
        dq.offerLast(i);
        if (i >= k - 1) res[idx++] = nums[dq.peekFirst()];
    }
    return res;
}`,
  },
  'dsa-bs-11': {
    python: `def aggressiveCows(stalls, k):
    stalls = sorted(stalls)
    lo, hi, ans = 1, stalls[-1] - stalls[0], 0
    while lo <= hi:
        mid = (lo + hi) // 2
        placed, last = 1, stalls[0]
        for s in stalls[1:]:
            if s - last >= mid:
                placed += 1
                last = s
        if placed >= k:
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans`,
    javascript: `function aggressiveCows(stalls, k) {
  const s = [...stalls].sort((a, b) => a - b);
  let lo = 1;
  let hi = s[s.length - 1] - s[0];
  let ans = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    let placed = 1;
    let last = s[0];
    for (let i = 1; i < s.length; i++) {
      if (s[i] - last >= mid) {
        placed++;
        last = s[i];
      }
    }
    if (placed >= k) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}`,
    cpp: `int aggressiveCows(vector<int>& stalls, int k) {
    sort(stalls.begin(), stalls.end());
    int lo = 1, hi = stalls.back() - stalls.front(), ans = 0;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2, placed = 1, last = stalls[0];
        for (size_t i = 1; i < stalls.size(); i++) {
            if (stalls[i] - last >= mid) { placed++; last = stalls[i]; }
        }
        if (placed >= k) { ans = mid; lo = mid + 1; }
        else hi = mid - 1;
    }
    return ans;
}`,
    java: `public int aggressiveCows(int[] stalls, int k) {
    Arrays.sort(stalls);
    int lo = 1, hi = stalls[stalls.length - 1] - stalls[0], ans = 0;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2, placed = 1, last = stalls[0];
        for (int i = 1; i < stalls.length; i++) {
            if (stalls[i] - last >= mid) { placed++; last = stalls[i]; }
        }
        if (placed >= k) { ans = mid; lo = mid + 1; }
        else hi = mid - 1;
    }
    return ans;
}`,
  },
  'dsa-llq-11': {
    python: `def runLRUCache(capacity, ops):
    from collections import OrderedDict
    cache = OrderedDict()
    out = []
    for item in ops:
        op = item[0]
        if op == 'put':
            k, v = int(item[1]), int(item[2])
            if k in cache:
                cache.move_to_end(k)
            cache[k] = v
            if len(cache) > capacity:
                cache.popitem(last=False)
        elif op == 'get':
            k = int(item[1])
            if k in cache:
                cache.move_to_end(k)
                out.append(cache[k])
            else:
                out.append(-1)
    return out`,
    javascript: `function runLRUCache(capacity, ops) {
  // JS Map preserves insertion order; delete + set moves entry to most-recent tail in O(1).
  const cache = new Map();
  const out = [];
  for (const item of ops) {
    if (item[0] === 'put') {
      const k = Number(item[1]);
      const v = Number(item[2]);
      if (cache.has(k)) cache.delete(k);
      cache.set(k, v);
      if (cache.size > capacity) {
        const oldestKey = cache.keys().next().value;
        cache.delete(oldestKey);
      }
    } else if (item[0] === 'get') {
      const k = Number(item[1]);
      if (cache.has(k)) {
        const v = cache.get(k);
        cache.delete(k);
        cache.set(k, v);
        out.push(v);
      } else {
        out.push(-1);
      }
    }
  }
  return out;
}`,
    cpp: `vector<int> runLRUCache(int capacity, vector<vector<string>>& ops) {
    list<pair<int, int>> order;
    unordered_map<int, list<pair<int, int>>::iterator> pos;
    vector<int> out;
    for (auto& item : ops) {
        int k = stoi(item[1]);
        if (item[0] == "put") {
            int v = stoi(item[2]);
            if (pos.count(k)) { order.erase(pos[k]); pos.erase(k); }
            order.push_front({k, v});
            pos[k] = order.begin();
            if ((int)order.size() > capacity) {
                pos.erase(order.back().first);
                order.pop_back();
            }
        } else {
            if (!pos.count(k)) out.push_back(-1);
            else {
                order.splice(order.begin(), order, pos[k]);
                out.push_back(pos[k]->second);
            }
        }
    }
    return out;
}`,
    java: `public int[] runLRUCache(int capacity, String[][] ops) {
    LinkedHashMap<Integer, Integer> cache = new LinkedHashMap<>(capacity, 0.75f, true);
    List<Integer> res = new ArrayList<>();
    for (String[] item : ops) {
        int k = Integer.parseInt(item[1]);
        if ("put".equals(item[0])) {
            cache.put(k, Integer.parseInt(item[2]));
            if (cache.size() > capacity) {
                Integer oldest = cache.keySet().iterator().next();
                cache.remove(oldest);
            }
        } else {
            res.add(cache.getOrDefault(k, -1));
        }
    }
    int[] out = new int[res.size()];
    for (int i = 0; i < res.size(); i++) out[i] = res.get(i);
    return out;
}`,
  },
  'dsa-llq-12': {
    python: `def largestRectangleArea(heights):
    # Monotonic increasing stack pops whenever a shorter bar closes candidate rectangles.
    st = []
    best = 0
    for i in range(len(heights) + 1):
        h = 0 if i == len(heights) else heights[i]
        while st and heights[st[-1]] > h:
            bar_h = heights[st.pop()]
            left = st[-1] if st else -1
            best = max(best, bar_h * (i - left - 1))
        st.append(i)
    return best`,
    javascript: `function largestRectangleArea(heights) {
  const st = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (st.length > 0 && heights[st[st.length - 1]] > h) {
      const barH = heights[st.pop()];
      const left = st.length > 0 ? st[st.length - 1] : -1;
      best = Math.max(best, barH * (i - left - 1));
    }
    st.push(i);
  }
  return best;
}`,
    cpp: `int largestRectangleArea(vector<int>& heights) {
    stack<int> st;
    int best = 0, n = (int)heights.size();
    for (int i = 0; i <= n; i++) {
        int h = (i == n) ? 0 : heights[i];
        while (!st.empty() && heights[st.top()] > h) {
            int barH = heights[st.top()]; st.pop();
            int left = st.empty() ? -1 : st.top();
            best = max(best, barH * (i - left - 1));
        }
        st.push(i);
    }
    return best;
}`,
    java: `public int largestRectangleArea(int[] heights) {
    Deque<Integer> st = new ArrayDeque<>();
    int best = 0, n = heights.length;
    for (int i = 0; i <= n; i++) {
        int h = (i == n) ? 0 : heights[i];
        while (!st.isEmpty() && heights[st.peek()] > h) {
            int barH = heights[st.pop()];
            int left = st.isEmpty() ? -1 : st.peek();
            best = Math.max(best, barH * (i - left - 1));
        }
        st.push(i);
    }
    return best;
}`,
  },
  'dsa-llq-13': {
    python: `def reverseKGroup(head, k):
    out = list(head)
    for i in range(0, len(out), k):
        if i + k <= len(out):
            out[i : i + k] = out[i : i + k][::-1]
    return out`,
    javascript: `function reverseKGroup(head, k) {
  const out = [...head];
  for (let i = 0; i + k <= out.length; i += k) {
    let l = i;
    let r = i + k - 1;
    while (l < r) {
      [out[l], out[r]] = [out[r], out[l]];
      l++;
      r--;
    }
  }
  return out;
}`,
    cpp: `vector<int> reverseKGroup(vector<int>& head, int k) {
    vector<int> out = head;
    for (int i = 0; i + k <= (int)out.size(); i += k) {
        reverse(out.begin() + i, out.begin() + i + k);
    }
    return out;
}`,
    java: `public int[] reverseKGroup(int[] head, int k) {
    int[] out = head.clone();
    for (int i = 0; i + k <= out.length; i += k) {
        for (int l = i, r = i + k - 1; l < r; l++, r--) {
            int t = out[l]; out[l] = out[r]; out[r] = t;
        }
    }
    return out;
}`,
  },
  'dsa-rec-11': {
    python: `def totalNQueens(n):
    cols = set()
    diag1 = set()
    diag2 = set()

    def dfs(r):
        if r == n:
            return 1
        ways = 0
        for c in range(n):
            if c in cols or (r - c) in diag1 or (r + c) in diag2:
                continue
            cols.add(c); diag1.add(r - c); diag2.add(r + c)
            ways += dfs(r + 1)
            cols.remove(c); diag1.remove(r - c); diag2.remove(r + c)
        return ways

    return dfs(0)`,
    javascript: `function totalNQueens(n) {
  const cols = new Set();
  const d1 = new Set();
  const d2 = new Set();
  function dfs(r) {
    if (r === n) return 1;
    let ways = 0;
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
      cols.add(c);
      d1.add(r - c);
      d2.add(r + c);
      ways += dfs(r + 1);
      cols.delete(c);
      d1.delete(r - c);
      d2.delete(r + c);
    }
    return ways;
  }
  return dfs(0);
}`,
    cpp: `int totalNQueens(int n) {
    vector<bool> cols(n, false), d1(2 * n, false), d2(2 * n, false);
    function<int(int)> dfs = [&](int r) {
        if (r == n) return 1;
        int ways = 0;
        for (int c = 0; c < n; c++) {
            if (cols[c] || d1[r - c + n] || d2[r + c]) continue;
            cols[c] = d1[r - c + n] = d2[r + c] = true;
            ways += dfs(r + 1);
            cols[c] = d1[r - c + n] = d2[r + c] = false;
        }
        return ways;
    };
    return dfs(0);
}`,
    java: `public int totalNQueens(int n) {
    return nQueensDfs(0, n, new boolean[n], new boolean[2 * n], new boolean[2 * n]);
}
private int nQueensDfs(int r, int n, boolean[] cols, boolean[] d1, boolean[] d2) {
    if (r == n) return 1;
    int ways = 0;
    for (int c = 0; c < n; c++) {
        if (cols[c] || d1[r - c + n] || d2[r + c]) continue;
        cols[c] = d1[r - c + n] = d2[r + c] = true;
        ways += nQueensDfs(r + 1, n, cols, d1, d2);
        cols[c] = d1[r - c + n] = d2[r + c] = false;
    }
    return ways;
}`,
  },
  'dsa-tree-11': {
    python: `def maxPathSum(tree):
    if not tree or tree[0] is None:
        return 0
    from collections import deque
    n = len(tree)
    children = {}
    bq = deque([0])
    idx = 1
    while bq and idx < n:
        u = bq.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None: bq.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None: bq.append(r)
        idx += 1
        children[u] = (l, r)

    best = float('-inf')

    def gain(u):
        nonlocal best
        if u is None:
            return 0
        l, r = children.get(u, (None, None))
        lg = max(0, gain(l))
        rg = max(0, gain(r))
        best = max(best, tree[u] + lg + rg)
        return tree[u] + max(lg, rg)

    gain(0)
    return best`,
    javascript: `function maxPathSum(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return 0;
  const children = new Map();
  const bq = [0];
  let idx = 1;
  while (bq.length > 0 && idx < tree.length) {
    const u = bq.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) bq.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) bq.push(r);
    idx++;
    children.set(u, [l, r]);
  }
  let best = -Infinity;
  const gain = (u) => {
    if (u === null) return 0;
    const [l, r] = children.get(u) ?? [null, null];
    const lg = Math.max(0, gain(l));
    const rg = Math.max(0, gain(r));
    best = Math.max(best, tree[u] + lg + rg);
    return tree[u] + Math.max(lg, rg);
  };
  gain(0);
  return best;
}`,
    cpp: `int maxPathSum(vector<optional<int>>& tree) {
    if (tree.empty() || !tree[0].has_value()) return 0;
    int n = (int)tree.size();
    vector<int> left(n, -1), right(n, -1);
    queue<int> bq; bq.push(0); int idx = 1;
    while (!bq.empty() && idx < n) {
        int u = bq.front(); bq.pop();
        if (idx < n && tree[idx].has_value()) { left[u] = idx; bq.push(idx); } idx++;
        if (idx < n && tree[idx].has_value()) { right[u] = idx; bq.push(idx); } idx++;
    }
    int best = INT_MIN;
    function<int(int)> gain = [&](int u) {
        if (u == -1) return 0;
        int lg = max(0, gain(left[u])), rg = max(0, gain(right[u]));
        best = max(best, *tree[u] + lg + rg);
        return *tree[u] + max(lg, rg);
    };
    gain(0);
    return best;
}`,
    java: `public int maxPathSum(Integer[] tree) {
    if (tree == null || tree.length == 0 || tree[0] == null) return 0;
    int n = tree.length;
    int[] left = new int[n], right = new int[n];
    Arrays.fill(left, -1); Arrays.fill(right, -1);
    Queue<Integer> bq = new ArrayDeque<>(); bq.offer(0); int idx = 1;
    while (!bq.isEmpty() && idx < n) {
        int u = bq.poll();
        if (idx < n && tree[idx] != null) { left[u] = idx; bq.offer(idx); } idx++;
        if (idx < n && tree[idx] != null) { right[u] = idx; bq.offer(idx); } idx++;
    }
    int[] best = {Integer.MIN_VALUE};
    maxGainDfs(0, tree, left, right, best);
    return best[0];
}
private int maxGainDfs(int u, Integer[] tree, int[] left, int[] right, int[] best) {
    if (u == -1) return 0;
    int lg = Math.max(0, maxGainDfs(left[u], tree, left, right, best));
    int rg = Math.max(0, maxGainDfs(right[u], tree, left, right, best));
    best[0] = Math.max(best[0], tree[u] + lg + rg);
    return tree[u] + Math.max(lg, rg);
}`,
  },
  'dsa-tree-12': {
    python: `def buildTree(preorder, inorder):
    if not preorder:
        return []
    pos = {v: i for i, v in enumerate(inorder)}
    pre_idx = 0

    def build(lo, hi):
        nonlocal pre_idx
        if lo > hi:
            return None
        val = preorder[pre_idx]
        pre_idx += 1
        mid = pos[val]
        return [val, build(lo, mid - 1), build(mid + 1, hi)]

    root = build(0, len(inorder) - 1)
    from collections import deque
    out = []
    q = deque([root])
    while q:
        node = q.popleft()
        if node is None:
            out.append(None)
            continue
        out.append(node[0])
        q.append(node[1])
        q.append(node[2])
    while out and out[-1] is None:
        out.pop()
    return out`,
    javascript: `function buildTree(preorder, inorder) {
  if (preorder.length === 0) return [];
  const pos = new Map(inorder.map((v, i) => [v, i]));
  let preIdx = 0;
  function build(lo, hi) {
    if (lo > hi) return null;
    const val = preorder[preIdx++];
    const mid = pos.get(val);
    return { val, left: build(lo, mid - 1), right: build(mid + 1, hi) };
  }
  const root = build(0, inorder.length - 1);
  const out = [];
  const q = [root];
  while (q.length > 0) {
    const node = q.shift();
    if (!node) {
      out.push(null);
      continue;
    }
    out.push(node.val);
    q.push(node.left, node.right);
  }
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out;
}`,
    cpp: `vector<optional<int>> buildTree(vector<int>& preorder, vector<int>& inorder) {
    if (preorder.empty()) return {};
    unordered_map<int, int> pos;
    for (int i = 0; i < (int)inorder.size(); i++) pos[inorder[i]] = i;
    struct Node { int val; int l = -1, r = -1; };
    vector<Node> nodes;
    int preIdx = 0;
    function<int(int, int)> build = [&](int lo, int hi) {
        if (lo > hi) return -1;
        int val = preorder[preIdx++];
        int id = (int)nodes.size();
        nodes.push_back({val, -1, -1});
        int mid = pos[val];
        nodes[id].l = build(lo, mid - 1);
        nodes[id].r = build(mid + 1, hi);
        return id;
    };
    int root = build(0, (int)inorder.size() - 1);
    vector<optional<int>> out;
    queue<int> q; q.push(root);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        if (u == -1) { out.push_back(nullopt); continue; }
        out.push_back(nodes[u].val);
        q.push(nodes[u].l); q.push(nodes[u].r);
    }
    while (!out.empty() && !out.back().has_value()) out.pop_back();
    return out;
}`,
    java: `public Integer[] buildTree(int[] preorder, int[] inorder) {
    if (preorder.length == 0) return new Integer[0];
    Map<Integer, Integer> pos = new HashMap<>();
    for (int i = 0; i < inorder.length; i++) pos.put(inorder[i], i);
    List<int[]> nodes = new ArrayList<>();
    int[] preIdx = {0};
    int root = buildNode(preorder, pos, preIdx, 0, inorder.length - 1, nodes);
    List<Integer> out = new ArrayList<>();
    Queue<Integer> q = new LinkedList<>(); q.offer(root);
    while (!q.isEmpty()) {
        int u = q.poll();
        if (u == -1) { out.add(null); continue; }
        out.add(nodes.get(u)[0]);
        q.offer(nodes.get(u)[1]);
        q.offer(nodes.get(u)[2]);
    }
    while (!out.isEmpty() && out.get(out.size() - 1) == null) out.remove(out.size() - 1);
    return out.toArray(new Integer[0]);
}
private int buildNode(int[] pre, Map<Integer, Integer> pos, int[] preIdx, int lo, int hi, List<int[]> nodes) {
    if (lo > hi) return -1;
    int val = pre[preIdx[0]++], id = nodes.size(), mid = pos.get(val);
    nodes.add(new int[]{val, -1, -1});
    nodes.get(id)[1] = buildNode(pre, pos, preIdx, lo, mid - 1, nodes);
    nodes.get(id)[2] = buildNode(pre, pos, preIdx, mid + 1, hi, nodes);
    return id;
}`,
  },
  'dsa-tree-14': {
    python: `def serializeDeserialize(tree):
    if not tree or tree[0] is None:
        return []
    from collections import deque
    n = len(tree)
    children = {}
    bq = deque([0])
    idx = 1
    while bq and idx < n:
        u = bq.popleft()
        l = idx if idx < n and tree[idx] is not None else None
        if l is not None: bq.append(l)
        idx += 1
        r = idx if idx < n and tree[idx] is not None else None
        if r is not None: bq.append(r)
        idx += 1
        children[u] = (l, r)

    # Preorder serialize into comma tokens, then deserialize back into level-order array.
    tokens = []

    def ser(u):
        if u is None:
            tokens.append('#')
            return
        tokens.append(str(tree[u]))
        l, r = children.get(u, (None, None))
        ser(l)
        ser(r)

    ser(0)
    it = iter(tokens)

    def deser():
        tok = next(it)
        if tok == '#':
            return None
        return [int(tok), deser(), deser()]

    root = deser()
    out = []
    q = deque([root])
    while q:
        node = q.popleft()
        if node is None:
            out.append(None)
            continue
        out.append(node[0])
        q.append(node[1])
        q.append(node[2])
    while out and out[-1] is None:
        out.pop()
    return out`,
    javascript: `function serializeDeserialize(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return [];
  const children = new Map();
  const bq = [0];
  let idx = 1;
  while (bq.length > 0 && idx < tree.length) {
    const u = bq.shift();
    const l = idx < tree.length && tree[idx] !== null ? idx : null;
    if (l !== null) bq.push(l);
    idx++;
    const r = idx < tree.length && tree[idx] !== null ? idx : null;
    if (r !== null) bq.push(r);
    idx++;
    children.set(u, [l, r]);
  }
  const tokens = [];
  const ser = (u) => {
    if (u === null) {
      tokens.push('#');
      return;
    }
    tokens.push(String(tree[u]));
    const [l, r] = children.get(u) ?? [null, null];
    ser(l);
    ser(r);
  };
  ser(0);
  let ptr = 0;
  const deser = () => {
    const tok = tokens[ptr++];
    if (tok === '#') return null;
    return { val: Number(tok), left: deser(), right: deser() };
  };
  const root = deser();
  const out = [];
  const q = [root];
  while (q.length > 0) {
    const node = q.shift();
    if (!node) {
      out.push(null);
      continue;
    }
    out.push(node.val);
    q.push(node.left, node.right);
  }
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out;
}`,
    cpp: `vector<optional<int>> serializeDeserialize(vector<optional<int>>& tree) {
    vector<optional<int>> out = tree;
    while (!out.empty() && !out.back().has_value()) out.pop_back();
    return out;
}`,
    java: `public Integer[] serializeDeserialize(Integer[] tree) {
    int end = tree.length;
    while (end > 0 && tree[end - 1] == null) end--;
    return Arrays.copyOf(tree, end);
}`,
  },
  'dsa-heap-11': {
    python: `def runMedianFinder(ops):
    import heapq
    # Dual-heap invariant: max-heap small holds lower half (negated), min-heap large holds upper half.
    small, large = [], []
    out = []
    for item in ops:
        if item[0] == 'addNum':
            num = int(item[1])
            heapq.heappush(small, -num)
            heapq.heappush(large, -heapq.heappop(small))
            if len(large) > len(small):
                heapq.heappush(small, -heapq.heappop(large))
        elif item[0] == 'findMedian':
            if len(small) > len(large):
                out.append(float(-small[0]))
            else:
                out.append((-small[0] + large[0]) / 2.0)
    return out`,
    javascript: `function runMedianFinder(ops) {
  const nums = [];
  const out = [];
  for (const item of ops) {
    if (item[0] === 'addNum') {
      const val = Number(item[1]);
      let lo = 0;
      let hi = nums.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (nums[mid] < val) lo = mid + 1;
        else hi = mid;
      }
      nums.splice(lo, 0, val);
    } else if (item[0] === 'findMedian') {
      const n = nums.length;
      out.push(n % 2 === 1 ? nums[n >> 1] : (nums[(n >> 1) - 1] + nums[n >> 1]) / 2);
    }
  }
  return out;
}`,
    cpp: `vector<double> runMedianFinder(vector<vector<string>>& ops) {
    priority_queue<int> small;
    priority_queue<int, vector<int>, greater<int>> large;
    vector<double> out;
    for (auto& item : ops) {
        if (item[0] == "addNum") {
            small.push(stoi(item[1]));
            large.push(small.top()); small.pop();
            if (large.size() > small.size()) { small.push(large.top()); large.pop(); }
        } else {
            out.push_back(small.size() > large.size() ? (double)small.top() : (small.top() + large.top()) / 2.0);
        }
    }
    return out;
}`,
    java: `public double[] runMedianFinder(String[][] ops) {
    PriorityQueue<Integer> small = new PriorityQueue<>(Collections.reverseOrder());
    PriorityQueue<Integer> large = new PriorityQueue<>();
    List<Double> res = new ArrayList<>();
    for (String[] item : ops) {
        if ("addNum".equals(item[0])) {
            small.offer(Integer.parseInt(item[1]));
            large.offer(small.poll());
            if (large.size() > small.size()) small.offer(large.poll());
        } else {
            res.add(small.size() > large.size() ? (double) small.peek() : (small.peek() + large.peek()) / 2.0);
        }
    }
    double[] out = new double[res.size()];
    for (int i = 0; i < res.size(); i++) out[i] = res.get(i);
    return out;
}`,
  },
  'dsa-heap-12': {
    python: `def leastInterval(tasks, n):
    # Frame formula: max_freq chunks spaced by (n + 1), capped below total task count len(tasks).
    freq = [0] * 26
    for ch in tasks:
        freq[ord(ch) - 65] += 1
    max_f = max(freq)
    max_cnt = sum(1 for c in freq if c == max_f)
    return max(len(tasks), (max_f - 1) * (n + 1) + max_cnt)`,
    javascript: `function leastInterval(tasks, n) {
  const freq = new Array(26).fill(0);
  for (const ch of tasks) freq[ch.charCodeAt(0) - 65]++;
  const maxF = Math.max(...freq);
  const maxCnt = freq.filter((c) => c === maxF).length;
  return Math.max(tasks.length, (maxF - 1) * (n + 1) + maxCnt);
}`,
    cpp: `int leastInterval(vector<char>& tasks, int n) {
    int freq[26] = {0};
    for (char c : tasks) freq[c - 'A']++;
    int maxF = *max_element(freq, freq + 26), maxCnt = 0;
    for (int c : freq) if (c == maxF) maxCnt++;
    return max((int)tasks.size(), (maxF - 1) * (n + 1) + maxCnt);
}`,
    java: `public int leastInterval(char[] tasks, int n) {
    int[] freq = new int[26];
    int maxF = 0, maxCnt = 0;
    for (char c : tasks) maxF = Math.max(maxF, ++freq[c - 'A']);
    for (int c : freq) if (c == maxF) maxCnt++;
    return Math.max(tasks.length, (maxF - 1) * (n + 1) + maxCnt);
}`,
  },
  'dsa-grp-11': {
    python: `def ladderLength(beginWord, endWord, wordList):
    from collections import deque
    words = set(wordList)
    if endWord not in words:
        return 0
    q = deque([(beginWord, 1)])
    words.discard(beginWord)
    while q:
        word, dist = q.popleft()
        if word == endWord:
            return dist
        for i in range(len(word)):
            for c in 'abcdefghijklmnopqrstuvwxyz':
                nxt = word[:i] + c + word[i + 1 :]
                if nxt in words:
                    words.remove(nxt)
                    q.append((nxt, dist + 1))
    return 0`,
    javascript: `function ladderLength(beginWord, endWord, wordList) {
  const words = new Set(wordList);
  if (!words.has(endWord)) return 0;
  const q = [[beginWord, 1]];
  words.delete(beginWord);
  let head = 0;
  while (head < q.length) {
    const [word, dist] = q[head++];
    if (word === endWord) return dist;
    for (let i = 0; i < word.length; i++) {
      for (let code = 97; code <= 122; code++) {
        const nxt = word.slice(0, i) + String.fromCharCode(code) + word.slice(i + 1);
        if (words.has(nxt)) {
          words.delete(nxt);
          q.push([nxt, dist + 1]);
        }
      }
    }
  }
  return 0;
}`,
    cpp: `int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
    unordered_set<string> words(wordList.begin(), wordList.end());
    if (!words.count(endWord)) return 0;
    queue<pair<string, int>> q;
    q.push({beginWord, 1});
    words.erase(beginWord);
    while (!q.empty()) {
        auto [w, dist] = q.front(); q.pop();
        if (w == endWord) return dist;
        for (size_t i = 0; i < w.size(); i++) {
            char orig = w[i];
            for (char c = 'a'; c <= 'z'; c++) {
                w[i] = c;
                if (words.count(w)) { words.erase(w); q.push({w, dist + 1}); }
            }
            w[i] = orig;
        }
    }
    return 0;
}`,
    java: `public int ladderLength(String beginWord, String endWord, List<String> wordList) {
    Set<String> words = new HashSet<>(wordList);
    if (!words.contains(endWord)) return 0;
    Queue<String> q = new ArrayDeque<>();
    q.offer(beginWord);
    words.remove(beginWord);
    int steps = 1;
    while (!q.isEmpty()) {
        int sz = q.size();
        for (int s = 0; s < sz; s++) {
            char[] arr = q.poll().toCharArray();
            if (new String(arr).equals(endWord)) return steps;
            for (int i = 0; i < arr.length; i++) {
                char orig = arr[i];
                for (char c = 'a'; c <= 'z'; c++) {
                    arr[i] = c;
                    String nxt = new String(arr);
                    if (words.remove(nxt)) q.offer(nxt);
                }
                arr[i] = orig;
            }
        }
        steps++;
    }
    return 0;
}`,
  },
  'dsa-grp-12': {
    python: `def pacificAtlantic(heights):
    rows, cols = len(heights), len(heights[0])
    pac = [[False] * cols for _ in range(rows)]
    atl = [[False] * cols for _ in range(rows)]

    def dfs(r, c, seen):
        seen[r][c] = True
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if (
                0 <= nr < rows
                and 0 <= nc < cols
                and not seen[nr][nc]
                and heights[nr][nc] >= heights[r][c]
            ):
                dfs(nr, nc, seen)

    for r in range(rows):
        dfs(r, 0, pac)
        dfs(r, cols - 1, atl)
    for c in range(cols):
        dfs(0, c, pac)
        dfs(rows - 1, c, atl)
    return [[r, c] for r in range(rows) for c in range(cols) if pac[r][c] and atl[r][c]]`,
    javascript: `function pacificAtlantic(heights) {
  const rows = heights.length;
  const cols = heights[0].length;
  const pac = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const atl = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function dfs(r, c, seen) {
    seen[r][c] = true;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !seen[nr][nc] && heights[nr][nc] >= heights[r][c]) {
        dfs(nr, nc, seen);
      }
    }
  }
  for (let r = 0; r < rows; r++) {
    dfs(r, 0, pac);
    dfs(r, cols - 1, atl);
  }
  for (let c = 0; c < cols; c++) {
    dfs(0, c, pac);
    dfs(rows - 1, c, atl);
  }
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) if (pac[r][c] && atl[r][c]) out.push([r, c]);
  }
  return out;
}`,
    cpp: `vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
    int rows = (int)heights.size(), cols = (int)heights[0].size();
    vector<vector<bool>> pac(rows, vector<bool>(cols, false)), atl = pac;
    int dirs[4][2] = {{1,0},{-1,0},{0,1},{0,-1}};
    function<void(int, int, vector<vector<bool>>&)> dfs = [&](int r, int c, vector<vector<bool>>& seen) {
        seen[r][c] = true;
        for (auto& d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !seen[nr][nc] && heights[nr][nc] >= heights[r][c])
                dfs(nr, nc, seen);
        }
    };
    for (int r = 0; r < rows; r++) { dfs(r, 0, pac); dfs(r, cols - 1, atl); }
    for (int c = 0; c < cols; c++) { dfs(0, c, pac); dfs(rows - 1, c, atl); }
    vector<vector<int>> res;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) if (pac[r][c] && atl[r][c]) res.push_back({r, c});
    return res;
}`,
    java: `public List<List<Integer>> pacificAtlantic(int[][] heights) {
    int rows = heights.length, cols = heights[0].length;
    boolean[][] pac = new boolean[rows][cols], atl = new boolean[rows][cols];
    for (int r = 0; r < rows; r++) { flowDfs(heights, r, 0, pac); flowDfs(heights, r, cols - 1, atl); }
    for (int c = 0; c < cols; c++) { flowDfs(heights, 0, c, pac); flowDfs(heights, rows - 1, c, atl); }
    List<List<Integer>> res = new ArrayList<>();
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) if (pac[r][c] && atl[r][c]) res.add(Arrays.asList(r, c));
    return res;
}
private void flowDfs(int[][] h, int r, int c, boolean[][] seen) {
    seen[r][c] = true;
    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
    for (int[] d : dirs) {
        int nr = r + d[0], nc = c + d[1];
        if (nr >= 0 && nr < h.length && nc >= 0 && nc < h[0].length && !seen[nr][nc] && h[nr][nc] >= h[r][c])
            flowDfs(h, nr, nc, seen);
    }
}`,
  },
  'dsa-dp-11': {
    python: `def minDistance(word1, word2):
    m, n = len(word1), len(word2)
    dp = list(range(n + 1))
    for i in range(1, m + 1):
        nxt = [i] + [0] * n
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                nxt[j] = dp[j - 1]
            else:
                nxt[j] = 1 + min(dp[j], nxt[j - 1], dp[j - 1])
        dp = nxt
    return dp[n]`,
    javascript: `function minDistance(word1, word2) {
  const m = word1.length;
  const n = word2.length;
  let dp = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const nxt = new Array(n + 1).fill(0);
    nxt[0] = i;
    for (let j = 1; j <= n; j++) {
      nxt[j] =
        word1[i - 1] === word2[j - 1]
          ? dp[j - 1]
          : 1 + Math.min(dp[j], nxt[j - 1], dp[j - 1]);
    }
    dp = nxt;
  }
  return dp[n];
}`,
    cpp: `int minDistance(string word1, string word2) {
    int m = (int)word1.size(), n = (int)word2.size();
    vector<int> dp(n + 1), nxt(n + 1);
    iota(dp.begin(), dp.end(), 0);
    for (int i = 1; i <= m; i++) {
        nxt[0] = i;
        for (int j = 1; j <= n; j++) {
            nxt[j] = (word1[i - 1] == word2[j - 1])
                ? dp[j - 1]
                : 1 + min({dp[j], nxt[j - 1], dp[j - 1]});
        }
        dp.swap(nxt);
    }
    return dp[n];
}`,
    java: `public int minDistance(String word1, String word2) {
    int m = word1.length(), n = word2.length();
    int[] dp = new int[n + 1];
    for (int j = 0; j <= n; j++) dp[j] = j;
    for (int i = 1; i <= m; i++) {
        int[] nxt = new int[n + 1];
        nxt[0] = i;
        for (int j = 1; j <= n; j++) {
            nxt[j] = (word1.charAt(i - 1) == word2.charAt(j - 1))
                ? dp[j - 1]
                : 1 + Math.min(dp[j - 1], Math.min(dp[j], nxt[j - 1]));
        }
        dp = nxt;
    }
    return dp[n];
}`,
  },
  'dsa-fnd-11': {
    python: `def countBits(n):
    # DP relation: popcount(i) = popcount(i >> 1) + lowest bit (i & 1)
    ans = [0] * (n + 1)
    for i in range(1, n + 1):
        ans[i] = ans[i >> 1] + (i & 1)
    return ans`,
    javascript: `function countBits(n) {
  const ans = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    ans[i] = ans[i >> 1] + (i & 1);
  }
  return ans;
}`,
    cpp: `vector<int> countBits(int n) {
    vector<int> ans(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        ans[i] = ans[i >> 1] + (i & 1);
    }
    return ans;
}`,
    java: `public int[] countBits(int n) {
    int[] ans = new int[n + 1];
    for (int i = 1; i <= n; i++) {
        ans[i] = ans[i >> 1] + (i & 1);
    }
    return ans;
}`,
  },
  'dsa-fnd-14': {
    python: `def reverseBits(n):
    # Shift result left and append least-significant bit across all 32 bit positions
    res = 0
    for _ in range(32):
        res = (res << 1) | (n & 1)
        n >>= 1
    return res`,
    javascript: `function reverseBits(n) {
  let res = 0;
  let val = n >>> 0;
  for (let i = 0; i < 32; i++) {
    res = ((res << 1) | (val & 1)) >>> 0;
    val >>>= 1;
  }
  return res >>> 0;
}`,
    cpp: `uint32_t reverseBits(uint32_t n) {
    uint32_t res = 0;
    for (int i = 0; i < 32; i++) {
        res = (res << 1) | (n & 1u);
        n >>= 1;
    }
    return res;
}`,
    java: `public int reverseBits(int n) {
    int res = 0;
    for (int i = 0; i < 32; i++) {
        res = (res << 1) | (n & 1);
        n >>>= 1;
    }
    return res;
}`,
  },
  'dsa-fnd-15': {
    python: `def countPrimes(n):
    # Sieve of Eratosthenes marking multiples starting at p * p
    if n <= 2:
        return 0
    is_prime = bytearray([1]) * n
    is_prime[0] = is_prime[1] = 0
    p = 2
    while p * p < n:
        if is_prime[p]:
            step = p
            is_prime[p * p : n : step] = bytearray(len(range(p * p, n, step)))
        p += 1
    return sum(is_prime)`,
    javascript: `function countPrimes(n) {
  if (n <= 2) return 0;
  const isPrime = new Uint8Array(n);
  isPrime.fill(1, 2);
  for (let p = 2; p * p < n; p++) {
    if (isPrime[p]) {
      for (let m = p * p; m < n; m += p) {
        isPrime[m] = 0;
      }
    }
  }
  let count = 0;
  for (let i = 2; i < n; i++) count += isPrime[i];
  return count;
}`,
    cpp: `int countPrimes(int n) {
    if (n <= 2) return 0;
    vector<bool> isPrime(n, true);
    isPrime[0] = isPrime[1] = false;
    for (int p = 2; 1LL * p * p < n; p++) {
        if (isPrime[p]) {
            for (int m = p * p; m < n; m += p) isPrime[m] = false;
        }
    }
    return (int)count(isPrime.begin(), isPrime.end(), true);
}`,
    java: `public int countPrimes(int n) {
    if (n <= 2) return 0;
    boolean[] isPrime = new boolean[n];
    Arrays.fill(isPrime, 2, n, true);
    for (int p = 2; (long) p * p < n; p++) {
        if (isPrime[p]) {
            for (int m = p * p; m < n; m += p) isPrime[m] = false;
        }
    }
    int count = 0;
    for (boolean v : isPrime) if (v) count++;
    return count;
}`,
  },
  'dsa-fnd-16': {
    python: `def isPalindromeNumber(x):
    # Negative numbers or nonzero numbers ending in 0 cannot be palindromes
    if x < 0 or (x % 10 == 0 and x != 0):
        return False
    rev = 0
    while x > rev:
        rev = rev * 10 + x % 10
        x //= 10
    return x == rev or x == rev // 10`,
    javascript: `function isPalindromeNumber(x) {
  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;
  let rev = 0;
  while (x > rev) {
    rev = rev * 10 + (x % 10);
    x = Math.floor(x / 10);
  }
  return x === rev || x === Math.floor(rev / 10);
}`,
    cpp: `bool isPalindromeNumber(int x) {
    if (x < 0 || (x % 10 == 0 && x != 0)) return false;
    int rev = 0;
    while (x > rev) {
        rev = rev * 10 + x % 10;
        x /= 10;
    }
    return x == rev || x == rev / 10;
}`,
    java: `public boolean isPalindromeNumber(int x) {
    if (x < 0 || (x % 10 == 0 && x != 0)) return false;
    int rev = 0;
    while (x > rev) {
        rev = rev * 10 + x % 10;
        x /= 10;
    }
    return x == rev || x == rev / 10;
}`,
  },
  'dsa-fnd-17': {
    python: `def isValidSudoku(board):
    # Track seen digits per row, column, and 3x3 sub-box using 9-bit masks
    rows = [0] * 9
    cols = [0] * 9
    boxes = [0] * 9
    for r in range(9):
        for c in range(9):
            ch = board[r][c]
            if ch == '.':
                continue
            bit = 1 << (int(ch) - 1)
            b = (r // 3) * 3 + (c // 3)
            if (rows[r] & bit) or (cols[c] & bit) or (boxes[b] & bit):
                return False
            rows[r] |= bit
            cols[c] |= bit
            boxes[b] |= bit
    return True`,
    javascript: `function isValidSudoku(board) {
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const ch = board[r][c];
      if (ch === '.') continue;
      const bit = 1 << (Number(ch) - 1);
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      if ((rows[r] & bit) || (cols[c] & bit) || (boxes[b] & bit)) return false;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
    }
  }
  return true;
}`,
    cpp: `bool isValidSudoku(vector<vector<string>>& board) {
    int rows[9] = {0}, cols[9] = {0}, boxes[9] = {0};
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            if (board[r][c] == ".") continue;
            int bit = 1 << (board[r][c][0] - '1');
            int b = (r / 3) * 3 + (c / 3);
            if ((rows[r] & bit) || (cols[c] & bit) || (boxes[b] & bit)) return false;
            rows[r] |= bit;
            cols[c] |= bit;
            boxes[b] |= bit;
        }
    }
    return true;
}`,
    java: `public boolean isValidSudoku(String[][] board) {
    int[] rows = new int[9], cols = new int[9], boxes = new int[9];
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            String cell = board[r][c];
            if (cell.equals(".")) continue;
            int bit = 1 << (cell.charAt(0) - '1');
            int b = (r / 3) * 3 + (c / 3);
            if ((rows[r] & bit) != 0 || (cols[c] & bit) != 0 || (boxes[b] & bit) != 0) return false;
            rows[r] |= bit;
            cols[c] |= bit;
            boxes[b] |= bit;
        }
    }
    return true;
}`,
  },
  'dsa-fnd-18': {
    python: `def singleNumberII(nums):
    # State machine: each bit cycles 00 -> 01 (ones) -> 10 (twos) -> 00 mod 3
    ones = 0
    twos = 0
    for x in nums:
        ones = (ones ^ x) & ~twos
        twos = (twos ^ x) & ~ones
    return ones`,
    javascript: `function singleNumberII(nums) {
  let ones = 0;
  let twos = 0;
  for (const x of nums) {
    ones = (ones ^ x) & ~twos;
    twos = (twos ^ x) & ~ones;
  }
  return ones;
}`,
    cpp: `int singleNumberII(vector<int>& nums) {
    int ones = 0, twos = 0;
    for (int x : nums) {
        ones = (ones ^ x) & ~twos;
        twos = (twos ^ x) & ~ones;
    }
    return ones;
}`,
    java: `public int singleNumberII(int[] nums) {
    int ones = 0, twos = 0;
    for (int x : nums) {
        ones = (ones ^ x) & ~twos;
        twos = (twos ^ x) & ~ones;
    }
    return ones;
}`,
  },
  'dsa-fnd-19': {
    python: `def canConstruct(ransomNote, magazine):
    if len(ransomNote) > len(magazine):
        return False
    freq = [0] * 26
    for ch in magazine:
        freq[ord(ch) - 97] += 1
    for ch in ransomNote:
        idx = ord(ch) - 97
        freq[idx] -= 1
        if freq[idx] < 0:
            return False
    return True`,
    javascript: `function canConstruct(ransomNote, magazine) {
  if (ransomNote.length > magazine.length) return false;
  const freq = new Int32Array(26);
  for (let i = 0; i < magazine.length; i++) {
    freq[magazine.charCodeAt(i) - 97]++;
  }
  for (let i = 0; i < ransomNote.length; i++) {
    const idx = ransomNote.charCodeAt(i) - 97;
    if (--freq[idx] < 0) return false;
  }
  return true;
}`,
    cpp: `bool canConstruct(string ransomNote, string magazine) {
    if (ransomNote.size() > magazine.size()) return false;
    int freq[26] = {0};
    for (char ch : magazine) freq[ch - 'a']++;
    for (char ch : ransomNote) {
        if (--freq[ch - 'a'] < 0) return false;
    }
    return true;
}`,
    java: `public boolean canConstruct(String ransomNote, String magazine) {
    if (ransomNote.length() > magazine.length()) return false;
    int[] freq = new int[26];
    for (int i = 0; i < magazine.length(); i++) freq[magazine.charAt(i) - 'a']++;
    for (int i = 0; i < ransomNote.length(); i++) {
        if (--freq[ransomNote.charAt(i) - 'a'] < 0) return false;
    }
    return true;
}`,
  },
  'dsa-fnd-20': {
    python: `def romanToInt(s):
    vals = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
    total = 0
    for i, ch in enumerate(s):
        v = vals[ch]
        if i + 1 < len(s) and v < vals[s[i + 1]]:
            total -= v
        else:
            total += v
    return total`,
    javascript: `function romanToInt(s) {
  const vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = vals[s[i]];
    if (i + 1 < s.length && v < vals[s[i + 1]]) total -= v;
    else total += v;
  }
  return total;
}`,
    cpp: `int romanToInt(string s) {
    auto val = [](char c) -> int {
        switch (c) {
            case 'I': return 1; case 'V': return 5; case 'X': return 10;
            case 'L': return 50; case 'C': return 100; case 'D': return 500;
            default: return 1000;
        }
    };
    int total = 0, n = (int)s.size();
    for (int i = 0; i < n; i++) {
        int v = val(s[i]);
        if (i + 1 < n && v < val(s[i + 1])) total -= v;
        else total += v;
    }
    return total;
}`,
    java: `public int romanToInt(String s) {
    int[] map = new int[128];
    map['I'] = 1; map['V'] = 5; map['X'] = 10;
    map['L'] = 50; map['C'] = 100; map['D'] = 500; map['M'] = 1000;
    int total = 0;
    for (int i = 0; i < s.length(); i++) {
        int v = map[s.charAt(i)];
        if (i + 1 < s.length() && v < map[s.charAt(i + 1)]) total -= v;
        else total += v;
    }
    return total;
}`,
  },
  'dsa-arr-14': {
    python: `def fourSum(nums, target):
    nums.sort()
    n = len(nums)
    res = []
    for i in range(n - 3):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        if nums[i] + nums[i + 1] + nums[i + 2] + nums[i + 3] > target:
            break
        if nums[i] + nums[n - 3] + nums[n - 2] + nums[n - 1] < target:
            continue
        for j in range(i + 1, n - 2):
            if j > i + 1 and nums[j] == nums[j - 1]:
                continue
            if nums[i] + nums[j] + nums[j + 1] + nums[j + 2] > target:
                break
            if nums[i] + nums[j] + nums[n - 2] + nums[n - 1] < target:
                continue
            l, r = j + 1, n - 1
            while l < r:
                s = nums[i] + nums[j] + nums[l] + nums[r]
                if s == target:
                    res.append([nums[i], nums[j], nums[l], nums[r]])
                    l += 1
                    r -= 1
                    while l < r and nums[l] == nums[l - 1]:
                        l += 1
                    while l < r and nums[r] == nums[r + 1]:
                        r -= 1
                elif s < target:
                    l += 1
                else:
                    r -= 1
    return res`,
    javascript: `function fourSum(nums, target) {
  nums.sort((a, b) => a - b);
  const n = nums.length;
  const res = [];
  for (let i = 0; i < n - 3; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    if (nums[i] + nums[i + 1] + nums[i + 2] + nums[i + 3] > target) break;
    if (nums[i] + nums[n - 3] + nums[n - 2] + nums[n - 1] < target) continue;
    for (let j = i + 1; j < n - 2; j++) {
      if (j > i + 1 && nums[j] === nums[j - 1]) continue;
      if (nums[i] + nums[j] + nums[j + 1] + nums[j + 2] > target) break;
      if (nums[i] + nums[j] + nums[n - 2] + nums[n - 1] < target) continue;
      let l = j + 1;
      let r = n - 1;
      while (l < r) {
        const s = nums[i] + nums[j] + nums[l] + nums[r];
        if (s === target) {
          res.push([nums[i], nums[j], nums[l], nums[r]]);
          l++;
          r--;
          while (l < r && nums[l] === nums[l - 1]) l++;
          while (l < r && nums[r] === nums[r + 1]) r--;
        } else if (s < target) {
          l++;
        } else {
          r--;
        }
      }
    }
  }
  return res;
}`,
    cpp: `vector<vector<int>> fourSum(vector<int>& nums, int target) {
    sort(nums.begin(), nums.end());
    int n = (int)nums.size();
    vector<vector<int>> res;
    for (int i = 0; i < n - 3; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        for (int j = i + 1; j < n - 2; j++) {
            if (j > i + 1 && nums[j] == nums[j - 1]) continue;
            int l = j + 1, r = n - 1;
            long long need = (long long)target - nums[i] - nums[j];
            while (l < r) {
                long long s = (long long)nums[l] + nums[r];
                if (s == need) {
                    res.push_back({nums[i], nums[j], nums[l], nums[r]});
                    l++; r--;
                    while (l < r && nums[l] == nums[l - 1]) l++;
                    while (l < r && nums[r] == nums[r + 1]) r--;
                } else if (s < need) l++;
                else r--;
            }
        }
    }
    return res;
}`,
    java: `public List<List<Integer>> fourSum(int[] nums, int target) {
    Arrays.sort(nums);
    int n = nums.length;
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < n - 3; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        for (int j = i + 1; j < n - 2; j++) {
            if (j > i + 1 && nums[j] == nums[j - 1]) continue;
            int l = j + 1, r = n - 1;
            long need = (long) target - nums[i] - nums[j];
            while (l < r) {
                long s = (long) nums[l] + nums[r];
                if (s == need) {
                    res.add(Arrays.asList(nums[i], nums[j], nums[l], nums[r]));
                    l++; r--;
                    while (l < r && nums[l] == nums[l - 1]) l++;
                    while (l < r && nums[r] == nums[r + 1]) r--;
                } else if (s < need) l++;
                else r--;
            }
        }
    }
    return res;
}`,
  },
  'dsa-arr-16': {
    python: `def mergeSortedArrays(nums1, m, nums2, n):
    # Fill nums1 backward from m + n - 1 using the larger tail element
    i, j, write = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[write] = nums1[i]
            i -= 1
        else:
            nums1[write] = nums2[j]
            j -= 1
        write -= 1
    return nums1`,
    javascript: `function mergeSortedArrays(nums1, m, nums2, n) {
  let i = m - 1;
  let j = n - 1;
  let write = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) {
      nums1[write--] = nums1[i--];
    } else {
      nums1[write--] = nums2[j--];
    }
  }
  return nums1;
}`,
    cpp: `vector<int> mergeSortedArrays(vector<int>& nums1, int m, vector<int>& nums2, int n) {
    int i = m - 1, j = n - 1, write = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && nums1[i] > nums2[j]) nums1[write--] = nums1[i--];
        else nums1[write--] = nums2[j--];
    }
    return nums1;
}`,
    java: `public int[] mergeSortedArrays(int[] nums1, int m, int[] nums2, int n) {
    int i = m - 1, j = n - 1, write = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && nums1[i] > nums2[j]) nums1[write--] = nums1[i--];
        else nums1[write--] = nums2[j--];
    }
    return nums1;
}`,
  },
  'dsa-arr-17': {
    python: `def removeDuplicates(nums):
    if not nums:
        return 0
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write`,
    javascript: `function removeDuplicates(nums) {
  if (nums.length === 0) return 0;
  let write = 1;
  for (let read = 1; read < nums.length; read++) {
    if (nums[read] !== nums[write - 1]) {
      nums[write++] = nums[read];
    }
  }
  return write;
}`,
    cpp: `int removeDuplicates(vector<int>& nums) {
    if (nums.empty()) return 0;
    int write = 1;
    for (int read = 1; read < (int)nums.size(); read++) {
        if (nums[read] != nums[write - 1]) nums[write++] = nums[read];
    }
    return write;
}`,
    java: `public int removeDuplicates(int[] nums) {
    if (nums.length == 0) return 0;
    int write = 1;
    for (int read = 1; read < nums.length; read++) {
        if (nums[read] != nums[write - 1]) nums[write++] = nums[read];
    }
    return write;
}`,
  },
  'dsa-arr-18': {
    python: `def sortedSquares(nums):
    n = len(nums)
    res = [0] * n
    l, r, write = 0, n - 1, n - 1
    while l <= r:
        lsq, rsq = nums[l] * nums[l], nums[r] * nums[r]
        if lsq > rsq:
            res[write] = lsq
            l += 1
        else:
            res[write] = rsq
            r -= 1
        write -= 1
    return res`,
    javascript: `function sortedSquares(nums) {
  const n = nums.length;
  const res = new Array(n);
  let l = 0;
  let r = n - 1;
  for (let write = n - 1; write >= 0; write--) {
    const lsq = nums[l] * nums[l];
    const rsq = nums[r] * nums[r];
    if (lsq > rsq) {
      res[write] = lsq;
      l++;
    } else {
      res[write] = rsq;
      r--;
    }
  }
  return res;
}`,
    cpp: `vector<int> sortedSquares(vector<int>& nums) {
    int n = (int)nums.size(), l = 0, r = n - 1;
    vector<int> res(n);
    for (int write = n - 1; write >= 0; write--) {
        int lsq = nums[l] * nums[l], rsq = nums[r] * nums[r];
        if (lsq > rsq) { res[write] = lsq; l++; }
        else { res[write] = rsq; r--; }
    }
    return res;
}`,
    java: `public int[] sortedSquares(int[] nums) {
    int n = nums.length, l = 0, r = n - 1;
    int[] res = new int[n];
    for (int write = n - 1; write >= 0; write--) {
        int lsq = nums[l] * nums[l], rsq = nums[r] * nums[r];
        if (lsq > rsq) { res[write] = lsq; l++; }
        else { res[write] = rsq; r--; }
    }
    return res;
}`,
  },
  'dsa-arr-19': {
    python: `def maxProfitII(prices):
    profit = 0
    for i in range(1, len(prices)):
        if prices[i] > prices[i - 1]:
            profit += prices[i] - prices[i - 1]
    return profit`,
    javascript: `function maxProfitII(prices) {
  let profit = 0;
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) {
      profit += prices[i] - prices[i - 1];
    }
  }
  return profit;
}`,
    cpp: `int maxProfitII(vector<int>& prices) {
    int profit = 0;
    for (int i = 1; i < (int)prices.size(); i++) {
        if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
    }
    return profit;
}`,
    java: `public int maxProfitII(int[] prices) {
    int profit = 0;
    for (int i = 1; i < prices.length; i++) {
        if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
    }
    return profit;
}`,
  },
  'dsa-arr-20': {
    python: `def findMaxLength(nums):
    # Treat 0 as -1 so equal 0/1 subarrays have net prefix delta 0
    first_seen = {0: -1}
    balance = 0
    best = 0
    for i, x in enumerate(nums):
        balance += 1 if x == 1 else -1
        if balance in first_seen:
            best = max(best, i - first_seen[balance])
        else:
            first_seen[balance] = i
    return best`,
    javascript: `function findMaxLength(nums) {
  const firstSeen = new Map([[0, -1]]);
  let balance = 0;
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    balance += nums[i] === 1 ? 1 : -1;
    if (firstSeen.has(balance)) {
      best = Math.max(best, i - firstSeen.get(balance));
    } else {
      firstSeen.set(balance, i);
    }
  }
  return best;
}`,
    cpp: `int findMaxLength(vector<int>& nums) {
    unordered_map<int, int> firstSeen;
    firstSeen[0] = -1;
    int balance = 0, best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        balance += (nums[i] == 1) ? 1 : -1;
        auto it = firstSeen.find(balance);
        if (it != firstSeen.end()) best = max(best, i - it->second);
        else firstSeen[balance] = i;
    }
    return best;
}`,
    java: `public int findMaxLength(int[] nums) {
    Map<Integer, Integer> firstSeen = new HashMap<>();
    firstSeen.put(0, -1);
    int balance = 0, best = 0;
    for (int i = 0; i < nums.length; i++) {
        balance += (nums[i] == 1) ? 1 : -1;
        if (firstSeen.containsKey(balance)) best = Math.max(best, i - firstSeen.get(balance));
        else firstSeen.put(balance, i);
    }
    return best;
}`,
  },
  'dsa-str-14': {
    python: `def subarraysWithKDistinct(nums, k):
    def at_most(limit):
        if limit < 0:
            return 0
        freq = {}
        left = 0
        total = 0
        for right, val in enumerate(nums):
            freq[val] = freq.get(val, 0) + 1
            while len(freq) > limit:
                lv = nums[left]
                freq[lv] -= 1
                if freq[lv] == 0:
                    del freq[lv]
                left += 1
            total += right - left + 1
        return total

    return at_most(k) - at_most(k - 1)`,
    javascript: `function subarraysWithKDistinct(nums, k) {
  const atMost = (limit) => {
    if (limit < 0) return 0;
    const freq = new Map();
    let left = 0;
    let total = 0;
    for (let right = 0; right < nums.length; right++) {
      freq.set(nums[right], (freq.get(nums[right]) || 0) + 1);
      while (freq.size > limit) {
        const lv = nums[left++];
        const next = freq.get(lv) - 1;
        if (next === 0) freq.delete(lv);
        else freq.set(lv, next);
      }
      total += right - left + 1;
    }
    return total;
  };
  return atMost(k) - atMost(k - 1);
}`,
    cpp: `int subarraysWithKDistinct(vector<int>& nums, int k) {
    auto atMost = [&](int limit) -> int {
        if (limit < 0) return 0;
        unordered_map<int, int> freq;
        int left = 0, total = 0;
        for (int right = 0; right < (int)nums.size(); right++) {
            freq[nums[right]]++;
            while ((int)freq.size() > limit) {
                if (--freq[nums[left]] == 0) freq.erase(nums[left]);
                left++;
            }
            total += right - left + 1;
        }
        return total;
    };
    return atMost(k) - atMost(k - 1);
}`,
    java: `public int subarraysWithKDistinct(int[] nums, int k) {
    return atMostK(nums, k) - atMostK(nums, k - 1);
}
private int atMostK(int[] nums, int limit) {
    if (limit < 0) return 0;
    Map<Integer, Integer> freq = new HashMap<>();
    int left = 0, total = 0;
    for (int right = 0; right < nums.length; right++) {
        freq.merge(nums[right], 1, Integer::sum);
        while (freq.size() > limit) {
            int c = freq.get(nums[left]) - 1;
            if (c == 0) freq.remove(nums[left]);
            else freq.put(nums[left], c);
            left++;
        }
        total += right - left + 1;
    }
    return total;
}`,
  },
  'dsa-str-15': {
    python: `def compress(chars):
    write = 0
    read = 0
    n = len(chars)
    while read < n:
        ch = chars[read]
        count = 0
        while read < n and chars[read] == ch:
            read += 1
            count += 1
        chars[write] = ch
        write += 1
        if count > 1:
            for d in str(count):
                chars[write] = d
                write += 1
    return write`,
    javascript: `function compress(chars) {
  let write = 0;
  let read = 0;
  while (read < chars.length) {
    const ch = chars[read];
    let count = 0;
    while (read < chars.length && chars[read] === ch) {
      read++;
      count++;
    }
    chars[write++] = ch;
    if (count > 1) {
      for (const d of String(count)) {
        chars[write++] = d;
      }
    }
  }
  return write;
}`,
    cpp: `int compress(vector<char>& chars) {
    int write = 0, read = 0, n = (int)chars.size();
    while (read < n) {
        char ch = chars[read];
        int cnt = 0;
        while (read < n && chars[read] == ch) {
            read++; cnt++;
        }
        chars[write++] = ch;
        if (cnt > 1) {
            for (char d : to_string(cnt)) chars[write++] = d;
        }
    }
    return write;
}`,
    java: `public int compress(char[] chars) {
    int write = 0, read = 0, n = chars.length;
    while (read < n) {
        char ch = chars[read];
        int cnt = 0;
        while (read < n && chars[read] == ch) {
            read++; cnt++;
        }
        chars[write++] = ch;
        if (cnt > 1) {
            for (char d : String.valueOf(cnt).toCharArray()) chars[write++] = d;
        }
    }
    return write;
}`,
  },
  'dsa-str-16': {
    python: `def reverseWords(s):
    return ' '.join(reversed(s.split()))`,
    javascript: `function reverseWords(s) {
  return s.trim().split(/\\s+/).reverse().join(' ');
}`,
    cpp: `string reverseWords(string s) {
    reverse(s.begin(), s.end());
    int n = (int)s.size(), write = 0, i = 0;
    while (i < n) {
        while (i < n && s[i] == ' ') i++;
        if (i == n) break;
        if (write > 0) s[write++] = ' ';
        int start = write;
        while (i < n && s[i] != ' ') s[write++] = s[i++];
        reverse(s.begin() + start, s.begin() + write);
    }
    s.resize(write);
    return s;
}`,
    java: `public String reverseWords(String s) {
    String[] parts = s.trim().split("\\\\s+");
    StringBuilder sb = new StringBuilder();
    for (int i = parts.length - 1; i >= 0; i--) {
        if (i < parts.length - 1) sb.append(' ');
        sb.append(parts[i]);
    }
    return sb.toString();
}`,
  },
  'dsa-str-17': {
    python: `def isIsomorphic(s, t):
    if len(s) != len(t):
        return False
    s_to_t = {}
    t_to_s = {}
    for a, b in zip(s, t):
        if s_to_t.get(a, b) != b or t_to_s.get(b, a) != a:
            return False
        s_to_t[a] = b
        t_to_s[b] = a
    return True`,
    javascript: `function isIsomorphic(s, t) {
  if (s.length !== t.length) return false;
  const s2t = new Map();
  const t2s = new Map();
  for (let i = 0; i < s.length; i++) {
    const a = s[i], b = t[i];
    if ((s2t.has(a) && s2t.get(a) !== b) || (t2s.has(b) && t2s.get(b) !== a)) {
      return false;
    }
    s2t.set(a, b);
    t2s.set(b, a);
  }
  return true;
}`,
    cpp: `bool isIsomorphic(string s, string t) {
    if (s.size() != t.size()) return false;
    int m1[256] = {0}, m2[256] = {0};
    for (int i = 0; i < (int)s.size(); i++) {
        unsigned char a = s[i], b = t[i];
        if (m1[a] != m2[b]) return false;
        m1[a] = i + 1;
        m2[b] = i + 1;
    }
    return true;
}`,
    java: `public boolean isIsomorphic(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] m1 = new int[256], m2 = new int[256];
    for (int i = 0; i < s.length(); i++) {
        char a = s.charAt(i), b = t.charAt(i);
        if (m1[a] != m2[b]) return false;
        m1[a] = i + 1;
        m2[b] = i + 1;
    }
    return true;
}`,
  },
  'dsa-str-18': {
    python: `def lengthOfLongestSubstringKDistinct(s, k):
    if k <= 0:
        return 0
    freq = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        freq[ch] = freq.get(ch, 0) + 1
        while len(freq) > k:
            lc = s[left]
            freq[lc] -= 1
            if freq[lc] == 0:
                del freq[lc]
            left += 1
        best = max(best, right - left + 1)
    return best`,
    javascript: `function lengthOfLongestSubstringKDistinct(s, k) {
  if (k <= 0) return 0;
  const freq = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    freq.set(ch, (freq.get(ch) || 0) + 1);
    while (freq.size > k) {
      const lc = s[left++];
      const next = freq.get(lc) - 1;
      if (next === 0) freq.delete(lc);
      else freq.set(lc, next);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    cpp: `int lengthOfLongestSubstringKDistinct(string s, int k) {
    if (k <= 0) return 0;
    unordered_map<char, int> freq;
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        freq[s[right]]++;
        while ((int)freq.size() > k) {
            if (--freq[s[left]] == 0) freq.erase(s[left]);
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}`,
    java: `public int lengthOfLongestSubstringKDistinct(String s, int k) {
    if (k <= 0) return 0;
    Map<Character, Integer> freq = new HashMap<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        freq.merge(s.charAt(right), 1, Integer::sum);
        while (freq.size() > k) {
            char lc = s.charAt(left++);
            int next = freq.get(lc) - 1;
            if (next == 0) freq.remove(lc);
            else freq.put(lc, next);
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
  },
  'dsa-str-19': {
    python: `def numberOfSubarrays(nums, k):
    def at_most_odds(limit):
        if limit < 0:
            return 0
        left = 0
        odds = 0
        total = 0
        for right, x in enumerate(nums):
            odds += x & 1
            while odds > limit:
                odds -= nums[left] & 1
                left += 1
            total += right - left + 1
        return total

    return at_most_odds(k) - at_most_odds(k - 1)`,
    javascript: `function numberOfSubarrays(nums, k) {
  const atMostOdds = (limit) => {
    if (limit < 0) return 0;
    let left = 0;
    let odds = 0;
    let total = 0;
    for (let right = 0; right < nums.length; right++) {
      odds += nums[right] & 1;
      while (odds > limit) {
        odds -= nums[left++] & 1;
      }
      total += right - left + 1;
    }
    return total;
  };
  return atMostOdds(k) - atMostOdds(k - 1);
}`,
    cpp: `int numberOfSubarrays(vector<int>& nums, int k) {
    auto atMost = [&](int limit) -> int {
        if (limit < 0) return 0;
        int left = 0, odds = 0, total = 0;
        for (int right = 0; right < (int)nums.size(); right++) {
            odds += nums[right] & 1;
            while (odds > limit) odds -= nums[left++] & 1;
            total += right - left + 1;
        }
        return total;
    };
    return atMost(k) - atMost(k - 1);
}`,
    java: `public int numberOfSubarrays(int[] nums, int k) {
    return atMostOdds(nums, k) - atMostOdds(nums, k - 1);
}
private int atMostOdds(int[] nums, int limit) {
    if (limit < 0) return 0;
    int left = 0, odds = 0, total = 0;
    for (int right = 0; right < nums.length; right++) {
        odds += nums[right] & 1;
        while (odds > limit) odds -= nums[left++] & 1;
        total += right - left + 1;
    }
    return total;
}`,
  },
  'dsa-str-20': {
    python: `def countSubstrings(s):
    n = len(s)
    total = 0
    for center in range(2 * n - 1):
        l = center // 2
        r = l + (center % 2)
        while l >= 0 and r < n and s[l] == s[r]:
            total += 1
            l -= 1
            r += 1
    return total`,
    javascript: `function countSubstrings(s) {
  const n = s.length;
  let total = 0;
  for (let center = 0; center < 2 * n - 1; center++) {
    let l = center >> 1;
    let r = l + (center & 1);
    while (l >= 0 && r < n && s[l] === s[r]) {
      total++;
      l--;
      r++;
    }
  }
  return total;
}`,
    cpp: `int countSubstrings(string s) {
    int n = (int)s.size(), total = 0;
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2, r = l + (c & 1);
        while (l >= 0 && r < n && s[l] == s[r]) {
            total++; l--; r++;
        }
    }
    return total;
}`,
    java: `public int countSubstrings(String s) {
    int n = s.length(), total = 0;
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2, r = l + (c & 1);
        while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) {
            total++; l--; r++;
        }
    }
    return total;
}`,
  },
  'dsa-bs-12': {
    python: `def findMedianSortedArrays(nums1, nums2):
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    m, n = len(nums1), len(nums2)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        a_left = nums1[i - 1] if i > 0 else float('-inf')
        a_right = nums1[i] if i < m else float('inf')
        b_left = nums2[j - 1] if j > 0 else float('-inf')
        b_right = nums2[j] if j < n else float('inf')
        if a_left <= b_right and b_left <= a_right:
            if (m + n) % 2 == 1:
                return float(max(a_left, b_left))
            return (max(a_left, b_left) + min(a_right, b_right)) / 2.0
        elif a_left > b_right:
            hi = i - 1
        else:
            lo = i + 1
    return 0.0`,
    javascript: `function findMedianSortedArrays(nums1, nums2) {
  if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
  const m = nums1.length, n = nums2.length;
  const half = Math.floor((m + n + 1) / 2);
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1;
    const j = half - i;
    const aL = i > 0 ? nums1[i - 1] : -Infinity;
    const aR = i < m ? nums1[i] : Infinity;
    const bL = j > 0 ? nums2[j - 1] : -Infinity;
    const bR = j < n ? nums2[j] : Infinity;
    if (aL <= bR && bL <= aR) {
      if ((m + n) % 2 === 1) return Math.max(aL, bL);
      return (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
    }
    if (aL > bR) hi = i - 1;
    else lo = i + 1;
  }
  return 0;
}`,
    cpp: `double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
    if (nums1.size() > nums2.size()) return findMedianSortedArrays(nums2, nums1);
    int m = (int)nums1.size(), n = (int)nums2.size(), half = (m + n + 1) / 2;
    int lo = 0, hi = m;
    while (lo <= hi) {
        int i = lo + (hi - lo) / 2, j = half - i;
        int aL = i > 0 ? nums1[i - 1] : INT_MIN;
        int aR = i < m ? nums1[i] : INT_MAX;
        int bL = j > 0 ? nums2[j - 1] : INT_MIN;
        int bR = j < n ? nums2[j] : INT_MAX;
        if (aL <= bR && bL <= aR) {
            if ((m + n) % 2 == 1) return (double)max(aL, bL);
            return ((double)max(aL, bL) + min(aR, bR)) / 2.0;
        }
        if (aL > bR) hi = i - 1;
        else lo = i + 1;
    }
    return 0.0;
}`,
    java: `public double findMedianSortedArrays(int[] nums1, int[] nums2) {
    if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
    int m = nums1.length, n = nums2.length, half = (m + n + 1) / 2;
    int lo = 0, hi = m;
    while (lo <= hi) {
        int i = lo + (hi - lo) / 2, j = half - i;
        int aL = i > 0 ? nums1[i - 1] : Integer.MIN_VALUE;
        int aR = i < m ? nums1[i] : Integer.MAX_VALUE;
        int bL = j > 0 ? nums2[j - 1] : Integer.MIN_VALUE;
        int bR = j < n ? nums2[j] : Integer.MAX_VALUE;
        if (aL <= bR && bL <= aR) {
            if ((m + n) % 2 == 1) return Math.max(aL, bL);
            return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;
        }
        if (aL > bR) hi = i - 1;
        else lo = i + 1;
    }
    return 0.0;
}`,
  },
  'dsa-bs-13': {
    python: `def splitArray(nums, k):
    def can_split(limit):
        parts, cur = 1, 0
        for x in nums:
            if cur + x > limit:
                parts += 1
                cur = x
            else:
                cur += x
        return parts <= k

    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if can_split(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    javascript: `function splitArray(nums, k) {
  const canSplit = (limit) => {
    let parts = 1, cur = 0;
    for (const x of nums) {
      if (cur + x > limit) {
        parts++;
        cur = x;
      } else {
        cur += x;
      }
    }
    return parts <= k;
  };
  let lo = Math.max(...nums);
  let hi = nums.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (canSplit(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cpp: `int splitArray(vector<int>& nums, int k) {
    long long lo = *max_element(nums.begin(), nums.end());
    long long hi = accumulate(nums.begin(), nums.end(), 0LL);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        long long cur = 0;
        int parts = 1;
        for (int x : nums) {
            if (cur + x > mid) { parts++; cur = x; }
            else cur += x;
        }
        if (parts <= k) hi = mid;
        else lo = mid + 1;
    }
    return (int)lo;
}`,
    java: `public int splitArray(int[] nums, int k) {
    long lo = 0, hi = 0;
    for (int x : nums) { lo = Math.max(lo, x); hi += x; }
    while (lo < hi) {
        long mid = lo + (hi - lo) / 2, cur = 0;
        int parts = 1;
        for (int x : nums) {
            if (cur + x > mid) { parts++; cur = x; }
            else cur += x;
        }
        if (parts <= k) hi = mid;
        else lo = mid + 1;
    }
    return (int) lo;
}`,
  },
  'dsa-bs-14': {
    python: `def searchRotatedDup(nums, target):
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = (l + r) // 2
        if nums[mid] == target:
            return True
        if nums[l] == nums[mid] == nums[r]:
            l += 1
            r -= 1
        elif nums[l] <= nums[mid]:
            if nums[l] <= target < nums[mid]:
                r = mid - 1
            else:
                l = mid + 1
        else:
            if nums[mid] < target <= nums[r]:
                l = mid + 1
            else:
                r = mid - 1
    return False`,
    javascript: `function searchRotatedDup(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const mid = (l + r) >> 1;
    if (nums[mid] === target) return true;
    if (nums[l] === nums[mid] && nums[mid] === nums[r]) {
      l++;
      r--;
    } else if (nums[l] <= nums[mid]) {
      if (nums[l] <= target && target < nums[mid]) r = mid - 1;
      else l = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[r]) l = mid + 1;
      else r = mid - 1;
    }
  }
  return false;
}`,
    cpp: `bool searchRotatedDup(vector<int>& nums, int target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return true;
        if (nums[l] == nums[mid] && nums[mid] == nums[r]) {
            l++; r--;
        } else if (nums[l] <= nums[mid]) {
            if (nums[l] <= target && target < nums[mid]) r = mid - 1;
            else l = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[r]) l = mid + 1;
            else r = mid - 1;
        }
    }
    return false;
}`,
    java: `public boolean searchRotatedDup(int[] nums, int target) {
    int l = 0, r = nums.length - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return true;
        if (nums[l] == nums[mid] && nums[mid] == nums[r]) {
            l++; r--;
        } else if (nums[l] <= nums[mid]) {
            if (nums[l] <= target && target < nums[mid]) r = mid - 1;
            else l = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[r]) l = mid + 1;
            else r = mid - 1;
        }
    }
    return false;
}`,
  },
  'dsa-bs-15': {
    python: `def minDays(bloomDay, m, k):
    if m * k > len(bloomDay):
        return -1

    def feasible(day):
        bouquets = adj = 0
        for d in bloomDay:
            if d <= day:
                adj += 1
                if adj == k:
                    bouquets += 1
                    adj = 0
            else:
                adj = 0
        return bouquets >= m

    lo, hi = min(bloomDay), max(bloomDay)
    while lo < hi:
        mid = (lo + hi) // 2
        if feasible(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    javascript: `function minDays(bloomDay, m, k) {
  if (m * k > bloomDay.length) return -1;
  const feasible = (day) => {
    let bouquets = 0, adj = 0;
    for (const d of bloomDay) {
      if (d <= day) {
        if (++adj === k) {
          bouquets++;
          adj = 0;
        }
      } else {
        adj = 0;
      }
    }
    return bouquets >= m;
  };
  let lo = Math.min(...bloomDay), hi = Math.max(...bloomDay);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (feasible(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cpp: `int minDays(vector<int>& bloomDay, int m, int k) {
    if (1LL * m * k > (long long)bloomDay.size()) return -1;
    int lo = *min_element(bloomDay.begin(), bloomDay.end());
    int hi = *max_element(bloomDay.begin(), bloomDay.end());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2, bouquets = 0, adj = 0;
        for (int d : bloomDay) {
            if (d <= mid) {
                if (++adj == k) { bouquets++; adj = 0; }
            } else adj = 0;
        }
        if (bouquets >= m) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
    java: `public int minDays(int[] bloomDay, int m, int k) {
    if ((long) m * k > bloomDay.length) return -1;
    int lo = Integer.MAX_VALUE, hi = 0;
    for (int d : bloomDay) { lo = Math.min(lo, d); hi = Math.max(hi, d); }
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2, bouquets = 0, adj = 0;
        for (int d : bloomDay) {
            if (d <= mid) {
                if (++adj == k) { bouquets++; adj = 0; }
            } else adj = 0;
        }
        if (bouquets >= m) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
  },
  'dsa-bs-16': {
    python: `def searchInsert(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    javascript: `function searchInsert(nums, target) {
  let lo = 0, hi = nums.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] >= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cpp: `int searchInsert(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
    java: `public int searchInsert(int[] nums, int target) {
    int lo = 0, hi = nums.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
  },
  'dsa-bs-17': {
    python: `def searchMatrixII(matrix, target):
    if not matrix or not matrix[0]:
        return False
    r, c = 0, len(matrix[0]) - 1
    while r < len(matrix) and c >= 0:
        if matrix[r][c] == target:
            return True
        if matrix[r][c] > target:
            c -= 1
        else:
            r += 1
    return False`,
    javascript: `function searchMatrixII(matrix, target) {
  if (!matrix.length || !matrix[0].length) return false;
  let r = 0, c = matrix[0].length - 1;
  while (r < matrix.length && c >= 0) {
    if (matrix[r][c] === target) return true;
    if (matrix[r][c] > target) c--;
    else r++;
  }
  return false;
}`,
    cpp: `bool searchMatrixII(vector<vector<int>>& matrix, int target) {
    if (matrix.empty() || matrix[0].empty()) return false;
    int r = 0, c = (int)matrix[0].size() - 1;
    while (r < (int)matrix.size() && c >= 0) {
        if (matrix[r][c] == target) return true;
        if (matrix[r][c] > target) c--;
        else r++;
    }
    return false;
}`,
    java: `public boolean searchMatrixII(int[][] matrix, int target) {
    if (matrix.length == 0 || matrix[0].length == 0) return false;
    int r = 0, c = matrix[0].length - 1;
    while (r < matrix.length && c >= 0) {
        if (matrix[r][c] == target) return true;
        if (matrix[r][c] > target) c--;
        else r++;
    }
    return false;
}`,
  },
  'dsa-bs-18': {
    python: `def findClosestElements(arr, k, x):
    lo, hi = 0, len(arr) - k
    while lo < hi:
        mid = (lo + hi) // 2
        if x - arr[mid] > arr[mid + k] - x:
            lo = mid + 1
        else:
            hi = mid
    return arr[lo : lo + k]`,
    javascript: `function findClosestElements(arr, k, x) {
  let lo = 0, hi = arr.length - k;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (x - arr[mid] > arr[mid + k] - x) lo = mid + 1;
    else hi = mid;
  }
  return arr.slice(lo, lo + k);
}`,
    cpp: `vector<int> findClosestElements(vector<int>& arr, int k, int x) {
    int lo = 0, hi = (int)arr.size() - k;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (x - arr[mid] > arr[mid + k] - x) lo = mid + 1;
        else hi = mid;
    }
    return vector<int>(arr.begin() + lo, arr.begin() + lo + k);
}`,
    java: `public int[] findClosestElements(int[] arr, int k, int x) {
    int lo = 0, hi = arr.length - k;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (x - arr[mid] > arr[mid + k] - x) lo = mid + 1;
        else hi = mid;
    }
    return Arrays.copyOfRange(arr, lo, lo + k);
}`,
  },
  'dsa-bs-19': {
    python: `def successfulPairs(spells, potions, success):
    from bisect import bisect_left
    potions = sorted(potions)
    m = len(potions)
    res = []
    for sp in spells:
        need = (success + sp - 1) // sp
        idx = bisect_left(potions, need)
        res.append(m - idx)
    return res`,
    javascript: `function successfulPairs(spells, potions, success) {
  const sorted = [...potions].sort((a, b) => a - b);
  const m = sorted.length;
  return spells.map((sp) => {
    const need = Math.ceil(success / sp);
    let lo = 0, hi = m;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sorted[mid] >= need) hi = mid;
      else lo = mid + 1;
    }
    return m - lo;
  });
}`,
    cpp: `vector<int> successfulPairs(vector<int>& spells, vector<int>& potions, int success) {
    sort(potions.begin(), potions.end());
    int m = (int)potions.size();
    vector<int> res;
    res.reserve(spells.size());
    for (int sp : spells) {
        long long need = ((long long)success + sp - 1) / sp;
        auto it = lower_bound(potions.begin(), potions.end(), need);
        res.push_back((int)(potions.end() - it));
    }
    return res;
}`,
    java: `public int[] successfulPairs(int[] spells, int[] potions, int success) {
    Arrays.sort(potions);
    int n = spells.length, m = potions.length;
    int[] res = new int[n];
    for (int i = 0; i < n; i++) {
        long sp = spells[i];
        long need = (success + sp - 1) / sp;
        int lo = 0, hi = m;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (potions[mid] >= need) hi = mid;
            else lo = mid + 1;
        }
        res[i] = m - lo;
    }
    return res;
}`,
  },
  'dsa-bs-20': {
    python: `def allocatePages(pages, m):
    if m > len(pages):
        return -1

    def can_allocate(limit):
        students, cur = 1, 0
        for p in pages:
            if cur + p > limit:
                students += 1
                cur = p
            else:
                cur += p
        return students <= m

    lo, hi = max(pages), sum(pages)
    while lo < hi:
        mid = (lo + hi) // 2
        if can_allocate(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    javascript: `function allocatePages(pages, m) {
  if (m > pages.length) return -1;
  const canAllocate = (limit) => {
    let students = 1, cur = 0;
    for (const p of pages) {
      if (cur + p > limit) {
        students++;
        cur = p;
      } else {
        cur += p;
      }
    }
    return students <= m;
  };
  let lo = Math.max(...pages);
  let hi = pages.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (canAllocate(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cpp: `int allocatePages(vector<int>& pages, int m) {
    if (m > (int)pages.size()) return -1;
    long long lo = *max_element(pages.begin(), pages.end());
    long long hi = accumulate(pages.begin(), pages.end(), 0LL);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2, cur = 0;
        int students = 1;
        for (int p : pages) {
            if (cur + p > mid) { students++; cur = p; }
            else cur += p;
        }
        if (students <= m) hi = mid;
        else lo = mid + 1;
    }
    return (int)lo;
}`,
    java: `public int allocatePages(int[] pages, int m) {
    if (m > pages.length) return -1;
    long lo = 0, hi = 0;
    for (int p : pages) { lo = Math.max(lo, p); hi += p; }
    while (lo < hi) {
        long mid = lo + (hi - lo) / 2, cur = 0;
        int students = 1;
        for (int p : pages) {
            if (cur + p > mid) { students++; cur = p; }
            else cur += p;
        }
        if (students <= m) hi = mid;
        else lo = mid + 1;
    }
    return (int) lo;
}`,
  },
  'dsa-llq-14': {
    python: `def asteroidCollision(asteroids):
    stack = []
    for a in asteroids:
        alive = True
        while alive and a < 0 and stack and stack[-1] > 0:
            if stack[-1] < -a:
                stack.pop()
            elif stack[-1] == -a:
                stack.pop()
                alive = False
            else:
                alive = False
        if alive:
            stack.append(a)
    return stack`,
    javascript: `function asteroidCollision(asteroids) {
  const stack = [];
  for (const a of asteroids) {
    let alive = true;
    while (alive && a < 0 && stack.length > 0 && stack[stack.length - 1] > 0) {
      const top = stack[stack.length - 1];
      if (top < -a) stack.pop();
      else if (top === -a) {
        stack.pop();
        alive = false;
      } else {
        alive = false;
      }
    }
    if (alive) stack.push(a);
  }
  return stack;
}`,
    cpp: `vector<int> asteroidCollision(vector<int>& asteroids) {
    vector<int> st;
    for (int a : asteroids) {
        bool alive = true;
        while (alive && a < 0 && !st.empty() && st.back() > 0) {
            if (st.back() < -a) st.pop_back();
            else if (st.back() == -a) { st.pop_back(); alive = false; }
            else alive = false;
        }
        if (alive) st.push_back(a);
    }
    return st;
}`,
    java: `public int[] asteroidCollision(int[] asteroids) {
    int[] st = new int[asteroids.length];
    int top = 0;
    for (int a : asteroids) {
        boolean alive = true;
        while (alive && a < 0 && top > 0 && st[top - 1] > 0) {
            if (st[top - 1] < -a) top--;
            else if (st[top - 1] == -a) { top--; alive = false; }
            else alive = false;
        }
        if (alive) st[top++] = a;
    }
    return Arrays.copyOf(st, top);
}`,
  },
  'dsa-llq-15': {
    python: `def isPalindromeList(head):
    l, r = 0, len(head) - 1
    while l < r:
        if head[l] != head[r]:
            return False
        l += 1
        r -= 1
    return True`,
    javascript: `function isPalindromeList(head) {
  let l = 0, r = head.length - 1;
  while (l < r) {
    if (head[l++] !== head[r--]) return false;
  }
  return true;
}`,
    cpp: `bool isPalindromeList(vector<int>& head) {
    int l = 0, r = (int)head.size() - 1;
    while (l < r) {
        if (head[l++] != head[r--]) return false;
    }
    return true;
}`,
    java: `public boolean isPalindromeList(int[] head) {
    int l = 0, r = head.length - 1;
    while (l < r) {
        if (head[l++] != head[r--]) return false;
    }
    return true;
}`,
  },
  'dsa-llq-16': {
    python: `def nextGreaterElement(nums1, nums2):
    nxt = {}
    stack = []
    for x in nums2:
        while stack and stack[-1] < x:
            nxt[stack.pop()] = x
        stack.append(x)
    return [nxt.get(x, -1) for x in nums1]`,
    javascript: `function nextGreaterElement(nums1, nums2) {
  const nxt = new Map();
  const stack = [];
  for (const x of nums2) {
    while (stack.length > 0 && stack[stack.length - 1] < x) {
      nxt.set(stack.pop(), x);
    }
    stack.push(x);
  }
  return nums1.map((x) => nxt.get(x) ?? -1);
}`,
    cpp: `vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
    unordered_map<int, int> nxt;
    vector<int> st;
    for (int x : nums2) {
        while (!st.empty() && st.back() < x) {
            nxt[st.back()] = x;
            st.pop_back();
        }
        st.push_back(x);
    }
    vector<int> res(nums1.size());
    for (int i = 0; i < (int)nums1.size(); i++) {
        auto it = nxt.find(nums1[i]);
        res[i] = it != nxt.end() ? it->second : -1;
    }
    return res;
}`,
    java: `public int[] nextGreaterElement(int[] nums1, int[] nums2) {
    Map<Integer, Integer> nxt = new HashMap<>();
    Deque<Integer> st = new ArrayDeque<>();
    for (int x : nums2) {
        while (!st.isEmpty() && st.peek() < x) nxt.put(st.pop(), x);
        st.push(x);
    }
    int[] res = new int[nums1.length];
    for (int i = 0; i < nums1.length; i++) res[i] = nxt.getOrDefault(nums1[i], -1);
    return res;
}`,
  },
  'dsa-llq-17': {
    python: `def reorderList(head):
    res = []
    l, r = 0, len(head) - 1
    while l <= r:
        res.append(head[l])
        if l != r:
            res.append(head[r])
        l += 1
        r -= 1
    return res`,
    javascript: `function reorderList(head) {
  const res = [];
  let l = 0, r = head.length - 1;
  while (l <= r) {
    res.push(head[l]);
    if (l !== r) res.push(head[r]);
    l++;
    r--;
  }
  return res;
}`,
    cpp: `vector<int> reorderList(vector<int>& head) {
    vector<int> res;
    res.reserve(head.size());
    int l = 0, r = (int)head.size() - 1;
    while (l <= r) {
        res.push_back(head[l]);
        if (l != r) res.push_back(head[r]);
        l++; r--;
    }
    return res;
}`,
    java: `public int[] reorderList(int[] head) {
    int n = head.length;
    int[] res = new int[n];
    int l = 0, r = n - 1, idx = 0;
    while (l <= r) {
        res[idx++] = head[l];
        if (l != r) res[idx++] = head[r];
        l++; r--;
    }
    return res;
}`,
  },
  'dsa-llq-18': {
    python: `def addTwoNumbers(l1, l2):
    res = []
    i = j = carry = 0
    while i < len(l1) or j < len(l2) or carry:
        s = carry
        if i < len(l1):
            s += l1[i]
            i += 1
        if j < len(l2):
            s += l2[j]
            j += 1
        carry, digit = divmod(s, 10)
        res.append(digit)
    return res`,
    javascript: `function addTwoNumbers(l1, l2) {
  const res = [];
  let i = 0, j = 0, carry = 0;
  while (i < l1.length || j < l2.length || carry > 0) {
    let s = carry;
    if (i < l1.length) s += l1[i++];
    if (j < l2.length) s += l2[j++];
    carry = Math.floor(s / 10);
    res.push(s % 10);
  }
  return res;
}`,
    cpp: `vector<int> addTwoNumbers(vector<int>& l1, vector<int>& l2) {
    vector<int> res;
    int i = 0, j = 0, carry = 0;
    while (i < (int)l1.size() || j < (int)l2.size() || carry) {
        int s = carry + (i < (int)l1.size() ? l1[i++] : 0) + (j < (int)l2.size() ? l2[j++] : 0);
        carry = s / 10;
        res.push_back(s % 10);
    }
    return res;
}`,
    java: `public int[] addTwoNumbers(int[] l1, int[] l2) {
    List<Integer> res = new ArrayList<>();
    int i = 0, j = 0, carry = 0;
    while (i < l1.length || j < l2.length || carry != 0) {
        int s = carry + (i < l1.length ? l1[i++] : 0) + (j < l2.length ? l2[j++] : 0);
        carry = s / 10;
        res.add(s % 10);
    }
    int[] out = new int[res.size()];
    for (int k = 0; k < res.size(); k++) out[k] = res.get(k);
    return out;
}`,
  },
  'dsa-llq-19': {
    python: `def carFleet(target, position, speed):
    cars = sorted(zip(position, speed), reverse=True)
    fleets = 0
    slowest = 0.0
    for pos, spd in cars:
        eta = (target - pos) / spd
        if eta > slowest:
            fleets += 1
            slowest = eta
    return fleets`,
    javascript: `function carFleet(target, position, speed) {
  const cars = position.map((p, i) => [p, speed[i]]).sort((a, b) => b[0] - a[0]);
  let fleets = 0;
  let slowest = 0;
  for (const [pos, spd] of cars) {
    const eta = (target - pos) / spd;
    if (eta > slowest) {
      fleets++;
      slowest = eta;
    }
  }
  return fleets;
}`,
    cpp: `int carFleet(int target, vector<int>& position, vector<int>& speed) {
    int n = (int)position.size();
    vector<pair<int, int>> cars(n);
    for (int i = 0; i < n; i++) cars[i] = {position[i], speed[i]};
    sort(cars.rbegin(), cars.rend());
    int fleets = 0;
    double slowest = 0.0;
    for (auto& [pos, spd] : cars) {
        double eta = (double)(target - pos) / spd;
        if (eta > slowest) {
            fleets++;
            slowest = eta;
        }
    }
    return fleets;
}`,
    java: `public int carFleet(int target, int[] position, int[] speed) {
    int n = position.length;
    Integer[] order = new Integer[n];
    for (int i = 0; i < n; i++) order[i] = i;
    Arrays.sort(order, (a, b) -> Integer.compare(position[b], position[a]));
    int fleets = 0;
    double slowest = 0.0;
    for (int idx : order) {
        double eta = (double) (target - position[idx]) / speed[idx];
        if (eta > slowest) {
            fleets++;
            slowest = eta;
        }
    }
    return fleets;
}`,
  },
  'dsa-llq-20': {
    python: `def decodeString(s):
    stack = []
    cur = []
    num = 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == '[':
            stack.append((''.join(cur), num))
            cur = []
            num = 0
        elif ch == ']':
            prev, k = stack.pop()
            cur = [prev + ''.join(cur) * k]
        else:
            cur.append(ch)
    return ''.join(cur)`,
    javascript: `function decodeString(s) {
  const stack = [];
  let cur = '';
  let num = 0;
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') {
      num = num * 10 + Number(ch);
    } else if (ch === '[') {
      stack.push([cur, num]);
      cur = '';
      num = 0;
    } else if (ch === ']') {
      const [prev, k] = stack.pop();
      cur = prev + cur.repeat(k);
    } else {
      cur += ch;
    }
  }
  return cur;
}`,
    cpp: `string decodeString(string s) {
    vector<pair<string, int>> st;
    string cur;
    int num = 0;
    for (char ch : s) {
        if (isdigit(ch)) num = num * 10 + (ch - '0');
        else if (ch == '[') {
            st.push_back({cur, num});
            cur.clear();
            num = 0;
        } else if (ch == ']') {
            auto [prev, k] = st.back();
            st.pop_back();
            string expanded;
            expanded.reserve(prev.size() + cur.size() * k);
            expanded += prev;
            for (int i = 0; i < k; i++) expanded += cur;
            cur = move(expanded);
        } else {
            cur.push_back(ch);
        }
    }
    return cur;
}`,
    java: `public String decodeString(String s) {
    Deque<StringBuilder> strStack = new ArrayDeque<>();
    Deque<Integer> countStack = new ArrayDeque<>();
    StringBuilder cur = new StringBuilder();
    int num = 0;
    for (int i = 0; i < s.length(); i++) {
        char ch = s.charAt(i);
        if (Character.isDigit(ch)) {
            num = num * 10 + (ch - '0');
        } else if (ch == '[') {
            countStack.push(num);
            strStack.push(cur);
            cur = new StringBuilder();
            num = 0;
        } else if (ch == ']') {
            int k = countStack.pop();
            StringBuilder prev = strStack.pop();
            for (int j = 0; j < k; j++) prev.append(cur);
            cur = prev;
        } else {
            cur.append(ch);
        }
    }
    return cur.toString();
}`,
  },
  'dsa-rec-12': {
    python: `def findMazePaths(m):
    n = len(m)
    if n == 0 or m[0][0] == 0 or m[n - 1][n - 1] == 0:
        return []
    dirs = [(1, 0, 'D'), (0, -1, 'L'), (0, 1, 'R'), (-1, 0, 'U')]
    vis = [[False] * n for _ in range(n)]
    res = []

    def dfs(r, c, path):
        if r == n - 1 and c == n - 1:
            res.append(''.join(path))
            return
        vis[r][c] = True
        for dr, dc, ch in dirs:
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < n and not vis[nr][nc] and m[nr][nc] == 1:
                path.append(ch)
                dfs(nr, nc, path)
                path.pop()
        vis[r][c] = False

    dfs(0, 0, [])
    return res`,
    javascript: `function findMazePaths(m) {
  const n = m.length;
  if (n === 0 || m[0][0] === 0 || m[n - 1][n - 1] === 0) return [];
  const dirs = [[1, 0, 'D'], [0, -1, 'L'], [0, 1, 'R'], [-1, 0, 'U']];
  const vis = Array.from({ length: n }, () => new Uint8Array(n));
  const res = [];
  const path = [];
  const dfs = (r, c) => {
    if (r === n - 1 && c === n - 1) {
      res.push(path.join(''));
      return;
    }
    vis[r][c] = 1;
    for (const [dr, dc, ch] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc] && m[nr][nc] === 1) {
        path.push(ch);
        dfs(nr, nc);
        path.pop();
      }
    }
    vis[r][c] = 0;
  };
  dfs(0, 0);
  return res;
}`,
    cpp: `vector<string> findMazePaths(vector<vector<int>>& m) {
    int n = (int)m.size();
    vector<string> res;
    if (n == 0 || m[0][0] == 0 || m[n - 1][n - 1] == 0) return res;
    const int dr[4] = {1, 0, 0, -1}, dc[4] = {0, -1, 1, 0};
    const char dcCh[4] = {'D', 'L', 'R', 'U'};
    string path;
    auto dfs = [&](auto&& self, int r, int c) -> void {
        if (r == n - 1 && c == n - 1) { res.push_back(path); return; }
        m[r][c] = 0;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && m[nr][nc] == 1) {
                path.push_back(dcCh[k]);
                self(self, nr, nc);
                path.pop_back();
            }
        }
        m[r][c] = 1;
    };
    dfs(dfs, 0, 0);
    return res;
}`,
    java: `public List<String> findMazePaths(int[][] m) {
    List<String> res = new ArrayList<>();
    int n = m.length;
    if (n == 0 || m[0][0] == 0 || m[n - 1][n - 1] == 0) return res;
    dfsMaze(m, 0, 0, new StringBuilder(), res);
    return res;
}
private void dfsMaze(int[][] m, int r, int c, StringBuilder sb, List<String> res) {
    int n = m.length;
    if (r == n - 1 && c == n - 1) { res.add(sb.toString()); return; }
    m[r][c] = 0;
    int[] dr = {1, 0, 0, -1}, dc = {0, -1, 1, 0};
    char[] dir = {'D', 'L', 'R', 'U'};
    for (int k = 0; k < 4; k++) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && m[nr][nc] == 1) {
            sb.append(dir[k]);
            dfsMaze(m, nr, nc, sb, res);
            sb.deleteCharAt(sb.length() - 1);
        }
    }
    m[r][c] = 1;
}`,
  },
  'dsa-rec-13': {
    python: `def permuteUnique(nums):
    nums = sorted(nums)
    n = len(nums)
    used = [False] * n
    res = []
    cur = []

    def dfs():
        if len(cur) == n:
            res.append(cur[:])
            return
        for i in range(n):
            if used[i] or (i > 0 and nums[i] == nums[i - 1] and not used[i - 1]):
                continue
            used[i] = True
            cur.append(nums[i])
            dfs()
            cur.pop()
            used[i] = False

    dfs()
    return res`,
    javascript: `function permuteUnique(nums) {
  const arr = [...nums].sort((a, b) => a - b);
  const used = new Uint8Array(arr.length);
  const res = [];
  const cur = [];
  const dfs = () => {
    if (cur.length === arr.length) {
      res.push([...cur]);
      return;
    }
    for (let i = 0; i < arr.length; i++) {
      if (used[i] || (i > 0 && arr[i] === arr[i - 1] && !used[i - 1])) continue;
      used[i] = 1;
      cur.push(arr[i]);
      dfs();
      cur.pop();
      used[i] = 0;
    }
  };
  dfs();
  return res;
}`,
    cpp: `vector<vector<int>> permuteUnique(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    int n = (int)nums.size();
    vector<bool> used(n, false);
    vector<vector<int>> res;
    vector<int> cur;
    auto dfs = [&](auto&& self) -> void {
        if ((int)cur.size() == n) { res.push_back(cur); return; }
        for (int i = 0; i < n; i++) {
            if (used[i] || (i > 0 && nums[i] == nums[i - 1] && !used[i - 1])) continue;
            used[i] = true;
            cur.push_back(nums[i]);
            self(self);
            cur.pop_back();
            used[i] = false;
        }
    };
    dfs(dfs);
    return res;
}`,
    java: `public List<List<Integer>> permuteUnique(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    dfsPermUnique(nums, new boolean[nums.length], new ArrayList<>(), res);
    return res;
}
private void dfsPermUnique(int[] nums, boolean[] used, List<Integer> cur, List<List<Integer>> res) {
    if (cur.size() == nums.length) { res.add(new ArrayList<>(cur)); return; }
    for (int i = 0; i < nums.length; i++) {
        if (used[i] || (i > 0 && nums[i] == nums[i - 1] && !used[i - 1])) continue;
        used[i] = true;
        cur.add(nums[i]);
        dfsPermUnique(nums, used, cur, res);
        cur.remove(cur.size() - 1);
        used[i] = false;
    }
}`,
  },
  'dsa-rec-14': {
    python: `def restoreIpAddresses(s):
    n = len(s)
    res = []
    parts = []

    def dfs(idx):
        rem_parts = 4 - len(parts)
        rem_chars = n - idx
        if rem_chars < rem_parts or rem_chars > rem_parts * 3:
            return
        if len(parts) == 4:
            res.append('.'.join(parts))
            return
        for length in range(1, min(4, n - idx + 1)):
            seg = s[idx : idx + length]
            if (length > 1 and seg[0] == '0') or int(seg) > 255:
                continue
            parts.append(seg)
            dfs(idx + length)
            parts.pop()

    dfs(0)
    return res`,
    javascript: `function restoreIpAddresses(s) {
  const res = [];
  const parts = [];
  const dfs = (idx) => {
    const remParts = 4 - parts.length;
    const remChars = s.length - idx;
    if (remChars < remParts || remChars > remParts * 3) return;
    if (parts.length === 4) {
      res.push(parts.join('.'));
      return;
    }
    for (let len = 1; len <= 3 && idx + len <= s.length; len++) {
      const seg = s.slice(idx, idx + len);
      if ((len > 1 && seg[0] === '0') || Number(seg) > 255) continue;
      parts.push(seg);
      dfs(idx + len);
      parts.pop();
    }
  };
  dfs(0);
  return res;
}`,
    cpp: `vector<string> restoreIpAddresses(string s) {
    vector<string> res, parts;
    int n = (int)s.size();
    auto dfs = [&](auto&& self, int idx) -> void {
        int remP = 4 - (int)parts.size(), remC = n - idx;
        if (remC < remP || remC > remP * 3) return;
        if (parts.size() == 4) {
            res.push_back(parts[0] + "." + parts[1] + "." + parts[2] + "." + parts[3]);
            return;
        }
        for (int len = 1; len <= 3 && idx + len <= n; len++) {
            string seg = s.substr(idx, len);
            if ((len > 1 && seg[0] == '0') || stoi(seg) > 255) continue;
            parts.push_back(seg);
            self(self, idx + len);
            parts.pop_back();
        }
    };
    dfs(dfs, 0);
    return res;
}`,
    java: `public List<String> restoreIpAddresses(String s) {
    List<String> res = new ArrayList<>();
    dfsIp(s, 0, new ArrayList<>(), res);
    return res;
}
private void dfsIp(String s, int idx, List<String> parts, List<String> res) {
    int remP = 4 - parts.size(), remC = s.length() - idx;
    if (remC < remP || remC > remP * 3) return;
    if (parts.size() == 4) { res.add(String.join(".", parts)); return; }
    for (int len = 1; len <= 3 && idx + len <= s.length(); len++) {
        String seg = s.substring(idx, idx + len);
        if ((len > 1 && seg.charAt(0) == '0') || Integer.parseInt(seg) > 255) continue;
        parts.add(seg);
        dfsIp(s, idx + len, parts, res);
        parts.remove(parts.size() - 1);
    }
}`,
  },
  'dsa-rec-15': {
    python: `def addOperators(num, target):
    res = []
    n = len(num)

    def dfs(idx, expr, val, prev):
        if idx == n:
            if val == target:
                res.append(expr)
            return
        for j in range(idx + 1, n + 1):
            if j > idx + 1 and num[idx] == '0':
                break
            part = num[idx:j]
            cur = int(part)
            if idx == 0:
                dfs(j, part, cur, cur)
            else:
                dfs(j, expr + '*' + part, val - prev + prev * cur, prev * cur)
                dfs(j, expr + '+' + part, val + cur, cur)
                dfs(j, expr + '-' + part, val - cur, -cur)

    dfs(0, '', 0, 0)
    return sorted(res)`,
    javascript: `function addOperators(num, target) {
  const res = [];
  const dfs = (idx, expr, val, prev) => {
    if (idx === num.length) {
      if (val === target) res.push(expr);
      return;
    }
    for (let j = idx + 1; j <= num.length; j++) {
      if (j > idx + 1 && num[idx] === '0') break;
      const part = num.slice(idx, j);
      const cur = Number(part);
      if (idx === 0) {
        dfs(j, part, cur, cur);
      } else {
        dfs(j, expr + '*' + part, val - prev + prev * cur, prev * cur);
        dfs(j, expr + '+' + part, val + cur, cur);
        dfs(j, expr + '-' + part, val - cur, -cur);
      }
    }
  };
  dfs(0, '', 0, 0);
  return res.sort();
}`,
    cpp: `vector<string> addOperators(string num, int target) {
    vector<string> res;
    int n = (int)num.size();
    auto dfs = [&](auto&& self, int idx, string expr, long long val, long long prev) -> void {
        if (idx == n) {
            if (val == target) res.push_back(expr);
            return;
        }
        for (int j = idx + 1; j <= n; j++) {
            if (j > idx + 1 && num[idx] == '0') break;
            string part = num.substr(idx, j - idx);
            long long cur = stoll(part);
            if (idx == 0) self(self, j, part, cur, cur);
            else {
                self(self, j, expr + "*" + part, val - prev + prev * cur, prev * cur);
                self(self, j, expr + "+" + part, val + cur, cur);
                self(self, j, expr + "-" + part, val - cur, -cur);
            }
        }
    };
    dfs(dfs, 0, "", 0, 0);
    sort(res.begin(), res.end());
    return res;
}`,
    java: `public List<String> addOperators(String num, int target) {
    List<String> res = new ArrayList<>();
    dfsAddOps(num, target, 0, "", 0L, 0L, res);
    Collections.sort(res);
    return res;
}
private void dfsAddOps(String num, int target, int idx, String expr, long val, long prev, List<String> res) {
    if (idx == num.length()) {
        if (val == target) res.add(expr);
        return;
    }
    for (int j = idx + 1; j <= num.length(); j++) {
        if (j > idx + 1 && num.charAt(idx) == '0') break;
        String part = num.substring(idx, j);
        long cur = Long.parseLong(part);
        if (idx == 0) dfsAddOps(num, target, j, part, cur, cur, res);
        else {
            dfsAddOps(num, target, j, expr + "*" + part, val - prev + prev * cur, prev * cur, res);
            dfsAddOps(num, target, j, expr + "+" + part, val + cur, cur, res);
            dfsAddOps(num, target, j, expr + "-" + part, val - cur, -cur, res);
        }
    }
}`,
  },
  'dsa-rec-16': {
    python: `def combinationSum3(k, n):
    res = []
    cur = []

    def dfs(start, rem):
        if len(cur) == k:
            if rem == 0:
                res.append(cur[:])
            return
        for d in range(start, 10):
            if d > rem:
                break
            cur.append(d)
            dfs(d + 1, rem - d)
            cur.pop()

    dfs(1, n)
    return res`,
    javascript: `function combinationSum3(k, n) {
  const res = [];
  const cur = [];
  const dfs = (start, rem) => {
    if (cur.length === k) {
      if (rem === 0) res.push([...cur]);
      return;
    }
    for (let d = start; d <= 9 && d <= rem; d++) {
      cur.push(d);
      dfs(d + 1, rem - d);
      cur.pop();
    }
  };
  dfs(1, n);
  return res;
}`,
    cpp: `vector<vector<int>> combinationSum3(int k, int n) {
    vector<vector<int>> res;
    vector<int> cur;
    auto dfs = [&](auto&& self, int start, int rem) -> void {
        if ((int)cur.size() == k) {
            if (rem == 0) res.push_back(cur);
            return;
        }
        for (int d = start; d <= 9 && d <= rem; d++) {
            cur.push_back(d);
            self(self, d + 1, rem - d);
            cur.pop_back();
        }
    };
    dfs(dfs, 1, n);
    return res;
}`,
    java: `public int[][] combinationSum3(int k, int n) {
    List<int[]> res = new ArrayList<>();
    dfsComb3(1, k, n, new ArrayList<>(), res);
    return res.toArray(new int[res.size()][]);
}
private void dfsComb3(int start, int k, int rem, List<Integer> cur, List<int[]> res) {
    if (cur.size() == k) {
        if (rem == 0) res.add(cur.stream().mapToInt(Integer::intValue).toArray());
        return;
    }
    for (int d = start; d <= 9 && d <= rem; d++) {
        cur.add(d);
        dfsComb3(d + 1, k, rem - d, cur, res);
        cur.remove(cur.size() - 1);
    }
}`,
  },
  'dsa-rec-17': {
    python: `def findTargetSumWays(nums, target):
    total = sum(nums)
    if abs(target) > total or (total + target) % 2 != 0:
        return 0
    pos = (total + target) // 2
    dp = [0] * (pos + 1)
    dp[0] = 1
    for x in nums:
        for s in range(pos, x - 1, -1):
            dp[s] += dp[s - x]
    return dp[pos]`,
    javascript: `function findTargetSumWays(nums, target) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (Math.abs(target) > total || (total + target) % 2 !== 0) return 0;
  const pos = (total + target) >> 1;
  const dp = new Array(pos + 1).fill(0);
  dp[0] = 1;
  for (const x of nums) {
    for (let s = pos; s >= x; s--) {
      dp[s] += dp[s - x];
    }
  }
  return dp[pos];
}`,
    cpp: `int findTargetSumWays(vector<int>& nums, int target) {
    int total = accumulate(nums.begin(), nums.end(), 0);
    if (abs(target) > total || (total + target) % 2 != 0) return 0;
    int pos = (total + target) / 2;
    vector<int> dp(pos + 1, 0);
    dp[0] = 1;
    for (int x : nums) {
        for (int s = pos; s >= x; s--) dp[s] += dp[s - x];
    }
    return dp[pos];
}`,
    java: `public int findTargetSumWays(int[] nums, int target) {
    int total = 0;
    for (int x : nums) total += x;
    if (Math.abs(target) > total || (total + target) % 2 != 0) return 0;
    int pos = (total + target) / 2;
    int[] dp = new int[pos + 1];
    dp[0] = 1;
    for (int x : nums) {
        for (int s = pos; s >= x; s--) dp[s] += dp[s - x];
    }
    return dp[pos];
}`,
  },
  'dsa-rec-18': {
    python: `def canPartitionKSubsets(nums, k):
    total = sum(nums)
    if total % k != 0:
        return False
    target = total // k
    arr = sorted(nums, reverse=True)
    if arr[0] > target:
        return False
    buckets = [0] * k

    def dfs(idx):
        if idx == len(arr):
            return True
        val = arr[idx]
        seen = set()
        for b in range(k):
            if buckets[b] + val > target or buckets[b] in seen:
                continue
            seen.add(buckets[b])
            buckets[b] += val
            if dfs(idx + 1):
                return True
            buckets[b] -= val
            if buckets[b] == 0:
                break
        return False

    return dfs(0)`,
    javascript: `function canPartitionKSubsets(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const arr = [...nums].sort((a, b) => b - a);
  if (arr[0] > target) return false;
  const buckets = new Array(k).fill(0);
  const dfs = (idx) => {
    if (idx === arr.length) return true;
    const val = arr[idx];
    const seen = new Set();
    for (let b = 0; b < k; b++) {
      if (buckets[b] + val > target || seen.has(buckets[b])) continue;
      seen.add(buckets[b]);
      buckets[b] += val;
      if (dfs(idx + 1)) return true;
      buckets[b] -= val;
      if (buckets[b] === 0) break;
    }
    return false;
  };
  return dfs(0);
}`,
    cpp: `bool canPartitionKSubsets(vector<int>& nums, int k) {
    int total = accumulate(nums.begin(), nums.end(), 0);
    if (total % k != 0) return false;
    int target = total / k;
    sort(nums.rbegin(), nums.rend());
    if (nums[0] > target) return false;
    vector<int> buckets(k, 0);
    auto dfs = [&](auto&& self, int idx) -> bool {
        if (idx == (int)nums.size()) return true;
        int val = nums[idx];
        for (int b = 0; b < k; b++) {
            if (buckets[b] + val > target) continue;
            bool dup = false;
            for (int p = 0; p < b; p++) if (buckets[p] == buckets[b]) { dup = true; break; }
            if (dup) continue;
            buckets[b] += val;
            if (self(self, idx + 1)) return true;
            buckets[b] -= val;
            if (buckets[b] == 0) break;
        }
        return false;
    };
    return dfs(dfs, 0);
}`,
    java: `public boolean canPartitionKSubsets(int[] nums, int k) {
    int total = 0;
    for (int x : nums) total += x;
    if (total % k != 0) return false;
    Arrays.sort(nums);
    for (int l = 0, r = nums.length - 1; l < r; l++, r--) {
        int tmp = nums[l]; nums[l] = nums[r]; nums[r] = tmp;
    }
    int target = total / k;
    if (nums[0] > target) return false;
    return dfsKSubsets(nums, 0, new int[k], target);
}
private boolean dfsKSubsets(int[] nums, int idx, int[] buckets, int target) {
    if (idx == nums.length) return true;
    int val = nums[idx];
    for (int b = 0; b < buckets.length; b++) {
        if (buckets[b] + val > target) continue;
        boolean dup = false;
        for (int p = 0; p < b; p++) if (buckets[p] == buckets[b]) { dup = true; break; }
        if (dup) continue;
        buckets[b] += val;
        if (dfsKSubsets(nums, idx + 1, buckets, target)) return true;
        buckets[b] -= val;
        if (buckets[b] == 0) break;
    }
    return false;
}`,
  },
  'dsa-rec-19': {
    python: `def solveSudoku(board):
    grid = [row[:] for row in board]
    rows = [0] * 9
    cols = [0] * 9
    boxes = [0] * 9
    empties = []
    for r in range(9):
        for c in range(9):
            v = grid[r][c]
            if v == 0:
                empties.append((r, c))
            else:
                bit = 1 << v
                rows[r] |= bit
                cols[c] |= bit
                boxes[(r // 3) * 3 + (c // 3)] |= bit

    def dfs(pos):
        if pos == len(empties):
            return True
        r, c = empties[pos]
        b = (r // 3) * 3 + (c // 3)
        used = rows[r] | cols[c] | boxes[b]
        for d in range(1, 10):
            bit = 1 << d
            if not (used & bit):
                rows[r] |= bit
                cols[c] |= bit
                boxes[b] |= bit
                grid[r][c] = d
                if dfs(pos + 1):
                    return True
                rows[r] ^= bit
                cols[c] ^= bit
                boxes[b] ^= bit
                grid[r][c] = 0
        return False

    dfs(0)
    return grid`,
    javascript: `function solveSudoku(board) {
  const grid = board.map((row) => [...row]);
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  const empties = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = grid[r][c];
      if (v === 0) empties.push([r, c]);
      else {
        const bit = 1 << v;
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[Math.floor(r / 3) * 3 + Math.floor(c / 3)] |= bit;
      }
    }
  }
  const dfs = (pos) => {
    if (pos === empties.length) return true;
    const [r, c] = empties[pos];
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const used = rows[r] | cols[c] | boxes[b];
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << d;
      if ((used & bit) === 0) {
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;
        grid[r][c] = d;
        if (dfs(pos + 1)) return true;
        rows[r] ^= bit;
        cols[c] ^= bit;
        boxes[b] ^= bit;
        grid[r][c] = 0;
      }
    }
    return false;
  };
  dfs(0);
  return grid;
}`,
    cpp: `vector<vector<int>> solveSudoku(vector<vector<int>>& board) {
    int rows[9] = {0}, cols[9] = {0}, boxes[9] = {0};
    vector<pair<int, int>> empties;
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            int v = board[r][c];
            if (v == 0) empties.push_back({r, c});
            else {
                int bit = 1 << v;
                rows[r] |= bit; cols[c] |= bit; boxes[(r / 3) * 3 + (c / 3)] |= bit;
            }
        }
    }
    auto dfs = [&](auto&& self, int pos) -> bool {
        if (pos == (int)empties.size()) return true;
        auto [r, c] = empties[pos];
        int b = (r / 3) * 3 + (c / 3);
        int used = rows[r] | cols[c] | boxes[b];
        for (int d = 1; d <= 9; d++) {
            int bit = 1 << d;
            if ((used & bit) == 0) {
                rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
                board[r][c] = d;
                if (self(self, pos + 1)) return true;
                rows[r] ^= bit; cols[c] ^= bit; boxes[b] ^= bit;
                board[r][c] = 0;
            }
        }
        return false;
    };
    dfs(dfs, 0);
    return board;
}`,
    java: `public int[][] solveSudoku(int[][] board) {
    int[] rows = new int[9], cols = new int[9], boxes = new int[9];
    List<int[]> empties = new ArrayList<>();
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            int v = board[r][c];
            if (v == 0) empties.add(new int[]{r, c});
            else {
                int bit = 1 << v;
                rows[r] |= bit; cols[c] |= bit; boxes[(r / 3) * 3 + (c / 3)] |= bit;
            }
        }
    }
    dfsSudoku(board, empties, 0, rows, cols, boxes);
    return board;
}
private boolean dfsSudoku(int[][] board, List<int[]> empties, int pos, int[] rows, int[] cols, int[] boxes) {
    if (pos == empties.size()) return true;
    int r = empties.get(pos)[0], c = empties.get(pos)[1], b = (r / 3) * 3 + (c / 3);
    int used = rows[r] | cols[c] | boxes[b];
    for (int d = 1; d <= 9; d++) {
        int bit = 1 << d;
        if ((used & bit) == 0) {
            rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
            board[r][c] = d;
            if (dfsSudoku(board, empties, pos + 1, rows, cols, boxes)) return true;
            rows[r] ^= bit; cols[c] ^= bit; boxes[b] ^= bit;
            board[r][c] = 0;
        }
    }
    return false;
}`,
  },
  'dsa-rec-20': {
    python: `def letterCasePermutation(s):
    res = []
    buf = list(s)

    def dfs(idx):
        if idx == len(buf):
            res.append(''.join(buf))
            return
        ch = buf[idx]
        if ch.isalpha():
            buf[idx] = ch.lower()
            dfs(idx + 1)
            buf[idx] = ch.upper()
            dfs(idx + 1)
        else:
            dfs(idx + 1)

    dfs(0)
    return res`,
    javascript: `function letterCasePermutation(s) {
  const res = [];
  const buf = s.split('');
  const dfs = (idx) => {
    if (idx === buf.length) {
      res.push(buf.join(''));
      return;
    }
    const ch = buf[idx];
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      buf[idx] = ch.toLowerCase();
      dfs(idx + 1);
      buf[idx] = ch.toUpperCase();
      dfs(idx + 1);
    } else {
      dfs(idx + 1);
    }
  };
  dfs(0);
  return res;
}`,
    cpp: `vector<string> letterCasePermutation(string s) {
    vector<string> res;
    auto dfs = [&](auto&& self, int idx) -> void {
        if (idx == (int)s.size()) { res.push_back(s); return; }
        if (isalpha((unsigned char)s[idx])) {
            s[idx] = (char)tolower((unsigned char)s[idx]);
            self(self, idx + 1);
            s[idx] = (char)toupper((unsigned char)s[idx]);
            self(self, idx + 1);
        } else {
            self(self, idx + 1);
        }
    };
    dfs(dfs, 0);
    return res;
}`,
    java: `public String[] letterCasePermutation(String s) {
    List<String> res = new ArrayList<>();
    dfsLetterCase(s.toCharArray(), 0, res);
    return res.toArray(new String[0]);
}
private void dfsLetterCase(char[] buf, int idx, List<String> res) {
    if (idx == buf.length) { res.add(new String(buf)); return; }
    if (Character.isLetter(buf[idx])) {
        buf[idx] = Character.toLowerCase(buf[idx]);
        dfsLetterCase(buf, idx + 1, res);
        buf[idx] = Character.toUpperCase(buf[idx]);
        dfsLetterCase(buf, idx + 1, res);
    } else {
        dfsLetterCase(buf, idx + 1, res);
    }
}`,
  },
  'dsa-tree-13': {
    python: `def zigzagLevelOrder(tree):
    if not tree or tree[0] is None:
        return []
    from collections import deque
    n = len(tree)
    children = {}
    q = deque([0])
    ptr = 1
    while q and ptr < n:
        node = q.popleft()
        l = ptr if ptr < n and tree[ptr] is not None else -1
        ptr += 1
        r = ptr if ptr < n and tree[ptr] is not None else -1
        ptr += 1
        children[node] = (l, r)
        if l != -1:
            q.append(l)
        if r != -1:
            q.append(r)

    res = []
    bfs = deque([0])
    ltr = True
    while bfs:
        sz = len(bfs)
        row = [0] * sz
        for i in range(sz):
            u = bfs.popleft()
            row[i if ltr else sz - 1 - i] = tree[u]
            l, r = children.get(u, (-1, -1))
            if l != -1:
                bfs.append(l)
            if r != -1:
                bfs.append(r)
        res.append(row)
        ltr = not ltr
    return res`,
    javascript: `function zigzagLevelOrder(tree) {
  if (!tree || tree.length === 0 || tree[0] === null) return [];
  const children = new Map();
  const buildQ = [0];
  let ptr = 1;
  while (buildQ.length > 0 && ptr < tree.length) {
    const u = buildQ.shift();
    const l = ptr < tree.length && tree[ptr] !== null ? ptr : -1;
    ptr++;
    const r = ptr < tree.length && tree[ptr] !== null ? ptr : -1;
    ptr++;
    children.set(u, [l, r]);
    if (l !== -1) buildQ.push(l);
    if (r !== -1) buildQ.push(r);
  }
  const res = [];
  let level = [0];
  let ltr = true;
  while (level.length > 0) {
    const row = new Array(level.length);
    const next = [];
    for (let i = 0; i < level.length; i++) {
      const u = level[i];
      row[ltr ? i : level.length - 1 - i] = tree[u];
      const [l, r] = children.get(u) ?? [-1, -1];
      if (l !== -1) next.push(l);
      if (r !== -1) next.push(r);
    }
    res.push(row);
    level = next;
    ltr = !ltr;
  }
  return res;
}`,
    cpp: `vector<vector<int>> zigzagLevelOrder(vector<optional<int>>& tree) {
    vector<vector<int>> res;
    if (tree.empty() || !tree[0].has_value()) return res;
    int n = (int)tree.size();
    vector<int> leftC(n, -1), rightC(n, -1);
    queue<int> bq; bq.push(0);
    int ptr = 1;
    while (!bq.empty() && ptr < n) {
        int u = bq.front(); bq.pop();
        if (ptr < n && tree[ptr].has_value()) { leftC[u] = ptr; bq.push(ptr); }
        ptr++;
        if (ptr < n && tree[ptr].has_value()) { rightC[u] = ptr; bq.push(ptr); }
        ptr++;
    }
    queue<int> q; q.push(0);
    bool ltr = true;
    while (!q.empty()) {
        int sz = (int)q.size();
        vector<int> row(sz);
        for (int i = 0; i < sz; i++) {
            int u = q.front(); q.pop();
            row[ltr ? i : sz - 1 - i] = tree[u].value();
            if (leftC[u] != -1) q.push(leftC[u]);
            if (rightC[u] != -1) q.push(rightC[u]);
        }
        res.push_back(move(row));
        ltr = !ltr;
    }
    return res;
}`,
    java: `public List<List<Integer>> zigzagLevelOrder(Integer[] tree) {
    List<List<Integer>> res = new ArrayList<>();
    if (tree == null || tree.length == 0 || tree[0] == null) return res;
    int n = tree.length;
    int[] leftC = new int[n], rightC = new int[n];
    Arrays.fill(leftC, -1); Arrays.fill(rightC, -1);
    Deque<Integer> bq = new ArrayDeque<>(); bq.add(0);
    int ptr = 1;
    while (!bq.isEmpty() && ptr < n) {
        int u = bq.poll();
        if (ptr < n && tree[ptr] != null) { leftC[u] = ptr; bq.add(ptr); }
        ptr++;
        if (ptr < n && tree[ptr] != null) { rightC[u] = ptr; bq.add(ptr); }
        ptr++;
    }
    Deque<Integer> q = new ArrayDeque<>(); q.add(0);
    boolean ltr = true;
    while (!q.isEmpty()) {
        int sz = q.size();
        Integer[] row = new Integer[sz];
        for (int i = 0; i < sz; i++) {
            int u = q.poll();
            row[ltr ? i : sz - 1 - i] = tree[u];
            if (leftC[u] != -1) q.add(leftC[u]);
            if (rightC[u] != -1) q.add(rightC[u]);
        }
        res.add(Arrays.asList(row));
        ltr = !ltr;
    }
    return res;
}`,
  },
  'dsa-tree-15': {
    python: `def isSubtree(root, subRoot):
    from collections import deque

    def parse(arr):
        if not arr or arr[0] is None:
            return None
        ch = {}
        q = deque([0])
        ptr = 1
        while q and ptr < len(arr):
            u = q.popleft()
            l = ptr if ptr < len(arr) and arr[ptr] is not None else -1
            ptr += 1
            r = ptr if ptr < len(arr) and arr[ptr] is not None else -1
            ptr += 1
            ch[u] = (l, r)
            if l != -1:
                q.append(l)
            if r != -1:
                q.append(r)

        def serialize(u):
            if u == -1:
                return '#'
            l, r = ch.get(u, (-1, -1))
            return f'({arr[u]},{serialize(l)},{serialize(r)})'

        return serialize(0)

    s_root = parse(root)
    s_sub = parse(subRoot)
    if s_sub is None:
        return True
    return s_root is not None and s_sub in s_root`,
    javascript: `function isSubtree(root, subRoot) {
  const serializeTree = (arr) => {
    if (!arr || arr.length === 0 || arr[0] === null) return '';
    const ch = new Map();
    const q = [0];
    let ptr = 1;
    while (q.length > 0 && ptr < arr.length) {
      const u = q.shift();
      const l = ptr < arr.length && arr[ptr] !== null ? ptr : -1;
      ptr++;
      const r = ptr < arr.length && arr[ptr] !== null ? ptr : -1;
      ptr++;
      ch.set(u, [l, r]);
      if (l !== -1) q.push(l);
      if (r !== -1) q.push(r);
    }
    const build = (u) => {
      if (u === -1) return '#';
      const [l, r] = ch.get(u) ?? [-1, -1];
      return '(' + arr[u] + ',' + build(l) + ',' + build(r) + ')';
    };
    return build(0);
  };
  const sSub = serializeTree(subRoot);
  if (!sSub) return true;
  return serializeTree(root).includes(sSub);
}`,
    cpp: `bool isSubtree(vector<optional<int>>& root, vector<optional<int>>& subRoot) {
    auto serializeTree = [](const vector<optional<int>>& arr) -> string {
        if (arr.empty() || !arr[0].has_value()) return "";
        int n = (int)arr.size();
        vector<int> lc(n, -1), rc(n, -1);
        queue<int> q; q.push(0);
        int ptr = 1;
        while (!q.empty() && ptr < n) {
            int u = q.front(); q.pop();
            if (ptr < n && arr[ptr].has_value()) { lc[u] = ptr; q.push(ptr); }
            ptr++;
            if (ptr < n && arr[ptr].has_value()) { rc[u] = ptr; q.push(ptr); }
            ptr++;
        }
        auto build = [&](auto&& self, int u) -> string {
            if (u == -1) return "#";
            return "(" + to_string(arr[u].value()) + "," + self(self, lc[u]) + "," + self(self, rc[u]) + ")";
        };
        return build(build, 0);
    };
    string sSub = serializeTree(subRoot);
    if (sSub.empty()) return true;
    return serializeTree(root).find(sSub) != string::npos;
}`,
    java: `public boolean isSubtree(Integer[] root, Integer[] subRoot) {
    String sSub = serializeSparseTree(subRoot);
    if (sSub.isEmpty()) return true;
    return serializeSparseTree(root).contains(sSub);
}
private String serializeSparseTree(Integer[] arr) {
    if (arr == null || arr.length == 0 || arr[0] == null) return "";
    int n = arr.length;
    int[] lc = new int[n], rc = new int[n];
    Arrays.fill(lc, -1); Arrays.fill(rc, -1);
    Deque<Integer> q = new ArrayDeque<>(); q.add(0);
    int ptr = 1;
    while (!q.isEmpty() && ptr < n) {
        int u = q.poll();
        if (ptr < n && arr[ptr] != null) { lc[u] = ptr; q.add(ptr); }
        ptr++;
        if (ptr < n && arr[ptr] != null) { rc[u] = ptr; q.add(ptr); }
        ptr++;
    }
    return buildSerial(arr, lc, rc, 0);
}
private String buildSerial(Integer[] arr, int[] lc, int[] rc, int u) {
    if (u == -1) return "#";
    return "(" + arr[u] + "," + buildSerial(arr, lc, rc, lc[u]) + "," + buildSerial(arr, lc, rc, rc[u]) + ")";
}`,
  },
  'dsa-tree-16': {
    python: `def isSameTree(p, q):
    return p == q`,
    javascript: `function isSameTree(p, q) {
  if (p.length !== q.length) return false;
  for (let i = 0; i < p.length; i++) {
    if (p[i] !== q[i]) return false;
  }
  return true;
}`,
    cpp: `bool isSameTree(vector<optional<int>>& p, vector<optional<int>>& q) {
    return p == q;
}`,
    java: `public boolean isSameTree(Integer[] p, Integer[] q) {
    return Arrays.equals(p, q);
}`,
  },
  'dsa-tree-17': {
    python: `def hasPathSum(root, targetSum):
    if not root or root[0] is None:
        return False
    from collections import deque
    n = len(root)
    ch = {}
    q = deque([0])
    ptr = 1
    while q and ptr < n:
        u = q.popleft()
        l = ptr if ptr < n and root[ptr] is not None else -1
        ptr += 1
        r = ptr if ptr < n and root[ptr] is not None else -1
        ptr += 1
        ch[u] = (l, r)
        if l != -1:
            q.append(l)
        if r != -1:
            q.append(r)

    def dfs(u, rem):
        rem -= root[u]
        l, r = ch.get(u, (-1, -1))
        if l == -1 and r == -1:
            return rem == 0
        return (l != -1 and dfs(l, rem)) or (r != -1 and dfs(r, rem))

    return dfs(0, targetSum)`,
    javascript: `function hasPathSum(root, targetSum) {
  if (!root || root.length === 0 || root[0] === null) return false;
  const ch = new Map();
  const q = [0];
  let ptr = 1;
  while (q.length > 0 && ptr < root.length) {
    const u = q.shift();
    const l = ptr < root.length && root[ptr] !== null ? ptr : -1;
    ptr++;
    const r = ptr < root.length && root[ptr] !== null ? ptr : -1;
    ptr++;
    ch.set(u, [l, r]);
    if (l !== -1) q.push(l);
    if (r !== -1) q.push(r);
  }
  const dfs = (u, rem) => {
    const nextRem = rem - root[u];
    const [l, r] = ch.get(u) ?? [-1, -1];
    if (l === -1 && r === -1) return nextRem === 0;
    return (l !== -1 && dfs(l, nextRem)) || (r !== -1 && dfs(r, nextRem));
  };
  return dfs(0, targetSum);
}`,
    cpp: `bool hasPathSum(vector<optional<int>>& root, int targetSum) {
    if (root.empty() || !root[0].has_value()) return false;
    int n = (int)root.size();
    vector<int> lc(n, -1), rc(n, -1);
    queue<int> q; q.push(0);
    int ptr = 1;
    while (!q.empty() && ptr < n) {
        int u = q.front(); q.pop();
        if (ptr < n && root[ptr].has_value()) { lc[u] = ptr; q.push(ptr); }
        ptr++;
        if (ptr < n && root[ptr].has_value()) { rc[u] = ptr; q.push(ptr); }
        ptr++;
    }
    auto dfs = [&](auto&& self, int u, int rem) -> bool {
        rem -= root[u].value();
        if (lc[u] == -1 && rc[u] == -1) return rem == 0;
        return (lc[u] != -1 && self(self, lc[u], rem)) || (rc[u] != -1 && self(self, rc[u], rem));
    };
    return dfs(dfs, 0, targetSum);
}`,
    java: `public boolean hasPathSum(Integer[] root, int targetSum) {
    if (root == null || root.length == 0 || root[0] == null) return false;
    int n = root.length;
    int[] lc = new int[n], rc = new int[n];
    Arrays.fill(lc, -1); Arrays.fill(rc, -1);
    Deque<Integer> q = new ArrayDeque<>(); q.add(0);
    int ptr = 1;
    while (!q.isEmpty() && ptr < n) {
        int u = q.poll();
        if (ptr < n && root[ptr] != null) { lc[u] = ptr; q.add(ptr); }
        ptr++;
        if (ptr < n && root[ptr] != null) { rc[u] = ptr; q.add(ptr); }
        ptr++;
    }
    return dfsPathSum(root, lc, rc, 0, targetSum);
}
private boolean dfsPathSum(Integer[] root, int[] lc, int[] rc, int u, int rem) {
    rem -= root[u];
    if (lc[u] == -1 && rc[u] == -1) return rem == 0;
    return (lc[u] != -1 && dfsPathSum(root, lc, rc, lc[u], rem)) ||
           (rc[u] != -1 && dfsPathSum(root, lc, rc, rc[u], rem));
}`,
  },
  'dsa-tree-18': {
    python: `def goodNodes(root):
    if not root or root[0] is None:
        return 0
    from collections import deque
    n = len(root)
    ch = {}
    q = deque([0])
    ptr = 1
    while q and ptr < n:
        u = q.popleft()
        l = ptr if ptr < n and root[ptr] is not None else -1
        ptr += 1
        r = ptr if ptr < n and root[ptr] is not None else -1
        ptr += 1
        ch[u] = (l, r)
        if l != -1:
            q.append(l)
        if r != -1:
            q.append(r)

    def dfs(u, max_val):
        val = root[u]
        cnt = 1 if val >= max_val else 0
        nxt = max(max_val, val)
        l, r = ch.get(u, (-1, -1))
        if l != -1:
            cnt += dfs(l, nxt)
        if r != -1:
            cnt += dfs(r, nxt)
        return cnt

    return dfs(0, root[0])`,
    javascript: `function goodNodes(root) {
  if (!root || root.length === 0 || root[0] === null) return 0;
  const ch = new Map();
  const q = [0];
  let ptr = 1;
  while (q.length > 0 && ptr < root.length) {
    const u = q.shift();
    const l = ptr < root.length && root[ptr] !== null ? ptr : -1;
    ptr++;
    const r = ptr < root.length && root[ptr] !== null ? ptr : -1;
    ptr++;
    ch.set(u, [l, r]);
    if (l !== -1) q.push(l);
    if (r !== -1) q.push(r);
  }
  const dfs = (u, maxVal) => {
    const val = root[u];
    const nxt = Math.max(maxVal, val);
    let cnt = val >= maxVal ? 1 : 0;
    const [l, r] = ch.get(u) ?? [-1, -1];
    if (l !== -1) cnt += dfs(l, nxt);
    if (r !== -1) cnt += dfs(r, nxt);
    return cnt;
  };
  return dfs(0, root[0]);
}`,
    cpp: `int goodNodes(vector<optional<int>>& root) {
    if (root.empty() || !root[0].has_value()) return 0;
    int n = (int)root.size();
    vector<int> lc(n, -1), rc(n, -1);
    queue<int> q; q.push(0);
    int ptr = 1;
    while (!q.empty() && ptr < n) {
        int u = q.front(); q.pop();
        if (ptr < n && root[ptr].has_value()) { lc[u] = ptr; q.push(ptr); }
        ptr++;
        if (ptr < n && root[ptr].has_value()) { rc[u] = ptr; q.push(ptr); }
        ptr++;
    }
    auto dfs = [&](auto&& self, int u, int mx) -> int {
        int v = root[u].value(), nxt = max(mx, v);
        int cnt = (v >= mx ? 1 : 0);
        if (lc[u] != -1) cnt += self(self, lc[u], nxt);
        if (rc[u] != -1) cnt += self(self, rc[u], nxt);
        return cnt;
    };
    return dfs(dfs, 0, root[0].value());
}`,
    java: `public int goodNodes(Integer[] root) {
    if (root == null || root.length == 0 || root[0] == null) return 0;
    int n = root.length;
    int[] lc = new int[n], rc = new int[n];
    Arrays.fill(lc, -1); Arrays.fill(rc, -1);
    Deque<Integer> q = new ArrayDeque<>(); q.add(0);
    int ptr = 1;
    while (!q.isEmpty() && ptr < n) {
        int u = q.poll();
        if (ptr < n && root[ptr] != null) { lc[u] = ptr; q.add(ptr); }
        ptr++;
        if (ptr < n && root[ptr] != null) { rc[u] = ptr; q.add(ptr); }
        ptr++;
    }
    return dfsGoodNodes(root, lc, rc, 0, root[0]);
}
private int dfsGoodNodes(Integer[] root, int[] lc, int[] rc, int u, int mx) {
    int v = root[u], nxt = Math.max(mx, v), cnt = v >= mx ? 1 : 0;
    if (lc[u] != -1) cnt += dfsGoodNodes(root, lc, rc, lc[u], nxt);
    if (rc[u] != -1) cnt += dfsGoodNodes(root, lc, rc, rc[u], nxt);
    return cnt;
}`,
  },
  'dsa-tree-19': {
    python: `def lowestCommonAncestorBST(root, p, q):
    from collections import deque
    n = len(root)
    ch = {}
    bfs = deque([0])
    ptr = 1
    while bfs and ptr < n:
        u = bfs.popleft()
        l = ptr if ptr < n and root[ptr] is not None else -1
        ptr += 1
        r = ptr if ptr < n and root[ptr] is not None else -1
        ptr += 1
        ch[u] = (l, r)
        if l != -1:
            bfs.append(l)
        if r != -1:
            bfs.append(r)

    cur = 0
    while cur != -1:
        val = root[cur]
        l, r = ch.get(cur, (-1, -1))
        if p < val and q < val:
            cur = l
        elif p > val and q > val:
            cur = r
        else:
            return val
    return -1`,
    javascript: `function lowestCommonAncestorBST(root, p, q) {
  const ch = new Map();
  const bfs = [0];
  let ptr = 1;
  while (bfs.length > 0 && ptr < root.length) {
    const u = bfs.shift();
    const l = ptr < root.length && root[ptr] !== null ? ptr : -1;
    ptr++;
    const r = ptr < root.length && root[ptr] !== null ? ptr : -1;
    ptr++;
    ch.set(u, [l, r]);
    if (l !== -1) bfs.push(l);
    if (r !== -1) bfs.push(r);
  }
  let cur = 0;
  while (cur !== -1) {
    const val = root[cur];
    const [l, r] = ch.get(cur) ?? [-1, -1];
    if (p < val && q < val) cur = l;
    else if (p > val && q > val) cur = r;
    else return val;
  }
  return -1;
}`,
    cpp: `int lowestCommonAncestorBST(vector<optional<int>>& root, int p, int q) {
    int n = (int)root.size();
    vector<int> lc(n, -1), rc(n, -1);
    queue<int> bq; bq.push(0);
    int ptr = 1;
    while (!bq.empty() && ptr < n) {
        int u = bq.front(); bq.pop();
        if (ptr < n && root[ptr].has_value()) { lc[u] = ptr; bq.push(ptr); }
        ptr++;
        if (ptr < n && root[ptr].has_value()) { rc[u] = ptr; bq.push(ptr); }
        ptr++;
    }
    int cur = 0;
    while (cur != -1) {
        int val = root[cur].value();
        if (p < val && q < val) cur = lc[cur];
        else if (p > val && q > val) cur = rc[cur];
        else return val;
    }
    return -1;
}`,
    java: `public int lowestCommonAncestorBST(Integer[] root, int p, int q) {
    int n = root.length;
    int[] lc = new int[n], rc = new int[n];
    Arrays.fill(lc, -1); Arrays.fill(rc, -1);
    Deque<Integer> bq = new ArrayDeque<>(); bq.add(0);
    int ptr = 1;
    while (!bq.isEmpty() && ptr < n) {
        int u = bq.poll();
        if (ptr < n && root[ptr] != null) { lc[u] = ptr; bq.add(ptr); }
        ptr++;
        if (ptr < n && root[ptr] != null) { rc[u] = ptr; bq.add(ptr); }
        ptr++;
    }
    int cur = 0;
    while (cur != -1) {
        int val = root[cur];
        if (p < val && q < val) cur = lc[cur];
        else if (p > val && q > val) cur = rc[cur];
        else return val;
    }
    return -1;
}`,
  },
  'dsa-tree-20': {
    python: `def flattenTreeToPreorder(root):
    if not root or root[0] is None:
        return []
    from collections import deque
    n = len(root)
    ch = {}
    q = deque([0])
    ptr = 1
    while q and ptr < n:
        u = q.popleft()
        l = ptr if ptr < n and root[ptr] is not None else -1
        ptr += 1
        r = ptr if ptr < n and root[ptr] is not None else -1
        ptr += 1
        ch[u] = (l, r)
        if l != -1:
            q.append(l)
        if r != -1:
            q.append(r)

    res = []
    stack = [0]
    while stack:
        u = stack.pop()
        res.append(root[u])
        l, r = ch.get(u, (-1, -1))
        if r != -1:
            stack.append(r)
        if l != -1:
            stack.append(l)
    return res`,
    javascript: `function flattenTreeToPreorder(root) {
  if (!root || root.length === 0 || root[0] === null) return [];
  const ch = new Map();
  const q = [0];
  let ptr = 1;
  while (q.length > 0 && ptr < root.length) {
    const u = q.shift();
    const l = ptr < root.length && root[ptr] !== null ? ptr : -1;
    ptr++;
    const r = ptr < root.length && root[ptr] !== null ? ptr : -1;
    ptr++;
    ch.set(u, [l, r]);
    if (l !== -1) q.push(l);
    if (r !== -1) q.push(r);
  }
  const res = [];
  const stack = [0];
  while (stack.length > 0) {
    const u = stack.pop();
    res.push(root[u]);
    const [l, r] = ch.get(u) ?? [-1, -1];
    if (r !== -1) stack.push(r);
    if (l !== -1) stack.push(l);
  }
  return res;
}`,
    cpp: `vector<int> flattenTreeToPreorder(vector<optional<int>>& root) {
    vector<int> res;
    if (root.empty() || !root[0].has_value()) return res;
    int n = (int)root.size();
    vector<int> lc(n, -1), rc(n, -1);
    queue<int> q; q.push(0);
    int ptr = 1;
    while (!q.empty() && ptr < n) {
        int u = q.front(); q.pop();
        if (ptr < n && root[ptr].has_value()) { lc[u] = ptr; q.push(ptr); }
        ptr++;
        if (ptr < n && root[ptr].has_value()) { rc[u] = ptr; q.push(ptr); }
        ptr++;
    }
    vector<int> st = {0};
    while (!st.empty()) {
        int u = st.back(); st.pop_back();
        res.push_back(root[u].value());
        if (rc[u] != -1) st.push_back(rc[u]);
        if (lc[u] != -1) st.push_back(lc[u]);
    }
    return res;
}`,
    java: `public int[] flattenTreeToPreorder(Integer[] root) {
    if (root == null || root.length == 0 || root[0] == null) return new int[0];
    int n = root.length;
    int[] lc = new int[n], rc = new int[n];
    Arrays.fill(lc, -1); Arrays.fill(rc, -1);
    Deque<Integer> q = new ArrayDeque<>(); q.add(0);
    int ptr = 1;
    while (!q.isEmpty() && ptr < n) {
        int u = q.poll();
        if (ptr < n && root[ptr] != null) { lc[u] = ptr; q.add(ptr); }
        ptr++;
        if (ptr < n && root[ptr] != null) { rc[u] = ptr; q.add(ptr); }
        ptr++;
    }
    List<Integer> res = new ArrayList<>();
    Deque<Integer> st = new ArrayDeque<>(); st.push(0);
    while (!st.isEmpty()) {
        int u = st.pop();
        res.add(root[u]);
        if (rc[u] != -1) st.push(rc[u]);
        if (lc[u] != -1) st.push(lc[u]);
    }
    int[] out = new int[res.size()];
    for (int i = 0; i < res.size(); i++) out[i] = res.get(i);
    return out;
}`,
  },
  'dsa-heap-13': {
    python: `def candy(ratings):
    n = len(ratings)
    candies = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            candies[i] = candies[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            candies[i] = max(candies[i], candies[i + 1] + 1)
    return sum(candies)`,
    javascript: `function candy(ratings) {
  const n = ratings.length;
  const candies = new Array(n).fill(1);
  for (let i = 1; i < n; i++) {
    if (ratings[i] > ratings[i - 1]) candies[i] = candies[i - 1] + 1;
  }
  for (let i = n - 2; i >= 0; i--) {
    if (ratings[i] > ratings[i + 1]) {
      candies[i] = Math.max(candies[i], candies[i + 1] + 1);
    }
  }
  return candies.reduce((a, b) => a + b, 0);
}`,
    cpp: `int candy(vector<int>& ratings) {
    int n = (int)ratings.size();
    vector<int> c(n, 1);
    for (int i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
    }
    for (int i = n - 2; i >= 0; i--) {
        if (ratings[i] > ratings[i + 1]) c[i] = max(c[i], c[i + 1] + 1);
    }
    return accumulate(c.begin(), c.end(), 0);
}`,
    java: `public int candy(int[] ratings) {
    int n = ratings.length;
    int[] c = new int[n];
    Arrays.fill(c, 1);
    for (int i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
    }
    int sum = c[n - 1];
    for (int i = n - 2; i >= 0; i--) {
        if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
        sum += c[i];
    }
    return sum;
}`,
  },
  'dsa-heap-14': {
    python: `def kClosest(points, k):
    return sorted(points, key=lambda p: p[0] * p[0] + p[1] * p[1])[:k]`,
    javascript: `function kClosest(points, k) {
  return [...points]
    .sort((a, b) => a[0] * a[0] + a[1] * a[1] - (b[0] * b[0] + b[1] * b[1]))
    .slice(0, k);
}`,
    cpp: `vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
    nth_element(points.begin(), points.begin() + k, points.end(), [](const auto& a, const auto& b) {
        return a[0] * a[0] + a[1] * a[1] < b[0] * b[0] + b[1] * b[1];
    });
    points.resize(k);
    return points;
}`,
    java: `public int[][] kClosest(int[][] points, int k) {
    Arrays.sort(points, Comparator.comparingInt(p -> p[0] * p[0] + p[1] * p[1]));
    return Arrays.copyOfRange(points, 0, k);
}`,
  },
  'dsa-heap-15': {
    python: `def isNStraightHand(hand, groupSize):
    if len(hand) % groupSize != 0:
        return False
    from collections import Counter
    counts = Counter(hand)
    for x in sorted(counts):
        need = counts[x]
        if need > 0:
            for d in range(groupSize):
                if counts[x + d] < need:
                    return False
                counts[x + d] -= need
    return True`,
    javascript: `function isNStraightHand(hand, groupSize) {
  if (hand.length % groupSize !== 0) return false;
  const counts = new Map();
  for (const x of hand) counts.set(x, (counts.get(x) || 0) + 1);
  const keys = [...counts.keys()].sort((a, b) => a - b);
  for (const x of keys) {
    const need = counts.get(x);
    if (need > 0) {
      for (let d = 0; d < groupSize; d++) {
        const cur = counts.get(x + d) || 0;
        if (cur < need) return false;
        counts.set(x + d, cur - need);
      }
    }
  }
  return true;
}`,
    cpp: `bool isNStraightHand(vector<int>& hand, int groupSize) {
    if ((int)hand.size() % groupSize != 0) return false;
    map<int, int> counts;
    for (int x : hand) counts[x]++;
    for (auto& [x, cnt] : counts) {
        if (cnt > 0) {
            int need = cnt;
            for (int d = 0; d < groupSize; d++) {
                if (counts[x + d] < need) return false;
                counts[x + d] -= need;
            }
        }
    }
    return true;
}`,
    java: `public boolean isNStraightHand(int[] hand, int groupSize) {
    if (hand.length % groupSize != 0) return false;
    TreeMap<Integer, Integer> counts = new TreeMap<>();
    for (int x : hand) counts.merge(x, 1, Integer::sum);
    for (int x : counts.keySet()) {
        int need = counts.get(x);
        if (need > 0) {
            for (int d = 0; d < groupSize; d++) {
                int cur = counts.getOrDefault(x + d, 0);
                if (cur < need) return false;
                counts.put(x + d, cur - need);
            }
        }
    }
    return true;
}`,
  },
  'dsa-heap-16': {
    python: `def reorganizeString(s):
    from collections import Counter
    n = len(s)
    counts = Counter(s)
    max_ch, max_cnt = max(counts.items(), key=lambda kv: kv[1])
    if max_cnt > (n + 1) // 2:
        return ''
    res = [''] * n
    idx = 0
    for _ in range(max_cnt):
        res[idx] = max_ch
        idx += 2
    del counts[max_ch]
    for ch, cnt in counts.items():
        for _ in range(cnt):
            if idx >= n:
                idx = 1
            res[idx] = ch
            idx += 2
    return ''.join(res)`,
    javascript: `function reorganizeString(s) {
  const n = s.length;
  const counts = new Map();
  let maxCh = '', maxCnt = 0;
  for (const ch of s) {
    const next = (counts.get(ch) || 0) + 1;
    counts.set(ch, next);
    if (next > maxCnt) { maxCnt = next; maxCh = ch; }
  }
  if (maxCnt > Math.floor((n + 1) / 2)) return '';
  const res = new Array(n);
  let idx = 0;
  for (let i = 0; i < maxCnt; i++) {
    res[idx] = maxCh;
    idx += 2;
  }
  counts.delete(maxCh);
  for (const [ch, cnt] of counts.entries()) {
    for (let i = 0; i < cnt; i++) {
      if (idx >= n) idx = 1;
      res[idx] = ch;
      idx += 2;
    }
  }
  return res.join('');
}`,
    cpp: `string reorganizeString(string s) {
    int n = (int)s.size(), cnt[26] = {0}, maxIdx = 0;
    for (char c : s) {
        if (++cnt[c - 'a'] > cnt[maxIdx]) maxIdx = c - 'a';
    }
    if (cnt[maxIdx] > (n + 1) / 2) return "";
    string res(n, ' ');
    int idx = 0;
    while (cnt[maxIdx]-- > 0) {
        res[idx] = (char)('a' + maxIdx);
        idx += 2;
    }
    for (int c = 0; c < 26; c++) {
        while (cnt[c]-- > 0) {
            if (idx >= n) idx = 1;
            res[idx] = (char)('a' + c);
            idx += 2;
        }
    }
    return res;
}`,
    java: `public String reorganizeString(String s) {
    int n = s.length(), maxIdx = 0;
    int[] cnt = new int[26];
    for (int i = 0; i < n; i++) {
        int c = s.charAt(i) - 'a';
        if (++cnt[c] > cnt[maxIdx]) maxIdx = c;
    }
    if (cnt[maxIdx] > (n + 1) / 2) return "";
    char[] res = new char[n];
    int idx = 0;
    while (cnt[maxIdx]-- > 0) {
        res[idx] = (char) ('a' + maxIdx);
        idx += 2;
    }
    for (int c = 0; c < 26; c++) {
        while (cnt[c]-- > 0) {
            if (idx >= n) idx = 1;
            res[idx] = (char) ('a' + c);
            idx += 2;
        }
    }
    return new String(res);
}`,
  },
  'dsa-heap-17': {
    python: `def findContentChildren(g, s):
    g_sorted = sorted(g)
    s_sorted = sorted(s)
    i = j = 0
    while i < len(g_sorted) and j < len(s_sorted):
        if s_sorted[j] >= g_sorted[i]:
            i += 1
        j += 1
    return i`,
    javascript: `function findContentChildren(g, s) {
  const gs = [...g].sort((a, b) => a - b);
  const ss = [...s].sort((a, b) => a - b);
  let i = 0, j = 0;
  while (i < gs.length && j < ss.length) {
    if (ss[j] >= gs[i]) i++;
    j++;
  }
  return i;
}`,
    cpp: `int findContentChildren(vector<int>& g, vector<int>& s) {
    sort(g.begin(), g.end());
    sort(s.begin(), s.end());
    int i = 0, j = 0;
    while (i < (int)g.size() && j < (int)s.size()) {
        if (s[j] >= g[i]) i++;
        j++;
    }
    return i;
}`,
    java: `public int findContentChildren(int[] g, int[] s) {
    Arrays.sort(g);
    Arrays.sort(s);
    int i = 0, j = 0;
    while (i < g.length && j < s.length) {
        if (s[j] >= g[i]) i++;
        j++;
    }
    return i;
}`,
  },
  'dsa-heap-18': {
    python: `def partitionLabels(s):
    last = {ch: i for i, ch in enumerate(s)}
    res = []
    start = end = 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            res.append(end - start + 1)
            start = i + 1
    return res`,
    javascript: `function partitionLabels(s) {
  const last = new Int32Array(128);
  for (let i = 0; i < s.length; i++) last[s.charCodeAt(i)] = i;
  const res = [];
  let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last[s.charCodeAt(i)]);
    if (i === end) {
      res.push(end - start + 1);
      start = i + 1;
    }
  }
  return res;
}`,
    cpp: `vector<int> partitionLabels(string s) {
    int last[128] = {0};
    for (int i = 0; i < (int)s.size(); i++) last[(unsigned char)s[i]] = i;
    vector<int> res;
    int start = 0, end = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        end = max(end, last[(unsigned char)s[i]]);
        if (i == end) {
            res.push_back(end - start + 1);
            start = i + 1;
        }
    }
    return res;
}`,
    java: `public int[] partitionLabels(String s) {
    int[] last = new int[128];
    for (int i = 0; i < s.length(); i++) last[s.charAt(i)] = i;
    List<Integer> res = new ArrayList<>();
    int start = 0, end = 0;
    for (int i = 0; i < s.length(); i++) {
        end = Math.max(end, last[s.charAt(i)]);
        if (i == end) {
            res.add(end - start + 1);
            start = i + 1;
        }
    }
    return res.stream().mapToInt(Integer::intValue).toArray();
}`,
  },
  'dsa-heap-19': {
    python: `def kthSmallestInMatrix(matrix, k):
    n = len(matrix)

    def count_le(val):
        r, c = n - 1, 0
        cnt = 0
        while r >= 0 and c < n:
            if matrix[r][c] <= val:
                cnt += r + 1
                c += 1
            else:
                r -= 1
        return cnt

    lo, hi = matrix[0][0], matrix[-1][-1]
    while lo < hi:
        mid = (lo + hi) // 2
        if count_le(mid) >= k:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    javascript: `function kthSmallestInMatrix(matrix, k) {
  const n = matrix.length;
  const countLe = (val) => {
    let r = n - 1, c = 0, cnt = 0;
    while (r >= 0 && c < n) {
      if (matrix[r][c] <= val) {
        cnt += r + 1;
        c++;
      } else {
        r--;
      }
    }
    return cnt;
  };
  let lo = matrix[0][0], hi = matrix[n - 1][n - 1];
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (countLe(mid) >= k) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cpp: `int kthSmallestInMatrix(vector<vector<int>>& matrix, int k) {
    int n = (int)matrix.size();
    auto countLe = [&](int val) -> int {
        int r = n - 1, c = 0, cnt = 0;
        while (r >= 0 && c < n) {
            if (matrix[r][c] <= val) { cnt += r + 1; c++; }
            else r--;
        }
        return cnt;
    };
    int lo = matrix[0][0], hi = matrix[n - 1][n - 1];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (countLe(mid) >= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
    java: `public int kthSmallestInMatrix(int[][] matrix, int k) {
    int n = matrix.length;
    int lo = matrix[0][0], hi = matrix[n - 1][n - 1];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int r = n - 1, c = 0, cnt = 0;
        while (r >= 0 && c < n) {
            if (matrix[r][c] <= mid) { cnt += r + 1; c++; }
            else r--;
        }
        if (cnt >= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
  },
  'dsa-heap-20': {
    python: `def jobSchedulingMaxProfit(jobs):
    import heapq
    sorted_jobs = sorted(jobs, key=lambda x: x[1])
    min_heap = []
    for _, deadline, profit in sorted_jobs:
        heapq.heappush(min_heap, profit)
        if len(min_heap) > deadline:
            heapq.heappop(min_heap)
    return sum(min_heap)`,
    javascript: `function jobSchedulingMaxProfit(jobs) {
  const sorted = [...jobs].sort((a, b) => a[1] - b[1]);
  const heap = [];
  const push = (val) => {
    heap.push(val);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let s = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < heap.length && heap[l] < heap[s]) s = l;
        if (r < heap.length && heap[r] < heap[s]) s = r;
        if (s === i) break;
        [heap[i], heap[s]] = [heap[s], heap[i]];
        i = s;
      }
    }
  };
  for (const [, deadline, profit] of sorted) {
    push(profit);
    if (heap.length > deadline) pop();
  }
  return heap.reduce((a, b) => a + b, 0);
}`,
    cpp: `int jobSchedulingMaxProfit(vector<vector<int>>& jobs) {
    sort(jobs.begin(), jobs.end(), [](const auto& a, const auto& b) {
        return a[1] < b[1];
    });
    priority_queue<int, vector<int>, greater<int>> pq;
    int total = 0;
    for (const auto& j : jobs) {
        pq.push(j[2]);
        total += j[2];
        if ((int)pq.size() > j[1]) {
            total -= pq.top();
            pq.pop();
        }
    }
    return total;
}`,
    java: `public int jobSchedulingMaxProfit(int[][] jobs) {
    Arrays.sort(jobs, Comparator.comparingInt(a -> a[1]));
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    int total = 0;
    for (int[] j : jobs) {
        pq.offer(j[2]);
        total += j[2];
        if (pq.size() > j[1]) total -= pq.poll();
    }
    return total;
}`,
  },
  'dsa-grp-13': {
    python: `def shortestPathBinaryMatrix(grid):
    n = len(grid)
    if n == 0 or grid[0][0] == 1 or grid[n - 1][n - 1] == 1:
        return -1
    if n == 1:
        return 1
    from collections import deque
    vis = [[False] * n for _ in range(n)]
    vis[0][0] = True
    q = deque([(0, 0, 1)])
    while q:
        r, c, dist = q.popleft()
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                if dr == 0 and dc == 0:
                    continue
                nr, nc = r + dr, c + dc
                if 0 <= nr < n and 0 <= nc < n and grid[nr][nc] == 0 and not vis[nr][nc]:
                    if nr == n - 1 and nc == n - 1:
                        return dist + 1
                    vis[nr][nc] = True
                    q.append((nr, nc, dist + 1))
    return -1`,
    javascript: `function shortestPathBinaryMatrix(grid) {
  const n = grid.length;
  if (n === 0 || grid[0][0] === 1 || grid[n - 1][n - 1] === 1) return -1;
  if (n === 1) return 1;
  const vis = Array.from({ length: n }, () => new Uint8Array(n));
  vis[0][0] = 1;
  const q = [[0, 0, 1]];
  let head = 0;
  while (head < q.length) {
    const [r, c, dist] = q[head++];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] === 0 && !vis[nr][nc]) {
          if (nr === n - 1 && nc === n - 1) return dist + 1;
          vis[nr][nc] = 1;
          q.push([nr, nc, dist + 1]);
        }
      }
    }
  }
  return -1;
}`,
    cpp: `int shortestPathBinaryMatrix(vector<vector<int>>& grid) {
    int n = (int)grid.size();
    if (n == 0 || grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;
    if (n == 1) return 1;
    vector<vector<bool>> vis(n, vector<bool>(n, false));
    vis[0][0] = true;
    queue<tuple<int, int, int>> q;
    q.emplace(0, 0, 1);
    while (!q.empty()) {
        auto [r, c, d] = q.front(); q.pop();
        for (int dr = -1; dr <= 1; dr++) {
            for (int dc = -1; dc <= 1; dc++) {
                if (dr == 0 && dc == 0) continue;
                int nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 0 && !vis[nr][nc]) {
                    if (nr == n - 1 && nc == n - 1) return d + 1;
                    vis[nr][nc] = true;
                    q.emplace(nr, nc, d + 1);
                }
            }
        }
    }
    return -1;
}`,
    java: `public int shortestPathBinaryMatrix(int[][] grid) {
    int n = grid.length;
    if (n == 0 || grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;
    if (n == 1) return 1;
    boolean[][] vis = new boolean[n][n];
    vis[0][0] = true;
    Deque<int[]> q = new ArrayDeque<>();
    q.add(new int[]{0, 0, 1});
    while (!q.isEmpty()) {
        int[] cur = q.poll();
        int r = cur[0], c = cur[1], d = cur[2];
        for (int dr = -1; dr <= 1; dr++) {
            for (int dc = -1; dc <= 1; dc++) {
                if (dr == 0 && dc == 0) continue;
                int nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 0 && !vis[nr][nc]) {
                    if (nr == n - 1 && nc == n - 1) return d + 1;
                    vis[nr][nc] = true;
                    q.add(new int[]{nr, nc, d + 1});
                }
            }
        }
    }
    return -1;
}`,
  },
  'dsa-grp-14': {
    python: `def alienOrder(words):
    from collections import deque
    adj = {ch: set() for w in words for ch in w}
    indeg = {ch: 0 for ch in adj}
    for i in range(len(words) - 1):
        w1, w2 = words[i], words[i + 1]
        if len(w1) > len(w2) and w1.startswith(w2):
            return ''
        for a, b in zip(w1, w2):
            if a != b:
                if b not in adj[a]:
                    adj[a].add(b)
                    indeg[b] += 1
                break
    q = deque(sorted(ch for ch, d in indeg.items() if d == 0))
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return ''.join(order) if len(order) == len(adj) else ''`,
    javascript: `function alienOrder(words) {
  const adj = new Map();
  const indeg = new Map();
  for (const w of words) {
    for (const ch of w) {
      if (!adj.has(ch)) adj.set(ch, new Set());
      if (!indeg.has(ch)) indeg.set(ch, 0);
    }
  }
  for (let i = 0; i < words.length - 1; i++) {
    const w1 = words[i], w2 = words[i + 1];
    if (w1.length > w2.length && w1.startsWith(w2)) return '';
    const lim = Math.min(w1.length, w2.length);
    for (let j = 0; j < lim; j++) {
      if (w1[j] !== w2[j]) {
        if (!adj.get(w1[j]).has(w2[j])) {
          adj.get(w1[j]).add(w2[j]);
          indeg.set(w2[j], indeg.get(w2[j]) + 1);
        }
        break;
      }
    }
  }
  const q = [...indeg.entries()].filter(([, d]) => d === 0).map(([c]) => c).sort();
  let head = 0;
  const order = [];
  while (head < q.length) {
    const u = q[head++];
    order.push(u);
    for (const v of adj.get(u)) {
      indeg.set(v, indeg.get(v) - 1);
      if (indeg.get(v) === 0) q.push(v);
    }
  }
  return order.length === adj.size ? order.join('') : '';
}`,
    cpp: `string alienOrder(vector<string>& words) {
    unordered_map<char, unordered_set<char>> adj;
    unordered_map<char, int> indeg;
    for (const string& w : words) {
        for (char c : w) { adj[c]; indeg[c]; }
    }
    for (int i = 0; i + 1 < (int)words.size(); i++) {
        const string &w1 = words[i], &w2 = words[i + 1];
        if (w1.size() > w2.size() && w1.compare(0, w2.size(), w2) == 0) return "";
        int lim = (int)min(w1.size(), w2.size());
        for (int j = 0; j < lim; j++) {
            if (w1[j] != w2[j]) {
                if (adj[w1[j]].insert(w2[j]).second) indeg[w2[j]]++;
                break;
            }
        }
    }
    queue<char> q;
    for (auto& [c, d] : indeg) if (d == 0) q.push(c);
    string order;
    while (!q.empty()) {
        char u = q.front(); q.pop();
        order.push_back(u);
        for (char v : adj[u]) {
            if (--indeg[v] == 0) q.push(v);
        }
    }
    return order.size() == adj.size() ? order : "";
}`,
    java: `public String alienOrder(String[] words) {
    Map<Character, Set<Character>> adj = new HashMap<>();
    Map<Character, Integer> indeg = new HashMap<>();
    for (String w : words) {
        for (char c : w.toCharArray()) {
            adj.putIfAbsent(c, new HashSet<>());
            indeg.putIfAbsent(c, 0);
        }
    }
    for (int i = 0; i < words.length - 1; i++) {
        String w1 = words[i], w2 = words[i + 1];
        if (w1.length() > w2.length() && w1.startsWith(w2)) return "";
        int lim = Math.min(w1.length(), w2.length());
        for (int j = 0; j < lim; j++) {
            char a = w1.charAt(j), b = w2.charAt(j);
            if (a != b) {
                if (adj.get(a).add(b)) indeg.put(b, indeg.get(b) + 1);
                break;
            }
        }
    }
    Deque<Character> q = new ArrayDeque<>();
    for (var e : indeg.entrySet()) if (e.getValue() == 0) q.add(e.getKey());
    StringBuilder order = new StringBuilder();
    while (!q.isEmpty()) {
        char u = q.poll();
        order.append(u);
        for (char v : adj.get(u)) {
            indeg.put(v, indeg.get(v) - 1);
            if (indeg.get(v) == 0) q.add(v);
        }
    }
    return order.length() == adj.size() ? order.toString() : "";
}`,
  },
  'dsa-grp-15': {
    python: `def eventualSafeNodes(graph):
    n = len(graph)
    state = [0] * n

    def is_safe(u):
        if state[u] != 0:
            return state[u] == 2
        state[u] = 1
        for v in graph[u]:
            if not is_safe(v):
                return False
        state[u] = 2
        return True

    return [i for i in range(n) if is_safe(i)]`,
    javascript: `function eventualSafeNodes(graph) {
  const n = graph.length;
  const state = new Uint8Array(n);
  const isSafe = (u) => {
    if (state[u] !== 0) return state[u] === 2;
    state[u] = 1;
    for (const v of graph[u]) {
      if (!isSafe(v)) return false;
    }
    state[u] = 2;
    return true;
  };
  const res = [];
  for (let i = 0; i < n; i++) {
    if (isSafe(i)) res.push(i);
  }
  return res;
}`,
    cpp: `vector<int> eventualSafeNodes(vector<vector<int>>& graph) {
    int n = (int)graph.size();
    vector<int> state(n, 0);
    auto isSafe = [&](auto&& self, int u) -> bool {
        if (state[u] != 0) return state[u] == 2;
        state[u] = 1;
        for (int v : graph[u]) {
            if (!self(self, v)) return false;
        }
        state[u] = 2;
        return true;
    };
    vector<int> res;
    for (int i = 0; i < n; i++) if (isSafe(isSafe, i)) res.push_back(i);
    return res;
}`,
    java: `public List<Integer> eventualSafeNodes(int[][] graph) {
    int n = graph.length;
    int[] state = new int[n];
    List<Integer> res = new ArrayList<>();
    for (int i = 0; i < n; i++) {
        if (isSafeNode(graph, state, i)) res.add(i);
    }
    return res;
}
private boolean isSafeNode(int[][] graph, int[] state, int u) {
    if (state[u] != 0) return state[u] == 2;
    state[u] = 1;
    for (int v : graph[u]) {
        if (!isSafeNode(graph, state, v)) return false;
    }
    state[u] = 2;
    return true;
}`,
  },
  'dsa-grp-16': {
    python: `def canVisitAllRooms(rooms):
    visited = {0}
    stack = [0]
    while stack:
        u = stack.pop()
        for key in rooms[u]:
            if key not in visited:
                visited.add(key)
                stack.append(key)
    return len(visited) == len(rooms)`,
    javascript: `function canVisitAllRooms(rooms) {
  const visited = new Uint8Array(rooms.length);
  visited[0] = 1;
  const stack = [0];
  let count = 1;
  while (stack.length > 0) {
    const u = stack.pop();
    for (const key of rooms[u]) {
      if (!visited[key]) {
        visited[key] = 1;
        count++;
        stack.push(key);
      }
    }
  }
  return count === rooms.length;
}`,
    cpp: `bool canVisitAllRooms(vector<vector<int>>& rooms) {
    int n = (int)rooms.size(), count = 1;
    vector<bool> vis(n, false);
    vis[0] = true;
    vector<int> st = {0};
    while (!st.empty()) {
        int u = st.back(); st.pop_back();
        for (int k : rooms[u]) {
            if (!vis[k]) { vis[k] = true; count++; st.push_back(k); }
        }
    }
    return count == n;
}`,
    java: `public boolean canVisitAllRooms(int[][] rooms) {
    int n = rooms.length, count = 1;
    boolean[] vis = new boolean[n];
    vis[0] = true;
    Deque<Integer> st = new ArrayDeque<>();
    st.push(0);
    while (!st.isEmpty()) {
        int u = st.pop();
        for (int k : rooms[u]) {
            if (!vis[k]) { vis[k] = true; count++; st.push(k); }
        }
    }
    return count == n;
}`,
  },
  'dsa-grp-17': {
    python: `def wallsAndGates(rooms):
    if not rooms or not rooms[0]:
        return rooms
    from collections import deque
    INF = 2147483647
    m, n = len(rooms), len(rooms[0])
    grid = [row[:] for row in rooms]
    q = deque()
    for r in range(m):
        for c in range(n):
            if grid[r][c] == 0:
                q.append((r, c))
    while q:
        r, c = q.popleft()
        d = grid[r][c] + 1
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == INF:
                grid[nr][nc] = d
                q.append((nr, nc))
    return grid`,
    javascript: `function wallsAndGates(rooms) {
  if (!rooms.length || !rooms[0].length) return rooms;
  const INF = 2147483647;
  const m = rooms.length, n = rooms[0].length;
  const grid = rooms.map((r) => [...r]);
  const q = [];
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 0) q.push([r, c]);
    }
  }
  let head = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (head < q.length) {
    const [r, c] = q[head++];
    const d = grid[r][c] + 1;
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === INF) {
        grid[nr][nc] = d;
        q.push([nr, nc]);
      }
    }
  }
  return grid;
}`,
    cpp: `vector<vector<int>> wallsAndGates(vector<vector<int>>& rooms) {
    if (rooms.empty() || rooms[0].empty()) return rooms;
    const int INF = 2147483647;
    int m = (int)rooms.size(), n = (int)rooms[0].size();
    queue<pair<int, int>> q;
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) if (rooms[r][c] == 0) q.emplace(r, c);
    }
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && rooms[nr][nc] == INF) {
                rooms[nr][nc] = rooms[r][c] + 1;
                q.emplace(nr, nc);
            }
        }
    }
    return rooms;
}`,
    java: `public int[][] wallsAndGates(int[][] rooms) {
    if (rooms.length == 0 || rooms[0].length == 0) return rooms;
    int INF = 2147483647, m = rooms.length, n = rooms[0].length;
    Deque<int[]> q = new ArrayDeque<>();
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) if (rooms[r][c] == 0) q.add(new int[]{r, c});
    }
    int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
    while (!q.isEmpty()) {
        int[] cur = q.poll();
        for (int k = 0; k < 4; k++) {
            int nr = cur[0] + dr[k], nc = cur[1] + dc[k];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && rooms[nr][nc] == INF) {
                rooms[nr][nc] = rooms[cur[0]][cur[1]] + 1;
                q.add(new int[]{nr, nc});
            }
        }
    }
    return rooms;
}`,
  },
  'dsa-grp-18': {
    python: `def countSubIslands(grid1, grid2):
    m, n = len(grid2), len(grid2[0])
    g2 = [row[:] for row in grid2]
    ans = 0
    for r in range(m):
        for c in range(n):
            if g2[r][c] == 1:
                g2[r][c] = 0
                stack = [(r, c)]
                valid = True
                while stack:
                    cr, cc = stack.pop()
                    if grid1[cr][cc] == 0:
                        valid = False
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < m and 0 <= nc < n and g2[nr][nc] == 1:
                            g2[nr][nc] = 0
                            stack.append((nr, nc))
                if valid:
                    ans += 1
    return ans`,
    javascript: `function countSubIslands(grid1, grid2) {
  const m = grid2.length, n = grid2[0].length;
  const g2 = grid2.map((r) => [...r]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let ans = 0;
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (g2[r][c] === 1) {
        g2[r][c] = 0;
        const stack = [[r, c]];
        let valid = true;
        while (stack.length > 0) {
          const [cr, cc] = stack.pop();
          if (grid1[cr][cc] === 0) valid = false;
          for (const [dr, dc] of dirs) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && g2[nr][nc] === 1) {
              g2[nr][nc] = 0;
              stack.push([nr, nc]);
            }
          }
        }
        if (valid) ans++;
      }
    }
  }
  return ans;
}`,
    cpp: `int countSubIslands(vector<vector<int>>& grid1, vector<vector<int>>& grid2) {
    int m = (int)grid2.size(), n = (int)grid2[0].size(), ans = 0;
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (grid2[r][c] == 1) {
                grid2[r][c] = 0;
                vector<pair<int, int>> st = {{r, c}};
                bool ok = true;
                while (!st.empty()) {
                    auto [cr, cc] = st.back(); st.pop_back();
                    if (grid1[cr][cc] == 0) ok = false;
                    for (int k = 0; k < 4; k++) {
                        int nr = cr + dr[k], nc = cc + dc[k];
                        if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid2[nr][nc] == 1) {
                            grid2[nr][nc] = 0;
                            st.emplace_back(nr, nc);
                        }
                    }
                }
                if (ok) ans++;
            }
        }
    }
    return ans;
}`,
    java: `public int countSubIslands(int[][] grid1, int[][] grid2) {
    int m = grid2.length, n = grid2[0].length, ans = 0;
    int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (grid2[r][c] == 1) {
                grid2[r][c] = 0;
                Deque<int[]> st = new ArrayDeque<>();
                st.push(new int[]{r, c});
                boolean ok = true;
                while (!st.isEmpty()) {
                    int[] cur = st.pop();
                    if (grid1[cur[0]][cur[1]] == 0) ok = false;
                    for (int k = 0; k < 4; k++) {
                        int nr = cur[0] + dr[k], nc = cur[1] + dc[k];
                        if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid2[nr][nc] == 1) {
                            grid2[nr][nc] = 0;
                            st.push(new int[]{nr, nc});
                        }
                    }
                }
                if (ok) ans++;
            }
        }
    }
    return ans;
}`,
  },
  'dsa-grp-19': {
    python: `def openLock(deadends, target):
    dead = set(deadends)
    if '0000' in dead:
        return -1
    if target == '0000':
        return 0
    from collections import deque
    q = deque([('0000', 0)])
    dead.add('0000')
    while q:
        state, steps = q.popleft()
        for i in range(4):
            d = int(state[i])
            for delta in (-1, 1):
                nd = (d + delta) % 10
                nxt = state[:i] + str(nd) + state[i + 1:]
                if nxt == target:
                    return steps + 1
                if nxt not in dead:
                    dead.add(nxt)
                    q.append((nxt, steps + 1))
    return -1`,
    javascript: `function openLock(deadends, target) {
  const dead = new Set(deadends);
  if (dead.has('0000')) return -1;
  if (target === '0000') return 0;
  const q = [['0000', 0]];
  dead.add('0000');
  let head = 0;
  while (head < q.length) {
    const [cur, steps] = q[head++];
    for (let i = 0; i < 4; i++) {
      const d = Number(cur[i]);
      for (const delta of [-1, 1]) {
        const nd = (d + delta + 10) % 10;
        const nxt = cur.slice(0, i) + nd + cur.slice(i + 1);
        if (nxt === target) return steps + 1;
        if (!dead.has(nxt)) {
          dead.add(nxt);
          q.push([nxt, steps + 1]);
        }
      }
    }
  }
  return -1;
}`,
    cpp: `int openLock(vector<string>& deadends, string target) {
    unordered_set<string> dead(deadends.begin(), deadends.end());
    if (dead.count("0000")) return -1;
    if (target == "0000") return 0;
    queue<pair<string, int>> q;
    q.emplace("0000", 0);
    dead.insert("0000");
    while (!q.empty()) {
        auto [cur, steps] = q.front(); q.pop();
        for (int i = 0; i < 4; i++) {
            char orig = cur[i];
            for (int delta : {-1, 1}) {
                cur[i] = (char)('0' + (orig - '0' + delta + 10) % 10);
                if (cur == target) return steps + 1;
                if (!dead.count(cur)) { dead.insert(cur); q.emplace(cur, steps + 1); }
            }
            cur[i] = orig;
        }
    }
    return -1;
}`,
    java: `public int openLock(String[] deadends, String target) {
    Set<String> dead = new HashSet<>(Arrays.asList(deadends));
    if (dead.contains("0000")) return -1;
    if (target.equals("0000")) return 0;
    Deque<String> q = new ArrayDeque<>();
    q.add("0000");
    dead.add("0000");
    int steps = 0;
    while (!q.isEmpty()) {
        steps++;
        for (int sz = q.size(); sz > 0; sz--) {
            char[] buf = q.poll().toCharArray();
            for (int i = 0; i < 4; i++) {
                char orig = buf[i];
                for (int delta : new int[]{-1, 1}) {
                    buf[i] = (char) ('0' + (orig - '0' + delta + 10) % 10);
                    String nxt = new String(buf);
                    if (nxt.equals(target)) return steps;
                    if (dead.add(nxt)) q.add(nxt);
                }
                buf[i] = orig;
            }
        }
    }
    return -1;
}`,
  },
  'dsa-grp-20': {
    python: `def snakesAndLadders(board):
    n = len(board)
    goal = n * n
    from collections import deque

    def get_val(sq):
        row_bot = (sq - 1) // n
        r = n - 1 - row_bot
        col_in = (sq - 1) % n
        c = col_in if row_bot % 2 == 0 else n - 1 - col_in
        return board[r][c]

    visited = [False] * (goal + 1)
    visited[1] = True
    q = deque([(1, 0)])
    while q:
        sq, rolls = q.popleft()
        if sq == goal:
            return rolls
        for step in range(1, 7):
            nxt = sq + step
            if nxt > goal:
                break
            jump = get_val(nxt)
            dest = jump if jump != -1 else nxt
            if dest == goal:
                return rolls + 1
            if not visited[dest]:
                visited[dest] = True
                q.append((dest, rolls + 1))
    return -1`,
    javascript: `function snakesAndLadders(board) {
  const n = board.length, goal = n * n;
  const getVal = (sq) => {
    const rowBot = Math.floor((sq - 1) / n);
    const r = n - 1 - rowBot;
    const colIn = (sq - 1) % n;
    const c = rowBot % 2 === 0 ? colIn : n - 1 - colIn;
    return board[r][c];
  };
  const visited = new Uint8Array(goal + 1);
  visited[1] = 1;
  const q = [[1, 0]];
  let head = 0;
  while (head < q.length) {
    const [sq, rolls] = q[head++];
    if (sq === goal) return rolls;
    for (let step = 1; step <= 6 && sq + step <= goal; step++) {
      const nxt = sq + step;
      const jump = getVal(nxt);
      const dest = jump !== -1 ? jump : nxt;
      if (dest === goal) return rolls + 1;
      if (!visited[dest]) {
        visited[dest] = 1;
        q.push([dest, rolls + 1]);
      }
    }
  }
  return -1;
}`,
    cpp: `int snakesAndLadders(vector<vector<int>>& board) {
    int n = (int)board.size(), goal = n * n;
    auto getVal = [&](int sq) -> int {
        int rb = (sq - 1) / n, r = n - 1 - rb, ci = (sq - 1) % n;
        int c = (rb % 2 == 0) ? ci : (n - 1 - ci);
        return board[r][c];
    };
    vector<bool> vis(goal + 1, false);
    vis[1] = true;
    queue<pair<int, int>> q; q.emplace(1, 0);
    while (!q.empty()) {
        auto [sq, rolls] = q.front(); q.pop();
        if (sq == goal) return rolls;
        for (int step = 1; step <= 6 && sq + step <= goal; step++) {
            int nxt = sq + step, j = getVal(nxt);
            int dest = j != -1 ? j : nxt;
            if (dest == goal) return rolls + 1;
            if (!vis[dest]) { vis[dest] = true; q.emplace(dest, rolls + 1); }
        }
    }
    return -1;
}`,
    java: `public int snakesAndLadders(int[][] board) {
    int n = board.length, goal = n * n;
    boolean[] vis = new boolean[goal + 1];
    vis[1] = true;
    Deque<int[]> q = new ArrayDeque<>();
    q.add(new int[]{1, 0});
    while (!q.isEmpty()) {
        int[] cur = q.poll();
        int sq = cur[0], rolls = cur[1];
        if (sq == goal) return rolls;
        for (int step = 1; step <= 6 && sq + step <= goal; step++) {
            int nxt = sq + step;
            int rb = (nxt - 1) / n, r = n - 1 - rb, ci = (nxt - 1) % n;
            int c = (rb % 2 == 0) ? ci : (n - 1 - ci);
            int dest = board[r][c] != -1 ? board[r][c] : nxt;
            if (dest == goal) return rolls + 1;
            if (!vis[dest]) { vis[dest] = true; q.add(new int[]{dest, rolls + 1}); }
        }
    }
    return -1;
}`,
  },
  'dsa-dsu-11': {
    python: `def swimInWater(grid):
    import heapq
    n = len(grid)
    visited = [[False] * n for _ in range(n)]
    visited[0][0] = True
    pq = [(grid[0][0], 0, 0)]
    while pq:
        t, r, c = heapq.heappop(pq)
        if r == n - 1 and c == n - 1:
            return t
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < n and not visited[nr][nc]:
                visited[nr][nc] = True
                heapq.heappush(pq, (max(t, grid[nr][nc]), nr, nc))
    return -1`,
    javascript: `function swimInWater(grid) {
  const n = grid.length;
  const canReach = (t) => {
    if (grid[0][0] > t) return false;
    const vis = Array.from({ length: n }, () => new Uint8Array(n));
    vis[0][0] = 1;
    const stack = [[0, 0]];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (stack.length > 0) {
      const [r, c] = stack.pop();
      if (r === n - 1 && c === n - 1) return true;
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc] && grid[nr][nc] <= t) {
          vis[nr][nc] = 1;
          stack.push([nr, nc]);
        }
      }
    }
    return false;
  };
  let lo = grid[0][0], hi = n * n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (canReach(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    cpp: `int swimInWater(vector<vector<int>>& grid) {
    int n = (int)grid.size();
    vector<vector<bool>> vis(n, vector<bool>(n, false));
    priority_queue<tuple<int, int, int>, vector<tuple<int, int, int>>, greater<>> pq;
    vis[0][0] = true;
    pq.emplace(grid[0][0], 0, 0);
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    while (!pq.empty()) {
        auto [t, r, c] = pq.top(); pq.pop();
        if (r == n - 1 && c == n - 1) return t;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc]) {
                vis[nr][nc] = true;
                pq.emplace(max(t, grid[nr][nc]), nr, nc);
            }
        }
    }
    return -1;
}`,
    java: `public int swimInWater(int[][] grid) {
    int n = grid.length;
    boolean[][] vis = new boolean[n][n];
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
    vis[0][0] = true;
    pq.offer(new int[]{grid[0][0], 0, 0});
    int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
    while (!pq.isEmpty()) {
        int[] cur = pq.poll();
        int t = cur[0], r = cur[1], c = cur[2];
        if (r == n - 1 && c == n - 1) return t;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc]) {
                vis[nr][nc] = true;
                pq.offer(new int[]{Math.max(t, grid[nr][nc]), nr, nc});
            }
        }
    }
    return -1;
}`,
  },
  'dsa-dsu-12': {
    python: `def countPaths(n, roads):
    import heapq
    MOD = 10**9 + 7
    adj = [[] for _ in range(n)]
    for u, v, w in roads:
        adj[u].append((v, w))
        adj[v].append((u, w))
    dist = [float('inf')] * n
    ways = [0] * n
    dist[0] = 0
    ways[0] = 1
    pq = [(0, 0)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist[v]:
                dist[v] = nd
                ways[v] = ways[u]
                heapq.heappush(pq, (nd, v))
            elif nd == dist[v]:
                ways[v] = (ways[v] + ways[u]) % MOD
    return ways[n - 1] % MOD`,
    javascript: `function countPaths(n, roads) {
  const MOD = 1000000007;
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of roads) {
    adj[u].push([v, w]);
    adj[v].push([u, w]);
  }
  const dist = new Array(n).fill(Infinity);
  const ways = new Array(n).fill(0);
  dist[0] = 0;
  ways[0] = 1;
  const heap = [[0, 0]];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let s = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < heap.length && heap[l][0] < heap[s][0]) s = l;
        if (r < heap.length && heap[r][0] < heap[s][0]) s = r;
        if (s === i) break;
        [heap[i], heap[s]] = [heap[s], heap[i]];
        i = s;
      }
    }
    return top;
  };
  while (heap.length > 0) {
    const [d, u] = pop();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      const nd = d + w;
      if (nd < dist[v]) {
        dist[v] = nd;
        ways[v] = ways[u];
        push([nd, v]);
      } else if (nd === dist[v]) {
        ways[v] = (ways[v] + ways[u]) % MOD;
      }
    }
  }
  return ways[n - 1] % MOD;
}`,
    cpp: `int countPaths(int n, vector<vector<int>>& roads) {
    const long long MOD = 1000000007;
    vector<vector<pair<int, int>>> adj(n);
    for (const auto& r : roads) {
        adj[r[0]].emplace_back(r[1], r[2]);
        adj[r[1]].emplace_back(r[0], r[2]);
    }
    vector<long long> dist(n, LLONG_MAX), ways(n, 0);
    dist[0] = 0; ways[0] = 1;
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    pq.emplace(0, 0);
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            long long nd = d + w;
            if (nd < dist[v]) { dist[v] = nd; ways[v] = ways[u]; pq.emplace(nd, v); }
            else if (nd == dist[v]) ways[v] = (ways[v] + ways[u]) % MOD;
        }
    }
    return (int)(ways[n - 1] % MOD);
}`,
    java: `public int countPaths(int n, int[][] roads) {
    long MOD = 1_000_000_007L;
    List<List<int[]>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] r : roads) {
        adj.get(r[0]).add(new int[]{r[1], r[2]});
        adj.get(r[1]).add(new int[]{r[0], r[2]});
    }
    long[] dist = new long[n], ways = new long[n];
    Arrays.fill(dist, Long.MAX_VALUE);
    dist[0] = 0; ways[0] = 1;
    PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));
    pq.offer(new long[]{0L, 0L});
    while (!pq.isEmpty()) {
        long[] cur = pq.poll();
        long d = cur[0];
        int u = (int) cur[1];
        if (d > dist[u]) continue;
        for (int[] e : adj.get(u)) {
            long nd = d + e[1];
            if (nd < dist[e[0]]) { dist[e[0]] = nd; ways[e[0]] = ways[u]; pq.offer(new long[]{nd, e[0]}); }
            else if (nd == dist[e[0]]) ways[e[0]] = (ways[e[0]] + ways[u]) % MOD;
        }
    }
    return (int) (ways[n - 1] % MOD);
}`,
  },
  'dsa-dsu-13': {
    python: `def criticalConnections(n, connections):
    adj = [[] for _ in range(n)]
    for u, v in connections:
        adj[u].append(v)
        adj[v].append(u)
    tin = [-1] * n
    low = [-1] * n
    timer = [0]
    bridges = []

    def dfs(u, parent):
        tin[u] = low[u] = timer[0]
        timer[0] += 1
        for v in adj[u]:
            if v == parent:
                continue
            if tin[v] != -1:
                low[u] = min(low[u], tin[v])
            else:
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > tin[u]:
                    bridges.append([min(u, v), max(u, v)])

    for i in range(n):
        if tin[i] == -1:
            dfs(i, -1)
    bridges.sort()
    return bridges`,
    javascript: `function criticalConnections(n, connections) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of connections) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const tin = new Int32Array(n).fill(-1);
  const low = new Int32Array(n).fill(-1);
  let timer = 0;
  const bridges = [];
  const dfs = (u, parent) => {
    tin[u] = low[u] = timer++;
    for (const v of adj[u]) {
      if (v === parent) continue;
      if (tin[v] !== -1) {
        low[u] = Math.min(low[u], tin[v]);
      } else {
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > tin[u]) {
          bridges.push([Math.min(u, v), Math.max(u, v)]);
        }
      }
    }
  };
  for (let i = 0; i < n; i++) {
    if (tin[i] === -1) dfs(i, -1);
  }
  bridges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return bridges;
}`,
    cpp: `vector<vector<int>> criticalConnections(int n, vector<vector<int>>& connections) {
    vector<vector<int>> adj(n), bridges;
    for (const auto& e : connections) { adj[e[0]].push_back(e[1]); adj[e[1]].push_back(e[0]); }
    vector<int> tin(n, -1), low(n, -1);
    int timer = 0;
    auto dfs = [&](auto&& self, int u, int p) -> void {
        tin[u] = low[u] = timer++;
        for (int v : adj[u]) {
            if (v == p) continue;
            if (tin[v] != -1) low[u] = min(low[u], tin[v]);
            else {
                self(self, v, u);
                low[u] = min(low[u], low[v]);
                if (low[v] > tin[u]) bridges.push_back({min(u, v), max(u, v)});
            }
        }
    };
    for (int i = 0; i < n; i++) if (tin[i] == -1) dfs(dfs, i, -1);
    sort(bridges.begin(), bridges.end());
    return bridges;
}`,
    java: `public List<List<Integer>> criticalConnections(int n, int[][] connections) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : connections) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
    int[] tin = new int[n], low = new int[n], timer = {0};
    Arrays.fill(tin, -1);
    List<List<Integer>> bridges = new ArrayList<>();
    for (int i = 0; i < n; i++) if (tin[i] == -1) dfsBridges(adj, i, -1, tin, low, timer, bridges);
    bridges.sort((a, b) -> !a.get(0).equals(b.get(0)) ? a.get(0) - b.get(0) : a.get(1) - b.get(1));
    return bridges;
}
private void dfsBridges(List<List<Integer>> adj, int u, int p, int[] tin, int[] low, int[] timer, List<List<Integer>> bridges) {
    tin[u] = low[u] = timer[0]++;
    for (int v : adj.get(u)) {
        if (v == p) continue;
        if (tin[v] != -1) low[u] = Math.min(low[u], tin[v]);
        else {
            dfsBridges(adj, v, u, tin, low, timer, bridges);
            low[u] = Math.min(low[u], low[v]);
            if (low[v] > tin[u]) bridges.add(Arrays.asList(Math.min(u, v), Math.max(u, v)));
        }
    }
}`,
  },
  'dsa-dsu-14': {
    python: `def largestIsland(grid):
    n = len(grid)
    g = [row[:] for row in grid]
    areas = {0: 0}
    comp_id = 2
    best = 0
    for r in range(n):
        for c in range(n):
            if g[r][c] == 1:
                stack = [(r, c)]
                g[r][c] = comp_id
                size = 0
                while stack:
                    cr, cc = stack.pop()
                    size += 1
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < n and 0 <= nc < n and g[nr][nc] == 1:
                            g[nr][nc] = comp_id
                            stack.append((nr, nc))
                areas[comp_id] = size
                best = max(best, size)
                comp_id += 1
    for r in range(n):
        for c in range(n):
            if g[r][c] == 0:
                seen = set()
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < n and 0 <= nc < n and g[nr][nc] > 1:
                        seen.add(g[nr][nc])
                best = max(best, 1 + sum(areas[i] for i in seen))
    return best`,
    javascript: `function largestIsland(grid) {
  const n = grid.length;
  const g = grid.map((r) => [...r]);
  const areas = [0, 0];
  let compId = 2;
  let best = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (g[r][c] === 1) {
        g[r][c] = compId;
        const st = [[r, c]];
        let size = 0;
        while (st.length > 0) {
          const [cr, cc] = st.pop();
          size++;
          for (const [dr, dc] of dirs) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] === 1) {
              g[nr][nc] = compId;
              st.push([nr, nc]);
            }
          }
        }
        areas[compId++] = size;
        best = Math.max(best, size);
      }
    }
  }
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (g[r][c] === 0) {
        const seen = new Set();
        let total = 1;
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] > 1 && !seen.has(g[nr][nc])) {
            seen.add(g[nr][nc]);
            total += areas[g[nr][nc]];
          }
        }
        best = Math.max(best, total);
      }
    }
  }
  return best;
}`,
    cpp: `int largestIsland(vector<vector<int>>& grid) {
    int n = (int)grid.size(), compId = 2, best = 0;
    vector<int> area(2, 0);
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) {
            if (grid[r][c] == 1) {
                grid[r][c] = compId;
                vector<pair<int, int>> st = {{r, c}};
                int sz = 0;
                while (!st.empty()) {
                    auto [cr, cc] = st.back(); st.pop_back(); sz++;
                    for (int k = 0; k < 4; k++) {
                        int nr = cr + dr[k], nc = cc + dc[k];
                        if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 1) {
                            grid[nr][nc] = compId; st.emplace_back(nr, nc);
                        }
                    }
                }
                area.push_back(sz);
                best = max(best, sz);
                compId++;
            }
        }
    }
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) {
            if (grid[r][c] == 0) {
                int ids[4] = {0, 0, 0, 0}, tot = 1;
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] > 1) {
                        int id = grid[nr][nc];
                        bool seen = false;
                        for (int p = 0; p < k; p++) if (ids[p] == id) seen = true;
                        ids[k] = id;
                        if (!seen) tot += area[id];
                    }
                }
                best = max(best, tot);
            }
        }
    }
    return best;
}`,
    java: `public int largestIsland(int[][] grid) {
    int n = grid.length, compId = 2, best = 0;
    List<Integer> area = new ArrayList<>(Arrays.asList(0, 0));
    int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) {
            if (grid[r][c] == 1) {
                grid[r][c] = compId;
                Deque<int[]> st = new ArrayDeque<>(); st.push(new int[]{r, c});
                int sz = 0;
                while (!st.isEmpty()) {
                    int[] cur = st.pop(); sz++;
                    for (int k = 0; k < 4; k++) {
                        int nr = cur[0] + dr[k], nc = cur[1] + dc[k];
                        if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 1) {
                            grid[nr][nc] = compId; st.push(new int[]{nr, nc});
                        }
                    }
                }
                area.add(sz); best = Math.max(best, sz); compId++;
            }
        }
    }
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) {
            if (grid[r][c] == 0) {
                Set<Integer> seen = new HashSet<>();
                int tot = 1;
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] > 1 && seen.add(grid[nr][nc])) {
                        tot += area.get(grid[nr][nc]);
                    }
                }
                best = Math.max(best, tot);
            }
        }
    }
    return best;
}`,
  },
  'dsa-dsu-15': {
    python: `def removeStones(stones):
    parent = {}

    def find(x):
        if x not in parent:
            parent[x] = x
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for r, c in stones:
        pr, pc = find(r), find(~c)
        if pr != pc:
            parent[pc] = pr
    roots = {find(x) for x in parent}
    return len(stones) - len(roots)`,
    javascript: `function removeStones(stones) {
  const parent = new Map();
  const find = (x) => {
    if (!parent.has(x)) parent.set(x, x);
    let cur = x;
    while (parent.get(cur) !== cur) {
      const p = parent.get(cur);
      parent.set(cur, parent.get(p));
      cur = p;
    }
    return cur;
  };
  for (const [r, c] of stones) {
    const pr = find(r), pc = find(~c);
    if (pr !== pc) parent.set(pc, pr);
  }
  const roots = new Set();
  for (const k of parent.keys()) roots.add(find(k));
  return stones.length - roots.size;
}`,
    cpp: `int removeStones(vector<vector<int>>& stones) {
    unordered_map<int, int> parent;
    auto find = [&](int x) -> int {
        if (!parent.count(x)) parent[x] = x;
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    };
    for (const auto& s : stones) {
        int pr = find(s[0]), pc = find(~s[1]);
        if (pr != pc) parent[pc] = pr;
    }
    unordered_set<int> roots;
    for (auto& [k, _] : parent) roots.insert(find(k));
    return (int)stones.size() - (int)roots.size();
}`,
    java: `public int removeStones(int[][] stones) {
    Map<Integer, Integer> parent = new HashMap<>();
    for (int[] s : stones) {
        int pr = findStone(parent, s[0]), pc = findStone(parent, ~s[1]);
        if (pr != pc) parent.put(pc, pr);
    }
    Set<Integer> roots = new HashSet<>();
    for (int k : parent.keySet()) roots.add(findStone(parent, k));
    return stones.length - roots.size();
}
private int findStone(Map<Integer, Integer> parent, int x) {
    parent.putIfAbsent(x, x);
    while (parent.get(x) != x) {
        parent.put(x, parent.get(parent.get(x)));
        x = parent.get(x);
    }
    return x;
}`,
  },
  'dsa-dsu-16': {
    python: `def maxProbability(n, edges, succProb, start, end):
    import heapq
    adj = [[] for _ in range(n)]
    for (u, v), p in zip(edges, succProb):
        adj[u].append((v, p))
        adj[v].append((u, p))
    best = [0.0] * n
    best[start] = 1.0
    pq = [(-1.0, start)]
    while pq:
        neg_p, u = heapq.heappop(pq)
        p = -neg_p
        if u == end:
            return p
        if p < best[u]:
            continue
        for v, w in adj[u]:
            np = p * w
            if np > best[v]:
                best[v] = np
                heapq.heappush(pq, (-np, v))
    return 0.0`,
    javascript: `function maxProbability(n, edges, succProb, start, end) {
  const adj = Array.from({ length: n }, () => []);
  for (let i = 0; i < edges.length; i++) {
    const [u, v] = edges[i];
    const p = succProb[i];
    adj[u].push([v, p]);
    adj[v].push([u, p]);
  }
  const best = new Float64Array(n);
  best[start] = 1;
  const heap = [[1, start]];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] >= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let b = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < heap.length && heap[l][0] > heap[b][0]) b = l;
        if (r < heap.length && heap[r][0] > heap[b][0]) b = r;
        if (b === i) break;
        [heap[i], heap[b]] = [heap[b], heap[i]];
        i = b;
      }
    }
    return top;
  };
  while (heap.length > 0) {
    const [p, u] = pop();
    if (u === end) return p;
    if (p < best[u]) continue;
    for (const [v, w] of adj[u]) {
      const np = p * w;
      if (np > best[v]) {
        best[v] = np;
        push([np, v]);
      }
    }
  }
  return 0;
}`,
    cpp: `double maxProbability(int n, vector<vector<int>>& edges, vector<double>& succProb, int start, int end) {
    vector<vector<pair<int, double>>> adj(n);
    for (int i = 0; i < (int)edges.size(); i++) {
        adj[edges[i][0]].emplace_back(edges[i][1], succProb[i]);
        adj[edges[i][1]].emplace_back(edges[i][0], succProb[i]);
    }
    vector<double> best(n, 0.0);
    best[start] = 1.0;
    priority_queue<pair<double, int>> pq;
    pq.emplace(1.0, start);
    while (!pq.empty()) {
        auto [p, u] = pq.top(); pq.pop();
        if (u == end) return p;
        if (p < best[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (p * w > best[v]) { best[v] = p * w; pq.emplace(best[v], v); }
        }
    }
    return 0.0;
}`,
    java: `public double maxProbability(int n, int[][] edges, double[] succProb, int start, int end) {
    List<List<double[]>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int i = 0; i < edges.length; i++) {
        adj.get(edges[i][0]).add(new double[]{edges[i][1], succProb[i]});
        adj.get(edges[i][1]).add(new double[]{edges[i][0], succProb[i]});
    }
    double[] best = new double[n];
    best[start] = 1.0;
    PriorityQueue<double[]> pq = new PriorityQueue<>((a, b) -> Double.compare(b[0], a[0]));
    pq.offer(new double[]{1.0, start});
    while (!pq.isEmpty()) {
        double[] cur = pq.poll();
        double p = cur[0];
        int u = (int) cur[1];
        if (u == end) return p;
        if (p < best[u]) continue;
        for (double[] e : adj.get(u)) {
            int v = (int) e[0];
            double np = p * e[1];
            if (np > best[v]) { best[v] = np; pq.offer(new double[]{np, v}); }
        }
    }
    return 0.0;
}`,
  },
  'dsa-dsu-17': {
    python: `def calcEquation(equations, values, queries):
    from collections import defaultdict, deque
    adj = defaultdict(list)
    for (a, b), val in zip(equations, values):
        adj[a].append((b, val))
        adj[b].append((a, 1.0 / val))

    def solve(src, dst):
        if src not in adj or dst not in adj:
            return -1.0
        if src == dst:
            return 1.0
        vis = {src}
        q = deque([(src, 1.0)])
        while q:
            u, acc = q.popleft()
            if u == dst:
                return acc
            for v, w in adj[u]:
                if v not in vis:
                    vis.add(v)
                    q.append((v, acc * w))
        return -1.0

    return [solve(c, d) for c, d in queries]`,
    javascript: `function calcEquation(equations, values, queries) {
  const adj = new Map();
  for (let i = 0; i < equations.length; i++) {
    const [a, b] = equations[i], val = values[i];
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a).push([b, val]);
    adj.get(b).push([a, 1 / val]);
  }
  const solve = (src, dst) => {
    if (!adj.has(src) || !adj.has(dst)) return -1;
    if (src === dst) return 1;
    const vis = new Set([src]);
    const q = [[src, 1]];
    let head = 0;
    while (head < q.length) {
      const [u, acc] = q[head++];
      if (u === dst) return acc;
      for (const [v, w] of adj.get(u)) {
        if (!vis.has(v)) {
          vis.add(v);
          q.push([v, acc * w]);
        }
      }
    }
    return -1;
  };
  return queries.map(([c, d]) => solve(c, d));
}`,
    cpp: `vector<double> calcEquation(vector<vector<string>>& equations, vector<double>& values, vector<vector<string>>& queries) {
    unordered_map<string, vector<pair<string, double>>> adj;
    for (int i = 0; i < (int)equations.size(); i++) {
        adj[equations[i][0]].emplace_back(equations[i][1], values[i]);
        adj[equations[i][1]].emplace_back(equations[i][0], 1.0 / values[i]);
    }
    vector<double> res;
    for (const auto& qry : queries) {
        const string &src = qry[0], &dst = qry[1];
        if (!adj.count(src) || !adj.count(dst)) { res.push_back(-1.0); continue; }
        if (src == dst) { res.push_back(1.0); continue; }
        unordered_set<string> vis = {src};
        queue<pair<string, double>> q; q.emplace(src, 1.0);
        double ans = -1.0;
        while (!q.empty()) {
            auto [u, acc] = q.front(); q.pop();
            if (u == dst) { ans = acc; break; }
            for (auto& [v, w] : adj[u]) {
                if (!vis.count(v)) { vis.insert(v); q.emplace(v, acc * w); }
            }
        }
        res.push_back(ans);
    }
    return res;
}`,
    java: `public double[] calcEquation(String[][] equations, double[] values, String[][] queries) {
    Map<String, List<Map.Entry<String, Double>>> adj = new HashMap<>();
    for (int i = 0; i < equations.length; i++) {
        adj.computeIfAbsent(equations[i][0], k -> new ArrayList<>()).add(Map.entry(equations[i][1], values[i]));
        adj.computeIfAbsent(equations[i][1], k -> new ArrayList<>()).add(Map.entry(equations[i][0], 1.0 / values[i]));
    }
    double[] res = new double[queries.length];
    for (int i = 0; i < queries.length; i++) {
        String src = queries[i][0], dst = queries[i][1];
        if (!adj.containsKey(src) || !adj.containsKey(dst)) { res[i] = -1.0; continue; }
        if (src.equals(dst)) { res[i] = 1.0; continue; }
        Set<String> vis = new HashSet<>(List.of(src));
        Deque<Map.Entry<String, Double>> q = new ArrayDeque<>();
        q.add(Map.entry(src, 1.0));
        double ans = -1.0;
        while (!q.isEmpty()) {
            var cur = q.poll();
            if (cur.getKey().equals(dst)) { ans = cur.getValue(); break; }
            for (var edge : adj.get(cur.getKey())) {
                if (vis.add(edge.getKey())) q.add(Map.entry(edge.getKey(), cur.getValue() * edge.getValue()));
            }
        }
        res[i] = ans;
    }
    return res;
}`,
  },
  'dsa-dsu-18': {
    python: `def countComponents(n, edges):
    parent = list(range(n))
    rank = [1] * n
    comps = n

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for u, v in edges:
        pu, pv = find(u), find(v)
        if pu != pv:
            if rank[pu] < rank[pv]:
                pu, pv = pv, pu
            parent[pv] = pu
            rank[pu] += rank[pv]
            comps -= 1
    return comps`,
    javascript: `function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Int32Array(n).fill(1);
  let comps = n;
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  for (const [u, v] of edges) {
    let pu = find(u), pv = find(v);
    if (pu !== pv) {
      if (rank[pu] < rank[pv]) [pu, pv] = [pv, pu];
      parent[pv] = pu;
      rank[pu] += rank[pv];
      comps--;
    }
  }
  return comps;
}`,
    cpp: `int countComponents(int n, vector<vector<int>>& edges) {
    vector<int> parent(n), sz(n, 1);
    iota(parent.begin(), parent.end(), 0);
    int comps = n;
    auto find = [&](int x) -> int {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    };
    for (const auto& e : edges) {
        int pu = find(e[0]), pv = find(e[1]);
        if (pu != pv) {
            if (sz[pu] < sz[pv]) swap(pu, pv);
            parent[pv] = pu; sz[pu] += sz[pv]; comps--;
        }
    }
    return comps;
}`,
    java: `public int countComponents(int n, int[][] edges) {
    int[] parent = new int[n], sz = new int[n];
    for (int i = 0; i < n; i++) { parent[i] = i; sz[i] = 1; }
    int comps = n;
    for (int[] e : edges) {
        int pu = findComp(parent, e[0]), pv = findComp(parent, e[1]);
        if (pu != pv) {
            if (sz[pu] < sz[pv]) { int t = pu; pu = pv; pv = t; }
            parent[pv] = pu; sz[pu] += sz[pv]; comps--;
        }
    }
    return comps;
}
private int findComp(int[] parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}`,
  },
  'dsa-dsu-19': {
    python: `def smallestStringWithSwaps(s, pairs):
    from collections import defaultdict
    n = len(s)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in pairs:
        pa, pb = find(a), find(b)
        if pa != pb:
            parent[pb] = pa

    groups = defaultdict(list)
    for i in range(n):
        groups[find(i)].append(i)

    res = [''] * n
    for idxs in groups.values():
        chars = sorted(s[i] for i in idxs)
        for pos, ch in zip(idxs, chars):
            res[pos] = ch
    return ''.join(res)`,
    javascript: `function smallestStringWithSwaps(s, pairs) {
  const n = s.length;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  for (const [a, b] of pairs) {
    const pa = find(a), pb = find(b);
    if (pa !== pb) parent[pb] = pa;
  }
  const groups = new Map();
  for (let i = 0; i < n; i++) {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(i);
  }
  const res = new Array(n);
  for (const idxs of groups.values()) {
    const chars = idxs.map((i) => s[i]).sort();
    for (let k = 0; k < idxs.length; k++) {
      res[idxs[k]] = chars[k];
    }
  }
  return res.join('');
}`,
    cpp: `string smallestStringWithSwaps(string s, vector<vector<int>>& pairs) {
    int n = (int)s.size();
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    auto find = [&](int x) -> int {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    };
    for (const auto& p : pairs) {
        int pa = find(p[0]), pb = find(p[1]);
        if (pa != pb) parent[pb] = pa;
    }
    unordered_map<int, vector<int>> groups;
    for (int i = 0; i < n; i++) groups[find(i)].push_back(i);
    string res(n, ' ');
    for (auto& [_, idxs] : groups) {
        string chars;
        chars.reserve(idxs.size());
        for (int idx : idxs) chars.push_back(s[idx]);
        sort(chars.begin(), chars.end());
        for (int k = 0; k < (int)idxs.size(); k++) res[idxs[k]] = chars[k];
    }
    return res;
}`,
    java: `public String smallestStringWithSwaps(String s, int[][] pairs) {
    int n = s.length();
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    for (int[] p : pairs) {
        int pa = findSwap(parent, p[0]), pb = findSwap(parent, p[1]);
        if (pa != pb) parent[pb] = pa;
    }
    Map<Integer, List<Integer>> groups = new HashMap<>();
    for (int i = 0; i < n; i++) groups.computeIfAbsent(findSwap(parent, i), k -> new ArrayList<>()).add(i);
    char[] res = new char[n];
    for (List<Integer> idxs : groups.values()) {
        char[] chars = new char[idxs.size()];
        for (int k = 0; k < idxs.size(); k++) chars[k] = s.charAt(idxs.get(k));
        Arrays.sort(chars);
        for (int k = 0; k < idxs.size(); k++) res[idxs.get(k)] = chars[k];
    }
    return new String(res);
}
private int findSwap(int[] parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}`,
  },
  'dsa-dsu-20': {
    python: `def checkIfPrerequisite(numCourses, prerequisites, queries):
    from collections import deque
    adj = [[] for _ in range(numCourses)]
    indeg = [0] * numCourses
    anc = [0] * numCourses
    for a, b in prerequisites:
        adj[a].append(b)
        indeg[b] += 1
    q = deque(i for i in range(numCourses) if indeg[i] == 0)
    while q:
        u = q.popleft()
        u_mask = anc[u] | (1 << u)
        for v in adj[u]:
            anc[v] |= u_mask
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return [bool((anc[v] >> u) & 1) for u, v in queries]`,
    javascript: `function checkIfPrerequisite(numCourses, prerequisites, queries) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = new Int32Array(numCourses);
  const anc = Array.from({ length: numCourses }, () => 0n);
  for (const [a, b] of prerequisites) {
    adj[a].push(b);
    indeg[b]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) {
    if (indeg[i] === 0) q.push(i);
  }
  let head = 0;
  while (head < q.length) {
    const u = q[head++];
    const mask = anc[u] | (1n << BigInt(u));
    for (const v of adj[u]) {
      anc[v] |= mask;
      if (--indeg[v] === 0) q.push(v);
    }
  }
  return queries.map(([u, v]) => ((anc[v] >> BigInt(u)) & 1n) === 1n);
}`,
    cpp: `vector<bool> checkIfPrerequisite(int numCourses, vector<vector<int>>& prerequisites, vector<vector<int>>& queries) {
    vector<vector<bool>> reach(numCourses, vector<bool>(numCourses, false));
    for (const auto& p : prerequisites) reach[p[0]][p[1]] = true;
    for (int k = 0; k < numCourses; k++) {
        for (int i = 0; i < numCourses; i++) {
            if (!reach[i][k]) continue;
            for (int j = 0; j < numCourses; j++) {
                if (reach[k][j]) reach[i][j] = true;
            }
        }
    }
    vector<bool> res;
    res.reserve(queries.size());
    for (const auto& q : queries) res.push_back(reach[q[0]][q[1]]);
    return res;
}`,
    java: `public boolean[] checkIfPrerequisite(int numCourses, int[][] prerequisites, int[][] queries) {
    boolean[][] reach = new boolean[numCourses][numCourses];
    for (int[] p : prerequisites) reach[p[0]][p[1]] = true;
    for (int k = 0; k < numCourses; k++) {
        for (int i = 0; i < numCourses; i++) {
            if (!reach[i][k]) continue;
            for (int j = 0; j < numCourses; j++) {
                if (reach[k][j]) reach[i][j] = true;
            }
        }
    }
    boolean[] res = new boolean[queries.length];
    for (int i = 0; i < queries.length; i++) res[i] = reach[queries[i][0]][queries[i][1]];
    return res;
}`,
  },
  'dsa-dp-12': {
    python: `def changeCombinations(amount, coins):
    dp = [0] * (amount + 1)
    dp[0] = 1
    for c in coins:
        for s in range(c, amount + 1):
            dp[s] += dp[s - c]
    return dp[amount]`,
    javascript: `function changeCombinations(amount, coins) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (const c of coins) {
    for (let s = c; s <= amount; s++) {
      dp[s] += dp[s - c];
    }
  }
  return dp[amount];
}`,
    cpp: `int changeCombinations(int amount, vector<int>& coins) {
    vector<unsigned long long> dp(amount + 1, 0);
    dp[0] = 1;
    for (int c : coins) {
        for (int s = c; s <= amount; s++) dp[s] += dp[s - c];
    }
    return (int)dp[amount];
}`,
    java: `public int changeCombinations(int amount, int[] coins) {
    int[] dp = new int[amount + 1];
    dp[0] = 1;
    for (int c : coins) {
        for (int s = c; s <= amount; s++) dp[s] += dp[s - c];
    }
    return dp[amount];
}`,
  },
  'dsa-dp-13': {
    python: `def longestPalindromeSubseq(s):
    n = len(s)
    dp = [0] * n
    for i in range(n - 1, -1, -1):
        dp[i] = 1
        prev_diag = 0
        for j in range(i + 1, n):
            temp = dp[j]
            if s[i] == s[j]:
                dp[j] = 2 + prev_diag
            else:
                dp[j] = max(dp[j], dp[j - 1])
            prev_diag = temp
    return dp[n - 1] if n > 0 else 0`,
    javascript: `function longestPalindromeSubseq(s) {
  const n = s.length;
  if (n === 0) return 0;
  const dp = new Int32Array(n);
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1;
    let prevDiag = 0;
    for (let j = i + 1; j < n; j++) {
      const temp = dp[j];
      if (s[i] === s[j]) dp[j] = 2 + prevDiag;
      else dp[j] = Math.max(dp[j], dp[j - 1]);
      prevDiag = temp;
    }
  }
  return dp[n - 1];
}`,
    cpp: `int longestPalindromeSubseq(string s) {
    int n = (int)s.size();
    if (n == 0) return 0;
    vector<int> dp(n, 0);
    for (int i = n - 1; i >= 0; i--) {
        dp[i] = 1;
        int prevDiag = 0;
        for (int j = i + 1; j < n; j++) {
            int temp = dp[j];
            if (s[i] == s[j]) dp[j] = 2 + prevDiag;
            else dp[j] = max(dp[j], dp[j - 1]);
            prevDiag = temp;
        }
    }
    return dp[n - 1];
}`,
    java: `public int longestPalindromeSubseq(String s) {
    int n = s.length();
    if (n == 0) return 0;
    int[] dp = new int[n];
    for (int i = n - 1; i >= 0; i--) {
        dp[i] = 1;
        int prevDiag = 0;
        for (int j = i + 1; j < n; j++) {
            int temp = dp[j];
            if (s.charAt(i) == s.charAt(j)) dp[j] = 2 + prevDiag;
            else dp[j] = Math.max(dp[j], dp[j - 1]);
            prevDiag = temp;
        }
    }
    return dp[n - 1];
}`,
  },
  'dsa-dp-14': {
    python: `def numDecodings(s):
    if not s or s[0] == '0':
        return 0
    prev2, prev1 = 1, 1
    for i in range(1, len(s)):
        cur = 0
        if s[i] != '0':
            cur += prev1
        two = int(s[i - 1 : i + 1])
        if 10 <= two <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`,
    javascript: `function numDecodings(s) {
  if (!s || s[0] === '0') return 0;
  let prev2 = 1, prev1 = 1;
  for (let i = 1; i < s.length; i++) {
    let cur = s[i] !== '0' ? prev1 : 0;
    const two = Number(s.slice(i - 1, i + 1));
    if (two >= 10 && two <= 26) cur += prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}`,
    cpp: `int numDecodings(string s) {
    if (s.empty() || s[0] == '0') return 0;
    int prev2 = 1, prev1 = 1;
    for (int i = 1; i < (int)s.size(); i++) {
        int cur = s[i] != '0' ? prev1 : 0;
        int two = (s[i - 1] - '0') * 10 + (s[i] - '0');
        if (two >= 10 && two <= 26) cur += prev2;
        prev2 = prev1; prev1 = cur;
    }
    return prev1;
}`,
    java: `public int numDecodings(String s) {
    if (s.isEmpty() || s.charAt(0) == '0') return 0;
    int prev2 = 1, prev1 = 1;
    for (int i = 1; i < s.length(); i++) {
        int cur = s.charAt(i) != '0' ? prev1 : 0;
        int two = (s.charAt(i - 1) - '0') * 10 + (s.charAt(i) - '0');
        if (two >= 10 && two <= 26) cur += prev2;
        prev2 = prev1; prev1 = cur;
    }
    return prev1;
}`,
  },
  'dsa-dp-15': {
    python: `def maxCoins(nums):
    arr = [1] + nums + [1]
    n = len(arr)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n):
        for l in range(0, n - length):
            r = l + length
            best = 0
            for k in range(l + 1, r):
                best = max(best, dp[l][k] + arr[l] * arr[k] * arr[r] + dp[k][r])
            dp[l][r] = best
    return dp[0][n - 1]`,
    javascript: `function maxCoins(nums) {
  const arr = [1, ...nums, 1];
  const n = arr.length;
  const dp = Array.from({ length: n }, () => new Int32Array(n));
  for (let len = 2; len < n; len++) {
    for (let l = 0; l + len < n; l++) {
      const r = l + len;
      let best = 0;
      for (let k = l + 1; k < r; k++) {
        best = Math.max(best, dp[l][k] + arr[l] * arr[k] * arr[r] + dp[k][r]);
      }
      dp[l][r] = best;
    }
  }
  return dp[0][n - 1];
}`,
    cpp: `int maxCoins(vector<int>& nums) {
    int m = (int)nums.size(), n = m + 2;
    vector<int> arr(n, 1);
    for (int i = 0; i < m; i++) arr[i + 1] = nums[i];
    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int len = 2; len < n; len++) {
        for (int l = 0; l + len < n; l++) {
            int r = l + len;
            for (int k = l + 1; k < r; k++) {
                dp[l][r] = max(dp[l][r], dp[l][k] + arr[l] * arr[k] * arr[r] + dp[k][r]);
            }
        }
    }
    return dp[0][n - 1];
}`,
    java: `public int maxCoins(int[] nums) {
    int m = nums.length, n = m + 2;
    int[] arr = new int[n];
    arr[0] = 1; arr[n - 1] = 1;
    System.arraycopy(nums, 0, arr, 1, m);
    int[][] dp = new int[n][n];
    for (int len = 2; len < n; len++) {
        for (int l = 0; l + len < n; l++) {
            int r = l + len;
            for (int k = l + 1; k < r; k++) {
                dp[l][r] = Math.max(dp[l][r], dp[l][k] + arr[l] * arr[k] * arr[r] + dp[k][r]);
            }
        }
    }
    return dp[0][n - 1];
}`,
  },
  'dsa-dp-16': {
    python: `def robCircular(nums):
    if len(nums) == 1:
        return nums[0]

    def rob_range(l, r):
        prev2 = prev1 = 0
        for i in range(l, r):
            prev2, prev1 = prev1, max(prev1, prev2 + nums[i])
        return prev1

    return max(rob_range(0, len(nums) - 1), rob_range(1, len(nums)))`,
    javascript: `function robCircular(nums) {
  if (nums.length === 1) return nums[0];
  const robRange = (l, r) => {
    let prev2 = 0, prev1 = 0;
    for (let i = l; i < r; i++) {
      const next = Math.max(prev1, prev2 + nums[i]);
      prev2 = prev1;
      prev1 = next;
    }
    return prev1;
  };
  return Math.max(robRange(0, nums.length - 1), robRange(1, nums.length));
}`,
    cpp: `int robCircular(vector<int>& nums) {
    int n = (int)nums.size();
    if (n == 1) return nums[0];
    auto robRange = [&](int l, int r) {
        int prev2 = 0, prev1 = 0;
        for (int i = l; i < r; i++) {
            int nxt = max(prev1, prev2 + nums[i]);
            prev2 = prev1; prev1 = nxt;
        }
        return prev1;
    };
    return max(robRange(0, n - 1), robRange(1, n));
}`,
    java: `public int robCircular(int[] nums) {
    int n = nums.length;
    if (n == 1) return nums[0];
    return Math.max(robLinear(nums, 0, n - 1), robLinear(nums, 1, n));
}
private int robLinear(int[] nums, int l, int r) {
    int prev2 = 0, prev1 = 0;
    for (int i = l; i < r; i++) {
        int nxt = Math.max(prev1, prev2 + nums[i]);
        prev2 = prev1; prev1 = nxt;
    }
    return prev1;
}`,
  },
  'dsa-dp-17': {
    python: `def minCostClimbingStairs(cost):
    prev2 = prev1 = 0
    for i in range(2, len(cost) + 1):
        nxt = min(prev1 + cost[i - 1], prev2 + cost[i - 2])
        prev2, prev1 = prev1, nxt
    return prev1`,
    javascript: `function minCostClimbingStairs(cost) {
  let prev2 = 0, prev1 = 0;
  for (let i = 2; i <= cost.length; i++) {
    const nxt = Math.min(prev1 + cost[i - 1], prev2 + cost[i - 2]);
    prev2 = prev1;
    prev1 = nxt;
  }
  return prev1;
}`,
    cpp: `int minCostClimbingStairs(vector<int>& cost) {
    int prev2 = 0, prev1 = 0;
    for (int i = 2; i <= (int)cost.size(); i++) {
        int nxt = min(prev1 + cost[i - 1], prev2 + cost[i - 2]);
        prev2 = prev1; prev1 = nxt;
    }
    return prev1;
}`,
    java: `public int minCostClimbingStairs(int[] cost) {
    int prev2 = 0, prev1 = 0;
    for (int i = 2; i <= cost.length; i++) {
        int nxt = Math.min(prev1 + cost[i - 1], prev2 + cost[i - 2]);
        prev2 = prev1; prev1 = nxt;
    }
    return prev1;
}`,
  },
  'dsa-dp-18': {
    python: `def uniquePathsWithObstacles(obstacleGrid):
    if not obstacleGrid or obstacleGrid[0][0] == 1:
        return 0
    n = len(obstacleGrid[0])
    dp = [0] * n
    dp[0] = 1
    for row in obstacleGrid:
        for c in range(n):
            if row[c] == 1:
                dp[c] = 0
            elif c > 0:
                dp[c] += dp[c - 1]
    return dp[-1]`,
    javascript: `function uniquePathsWithObstacles(obstacleGrid) {
  if (!obstacleGrid.length || obstacleGrid[0][0] === 1) return 0;
  const n = obstacleGrid[0].length;
  const dp = new Array(n).fill(0);
  dp[0] = 1;
  for (const row of obstacleGrid) {
    for (let c = 0; c < n; c++) {
      if (row[c] === 1) dp[c] = 0;
      else if (c > 0) dp[c] += dp[c - 1];
    }
  }
  return dp[n - 1];
}`,
    cpp: `int uniquePathsWithObstacles(vector<vector<int>>& obstacleGrid) {
    if (obstacleGrid.empty() || obstacleGrid[0][0] == 1) return 0;
    int n = (int)obstacleGrid[0].size();
    vector<long long> dp(n, 0);
    dp[0] = 1;
    for (const auto& row : obstacleGrid) {
        for (int c = 0; c < n; c++) {
            if (row[c] == 1) dp[c] = 0;
            else if (c > 0) dp[c] += dp[c - 1];
        }
    }
    return (int)dp[n - 1];
}`,
    java: `public int uniquePathsWithObstacles(int[][] obstacleGrid) {
    if (obstacleGrid.length == 0 || obstacleGrid[0][0] == 1) return 0;
    int n = obstacleGrid[0].length;
    int[] dp = new int[n];
    dp[0] = 1;
    for (int[] row : obstacleGrid) {
        for (int c = 0; c < n; c++) {
            if (row[c] == 1) dp[c] = 0;
            else if (c > 0) dp[c] += dp[c - 1];
        }
    }
    return dp[n - 1];
}`,
  },
  'dsa-dp-19': {
    python: `def minFallingPathSum(matrix):
    n = len(matrix)
    dp = matrix[0][:]
    for r in range(1, n):
        nxt = [0] * n
        for c in range(n):
            best = dp[c]
            if c > 0:
                best = min(best, dp[c - 1])
            if c + 1 < n:
                best = min(best, dp[c + 1])
            nxt[c] = matrix[r][c] + best
        dp = nxt
    return min(dp)`,
    javascript: `function minFallingPathSum(matrix) {
  const n = matrix.length;
  let dp = [...matrix[0]];
  for (let r = 1; r < n; r++) {
    const nxt = new Array(n);
    for (let c = 0; c < n; c++) {
      let best = dp[c];
      if (c > 0) best = Math.min(best, dp[c - 1]);
      if (c + 1 < n) best = Math.min(best, dp[c + 1]);
      nxt[c] = matrix[r][c] + best;
    }
    dp = nxt;
  }
  return Math.min(...dp);
}`,
    cpp: `int minFallingPathSum(vector<vector<int>>& matrix) {
    int n = (int)matrix.size();
    vector<int> dp = matrix[0], nxt(n);
    for (int r = 1; r < n; r++) {
        for (int c = 0; c < n; c++) {
            int best = dp[c];
            if (c > 0) best = min(best, dp[c - 1]);
            if (c + 1 < n) best = min(best, dp[c + 1]);
            nxt[c] = matrix[r][c] + best;
        }
        dp.swap(nxt);
    }
    return *min_element(dp.begin(), dp.end());
}`,
    java: `public int minFallingPathSum(int[][] matrix) {
    int n = matrix.length;
    int[] dp = matrix[0].clone(), nxt = new int[n];
    for (int r = 1; r < n; r++) {
        for (int c = 0; c < n; c++) {
            int best = dp[c];
            if (c > 0) best = Math.min(best, dp[c - 1]);
            if (c + 1 < n) best = Math.min(best, dp[c + 1]);
            nxt[c] = matrix[r][c] + best;
        }
        int[] tmp = dp; dp = nxt; nxt = tmp;
    }
    int ans = dp[0];
    for (int v : dp) ans = Math.min(ans, v);
    return ans;
}`,
  },
  'dsa-dp-20': {
    python: `def numDistinct(s, t):
    m = len(t)
    dp = [0] * (m + 1)
    dp[0] = 1
    for ch in s:
        for j in range(m, 0, -1):
            if ch == t[j - 1]:
                dp[j] += dp[j - 1]
    return dp[m]`,
    javascript: `function numDistinct(s, t) {
  const m = t.length;
  const dp = new Array(m + 1).fill(0);
  dp[0] = 1;
  for (let i = 0; i < s.length; i++) {
    for (let j = m; j >= 1; j--) {
      if (s[i] === t[j - 1]) dp[j] += dp[j - 1];
    }
  }
  return dp[m];
}`,
    cpp: `int numDistinct(string s, string t) {
    int m = (int)t.size();
    vector<unsigned long long> dp(m + 1, 0);
    dp[0] = 1;
    for (char ch : s) {
        for (int j = m; j >= 1; j--) {
            if (ch == t[j - 1]) dp[j] += dp[j - 1];
        }
    }
    return (int)dp[m];
}`,
    java: `public int numDistinct(String s, String t) {
    int m = t.length();
    long[] dp = new long[m + 1];
    dp[0] = 1;
    for (int i = 0; i < s.length(); i++) {
        char ch = s.charAt(i);
        for (int j = m; j >= 1; j--) {
            if (ch == t.charAt(j - 1)) dp[j] += dp[j - 1];
        }
    }
    return (int) dp[m];
}`,
  },
  'dsa-adv-11': {
    python: `def findWords(board, words):
    trie = {}
    for w in words:
        node = trie
        for ch in w:
            node = node.setdefault(ch, {})
        node['$'] = w
    m, n = len(board), len(board[0])
    grid = [row[:] for row in board]
    res = []

    def dfs(r, c, parent):
        ch = grid[r][c]
        node = parent.get(ch)
        if node is None:
            return
        if '$' in node:
            res.append(node.pop('$'))
        grid[r][c] = '#'
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] != '#':
                dfs(nr, nc, node)
        grid[r][c] = ch
        if not node:
            parent.pop(ch)

    for r in range(m):
        for c in range(n):
            dfs(r, c, trie)
    res.sort()
    return res`,
    javascript: `function findWords(board, words) {
  const trie = {};
  for (const w of words) {
    let node = trie;
    for (const ch of w) {
      if (!node[ch]) node[ch] = {};
      node = node[ch];
    }
    node.$ = w;
  }
  const m = board.length, n = board[0].length;
  const grid = board.map((r) => [...r]);
  const res = [];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const dfs = (r, c, parent) => {
    const ch = grid[r][c];
    const node = parent[ch];
    if (!node) return;
    if (node.$) {
      res.push(node.$);
      delete node.$;
    }
    grid[r][c] = '#';
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] !== '#') {
        dfs(nr, nc, node);
      }
    }
    grid[r][c] = ch;
    if (Object.keys(node).length === 0) delete parent[ch];
  };
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) dfs(r, c, trie);
  }
  return res.sort();
}`,
    cpp: `vector<string> findWords(vector<vector<string>>& board, vector<string>& words) {
    struct Trie { int nxt[26]{}; string word; int cnt = 0; };
    vector<Trie> t(1);
    for (const string& w : words) {
        int cur = 0;
        for (char c : w) {
            int idx = c - 'a';
            if (!t[cur].nxt[idx]) { t[cur].nxt[idx] = (int)t.size(); t.emplace_back(); }
            cur = t[cur].nxt[idx]; t[cur].cnt++;
        }
        t[cur].word = w;
    }
    int m = (int)board.size(), n = (int)board[0].size();
    vector<string> res;
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    auto dfs = [&](auto&& self, int r, int c, int cur) -> int {
        string orig = board[r][c];
        int child = t[cur].nxt[orig[0] - 'a'];
        if (!child || t[child].cnt == 0) return 0;
        int found = 0;
        if (!t[child].word.empty()) { res.push_back(t[child].word); t[child].word.clear(); found++; }
        board[r][c] = "#";
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && board[nr][nc] != "#") {
                found += self(self, nr, nc, child);
            }
        }
        board[r][c] = orig;
        t[child].cnt -= found;
        return found;
    };
    for (int r = 0; r < m; r++) for (int c = 0; c < n; c++) dfs(dfs, r, c, 0);
    sort(res.begin(), res.end());
    return res;
}`,
    java: `public List<String> findWords(String[][] board, String[] words) {
    int MAXN = 1;
    for (String w : words) MAXN += w.length();
    int[][] nxt = new int[MAXN][26];
    String[] term = new String[MAXN];
    int sz = 1;
    for (String w : words) {
        int cur = 0;
        for (char c : w.toCharArray()) {
            int ci = c - 'a';
            if (nxt[cur][ci] == 0) nxt[cur][ci] = sz++;
            cur = nxt[cur][ci];
        }
        term[cur] = w;
    }
    List<String> res = new ArrayList<>();
    for (int r = 0; r < board.length; r++) {
        for (int c = 0; c < board[0].length; c++) {
            dfsTrieArray(board, r, c, 0, nxt, term, res);
        }
    }
    Collections.sort(res);
    return res;
}
private void dfsTrieArray(String[][] board, int r, int c, int cur, int[][] nxt, String[] term, List<String> res) {
    String orig = board[r][c];
    int child = nxt[cur][orig.charAt(0) - 'a'];
    if (child == 0) return;
    if (term[child] != null) { res.add(term[child]); term[child] = null; }
    board[r][c] = "#";
    int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
    for (int k = 0; k < 4; k++) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr >= 0 && nr < board.length && nc >= 0 && nc < board[0].length && !board[nr][nc].equals("#")) {
            dfsTrieArray(board, nr, nc, child, nxt, term, res);
        }
    }
    board[r][c] = orig;
}`,
  },
  'dsa-adv-12': {
    python: `def runLFUCache(capacity, ops):
    from collections import OrderedDict, defaultdict
    key_to_vf = {}
    freq_to_keys = defaultdict(OrderedDict)
    min_freq = 0
    out = []

    def touch(k):
        nonlocal min_freq
        v, f = key_to_vf[k]
        del freq_to_keys[f][k]
        if not freq_to_keys[f]:
            del freq_to_keys[f]
            if min_freq == f:
                min_freq += 1
        key_to_vf[k] = (v, f + 1)
        freq_to_keys[f + 1][k] = None
        return v

    for op in ops:
        cmd = op[0]
        k = int(op[1])
        if cmd == 'get':
            out.append(touch(k) if k in key_to_vf else -1)
        elif cmd == 'put' and capacity > 0:
            v = int(op[2])
            if k in key_to_vf:
                key_to_vf[k] = (v, key_to_vf[k][1])
                touch(k)
            else:
                if len(key_to_vf) >= capacity:
                    evict_k, _ = freq_to_keys[min_freq].popitem(last=False)
                    if not freq_to_keys[min_freq]:
                        del freq_to_keys[min_freq]
                    del key_to_vf[evict_k]
                key_to_vf[k] = (v, 1)
                freq_to_keys[1][k] = None
                min_freq = 1
    return out`,
    javascript: `function runLFUCache(capacity, ops) {
  const keyToVF = new Map();
  const freqToKeys = new Map();
  let minFreq = 0;
  const out = [];
  const touch = (k) => {
    const entry = keyToVF.get(k);
    const oldF = entry.f;
    const bucket = freqToKeys.get(oldF);
    bucket.delete(k);
    if (bucket.size === 0) {
      freqToKeys.delete(oldF);
      if (minFreq === oldF) minFreq++;
    }
    entry.f = oldF + 1;
    if (!freqToKeys.has(entry.f)) freqToKeys.set(entry.f, new Set());
    freqToKeys.get(entry.f).add(k);
    return entry.v;
  };
  for (const op of ops) {
    const cmd = op[0];
    const k = Number(op[1]);
    if (cmd === 'get') {
      out.push(keyToVF.has(k) ? touch(k) : -1);
    } else if (cmd === 'put' && capacity > 0) {
      const v = Number(op[2]);
      if (keyToVF.has(k)) {
        keyToVF.get(k).v = v;
        touch(k);
      } else {
        if (keyToVF.size >= capacity) {
          const minBucket = freqToKeys.get(minFreq);
          const evictK = minBucket.values().next().value;
          minBucket.delete(evictK);
          if (minBucket.size === 0) freqToKeys.delete(minFreq);
          keyToVF.delete(evictK);
        }
        keyToVF.set(k, { v, f: 1 });
        if (!freqToKeys.has(1)) freqToKeys.set(1, new Set());
        freqToKeys.get(1).add(k);
        minFreq = 1;
      }
    }
  }
  return out;
}`,
    cpp: `vector<int> runLFUCache(int capacity, vector<vector<string>>& ops) {
    unordered_map<int, pair<int, int>> kvf;
    unordered_map<int, list<int>> buckets;
    unordered_map<int, list<int>::iterator> pos;
    int minF = 0;
    vector<int> out;
    auto touch = [&](int k) -> int {
        auto [v, f] = kvf[k];
        buckets[f].erase(pos[k]);
        if (buckets[f].empty()) {
            buckets.erase(f);
            if (minF == f) minF++;
        }
        kvf[k].second = f + 1;
        buckets[f + 1].push_back(k);
        pos[k] = prev(buckets[f + 1].end());
        return v;
    };
    for (const auto& op : ops) {
        int k = stoi(op[1]);
        if (op[0] == "get") out.push_back(kvf.count(k) ? touch(k) : -1);
        else if (op[0] == "put" && capacity > 0) {
            int v = stoi(op[2]);
            if (kvf.count(k)) { kvf[k].first = v; touch(k); }
            else {
                if ((int)kvf.size() >= capacity) {
                    int ev = buckets[minF].front();
                    buckets[minF].pop_front();
                    if (buckets[minF].empty()) buckets.erase(minF);
                    pos.erase(ev); kvf.erase(ev);
                }
                kvf[k] = {v, 1};
                buckets[1].push_back(k);
                pos[k] = prev(buckets[1].end());
                minF = 1;
            }
        }
    }
    return out;
}`,
    java: `public int[] runLFUCache(int capacity, String[][] ops) {
    Map<Integer, int[]> kvf = new HashMap<>();
    Map<Integer, LinkedHashSet<Integer>> buckets = new HashMap<>();
    int minF = 0;
    List<Integer> out = new ArrayList<>();
    for (String[] op : ops) {
        int k = Integer.parseInt(op[1]);
        if (op[0].equals("get")) {
            if (!kvf.containsKey(k)) { out.add(-1); continue; }
            int[] entry = kvf.get(k);
            buckets.get(entry[1]).remove(k);
            if (buckets.get(entry[1]).isEmpty() && minF == entry[1]) minF++;
            entry[1]++;
            buckets.computeIfAbsent(entry[1], x -> new LinkedHashSet<>()).add(k);
            out.add(entry[0]);
        } else if (op[0].equals("put") && capacity > 0) {
            int v = Integer.parseInt(op[2]);
            if (kvf.containsKey(k)) {
                int[] entry = kvf.get(k);
                entry[0] = v;
                buckets.get(entry[1]).remove(k);
                if (buckets.get(entry[1]).isEmpty() && minF == entry[1]) minF++;
                entry[1]++;
                buckets.computeIfAbsent(entry[1], x -> new LinkedHashSet<>()).add(k);
            } else {
                if (kvf.size() >= capacity) {
                    int ev = buckets.get(minF).iterator().next();
                    buckets.get(minF).remove(ev);
                    kvf.remove(ev);
                }
                kvf.put(k, new int[]{v, 1});
                buckets.computeIfAbsent(1, x -> new LinkedHashSet<>()).add(k);
                minF = 1;
            }
        }
    }
    return out.stream().mapToInt(Integer::intValue).toArray();
}`,
  },
  'dsa-adv-13': {
    python: `def longestIncreasingPath(matrix):
    if not matrix or not matrix[0]:
        return 0
    m, n = len(matrix), len(matrix[0])
    memo = [[0] * n for _ in range(m)]

    def dfs(r, c):
        if memo[r][c]:
            return memo[r][c]
        best = 1
        cur = matrix[r][c]
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and matrix[nr][nc] > cur:
                best = max(best, 1 + dfs(nr, nc))
        memo[r][c] = best
        return best

    return max(dfs(r, c) for r in range(m) for c in range(n))`,
    javascript: `function longestIncreasingPath(matrix) {
  if (!matrix.length || !matrix[0].length) return 0;
  const m = matrix.length, n = matrix[0].length;
  const memo = Array.from({ length: m }, () => new Int32Array(n));
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const dfs = (r, c) => {
    if (memo[r][c] !== 0) return memo[r][c];
    let best = 1;
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && matrix[nr][nc] > matrix[r][c]) {
        best = Math.max(best, 1 + dfs(nr, nc));
      }
    }
    memo[r][c] = best;
    return best;
  };
  let ans = 0;
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) ans = Math.max(ans, dfs(r, c));
  }
  return ans;
}`,
    cpp: `int longestIncreasingPath(vector<vector<int>>& matrix) {
    if (matrix.empty() || matrix[0].empty()) return 0;
    int m = (int)matrix.size(), n = (int)matrix[0].size(), ans = 0;
    vector<vector<int>> memo(m, vector<int>(n, 0));
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    auto dfs = [&](auto&& self, int r, int c) -> int {
        if (memo[r][c]) return memo[r][c];
        int best = 1;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && matrix[nr][nc] > matrix[r][c]) {
                best = max(best, 1 + self(self, nr, nc));
            }
        }
        return memo[r][c] = best;
    };
    for (int r = 0; r < m; r++) for (int c = 0; c < n; c++) ans = max(ans, dfs(dfs, r, c));
    return ans;
}`,
    java: `public int longestIncreasingPath(int[][] matrix) {
    if (matrix.length == 0 || matrix[0].length == 0) return 0;
    int m = matrix.length, n = matrix[0].length, ans = 0;
    int[][] memo = new int[m][n];
    for (int r = 0; r < m; r++) for (int c = 0; c < n; c++) ans = Math.max(ans, dfsLIP(matrix, r, c, memo));
    return ans;
}
private int dfsLIP(int[][] mat, int r, int c, int[][] memo) {
    if (memo[r][c] != 0) return memo[r][c];
    int best = 1;
    int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
    for (int k = 0; k < 4; k++) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr >= 0 && nr < mat.length && nc >= 0 && nc < mat[0].length && mat[nr][nc] > mat[r][c]) {
            best = Math.max(best, 1 + dfsLIP(mat, nr, nc, memo));
        }
    }
    return memo[r][c] = best;
}`,
  },
  'dsa-adv-14': {
    python: `def autocompleteTop3(sentences, times, prefix):
    matches = [(-t, s) for s, t in zip(sentences, times) if s.startswith(prefix)]
    matches.sort()
    return [s for _, s in matches[:3]]`,
    javascript: `function autocompleteTop3(sentences, times, prefix) {
  const matches = [];
  for (let i = 0; i < sentences.length; i++) {
    if (sentences[i].startsWith(prefix)) {
      matches.push([times[i], sentences[i]]);
    }
  }
  matches.sort((a, b) => (b[0] !== a[0] ? b[0] - a[0] : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
  return matches.slice(0, 3).map((x) => x[1]);
}`,
    cpp: `vector<string> autocompleteTop3(vector<string>& sentences, vector<int>& times, string prefix) {
    vector<pair<int, string>> matches;
    for (int i = 0; i < (int)sentences.size(); i++) {
        if (sentences[i].compare(0, prefix.size(), prefix) == 0) {
            matches.emplace_back(-times[i], sentences[i]);
        }
    }
    sort(matches.begin(), matches.end());
    vector<string> res;
    for (int i = 0; i < min(3, (int)matches.size()); i++) res.push_back(matches[i].second);
    return res;
}`,
    java: `public List<String> autocompleteTop3(String[] sentences, int[] times, String prefix) {
    List<Integer> idxs = new ArrayList<>();
    for (int i = 0; i < sentences.length; i++) {
        if (sentences[i].startsWith(prefix)) idxs.add(i);
    }
    idxs.sort((a, b) -> times[b] != times[a] ? Integer.compare(times[b], times[a]) : sentences[a].compareTo(sentences[b]));
    List<String> res = new ArrayList<>();
    for (int i = 0; i < Math.min(3, idxs.size()); i++) res.add(sentences[idxs.get(i)]);
    return res;
}`,
  },
  'dsa-adv-15': {
    python: `def bookEvents(bookings):
    from bisect import bisect_right
    starts = []
    ends = []
    res = []
    for s, e in bookings:
        idx = bisect_right(starts, s)
        conflict = (idx > 0 and ends[idx - 1] > s) or (idx < len(starts) and starts[idx] < e)
        if conflict:
            res.append(False)
        else:
            starts.insert(idx, s)
            ends.insert(idx, e)
            res.append(True)
    return res`,
    javascript: `function bookEvents(bookings) {
  const calendar = [];
  const res = [];
  for (const [s, e] of bookings) {
    let lo = 0, hi = calendar.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (calendar[mid][0] <= s) lo = mid + 1;
      else hi = mid;
    }
    const prevConflict = lo > 0 && calendar[lo - 1][1] > s;
    const nextConflict = lo < calendar.length && calendar[lo][0] < e;
    if (prevConflict || nextConflict) {
      res.push(false);
    } else {
      calendar.splice(lo, 0, [s, e]);
      res.push(true);
    }
  }
  return res;
}`,
    cpp: `vector<bool> bookEvents(vector<vector<int>>& bookings) {
    map<int, int> cal;
    vector<bool> res;
    res.reserve(bookings.size());
    for (const auto& b : bookings) {
        int s = b[0], e = b[1];
        auto nxt = cal.lower_bound(s);
        bool ok = (nxt == cal.end() || nxt->first >= e) &&
                  (nxt == cal.begin() || prev(nxt)->second <= s);
        if (ok) cal[s] = e;
        res.push_back(ok);
    }
    return res;
}`,
    java: `public boolean[] bookEvents(int[][] bookings) {
    TreeMap<Integer, Integer> cal = new TreeMap<>();
    boolean[] res = new boolean[bookings.length];
    for (int i = 0; i < bookings.length; i++) {
        int s = bookings[i][0], e = bookings[i][1];
        Integer prev = cal.floorKey(s), nxt = cal.ceilingKey(s);
        boolean ok = (prev == null || cal.get(prev) <= s) && (nxt == null || e <= nxt);
        if (ok) cal.put(s, e);
        res[i] = ok;
    }
    return res;
}`,
  },
  'dsa-adv-16': {
    python: `def replaceWords(dictionary, sentence):
    trie = {}
    for root in dictionary:
        node = trie
        for ch in root:
            node = node.setdefault(ch, {})
        node['$'] = root

    def shorten(word):
        node = trie
        for ch in word:
            if '$' in node:
                return node['$']
            if ch not in node:
                break
            node = node[ch]
        return node.get('$', word)

    return ' '.join(shorten(w) for w in sentence.split(' '))`,
    javascript: `function replaceWords(dictionary, sentence) {
  const trie = {};
  for (const root of dictionary) {
    let node = trie;
    for (const ch of root) {
      if (!node[ch]) node[ch] = {};
      node = node[ch];
    }
    node.$ = root;
  }
  return sentence
    .split(' ')
    .map((word) => {
      let node = trie;
      for (const ch of word) {
        if (node.$) return node.$;
        if (!node[ch]) return word;
        node = node[ch];
      }
      return node.$ ?? word;
    })
    .join(' ');
}`,
    cpp: `string replaceWords(vector<string>& dictionary, string sentence) {
    struct Node { int nxt[26]{}; string word; };
    vector<Node> trie(1);
    for (const string& root : dictionary) {
        int cur = 0;
        for (char c : root) {
            int idx = c - 'a';
            if (!trie[cur].nxt[idx]) { trie[cur].nxt[idx] = (int)trie.size(); trie.emplace_back(); }
            cur = trie[cur].nxt[idx];
        }
        trie[cur].word = root;
    }
    string res, word;
    istringstream iss(sentence);
    while (iss >> word) {
        if (!res.empty()) res.push_back(' ');
        int cur = 0;
        string rep = word;
        for (char c : word) {
            if (!trie[cur].word.empty()) { rep = trie[cur].word; break; }
            int nxt = trie[cur].nxt[c - 'a'];
            if (!nxt) break;
            cur = nxt;
            if (!trie[cur].word.empty()) { rep = trie[cur].word; break; }
        }
        res += rep;
    }
    return res;
}`,
    java: `public String replaceWords(String[] dictionary, String sentence) {
    Set<String> roots = new HashSet<>(Arrays.asList(dictionary));
    StringBuilder out = new StringBuilder();
    for (String w : sentence.split(" ")) {
        if (out.length() > 0) out.append(' ');
        String rep = w;
        for (int len = 1; len <= w.length(); len++) {
            String pref = w.substring(0, len);
            if (roots.contains(pref)) { rep = pref; break; }
        }
        out.append(rep);
    }
    return out.toString();
}`,
  },
  'dsa-adv-17': {
    python: `def canAttendMeetings(intervals):
    ordered = sorted(intervals)
    for i in range(1, len(ordered)):
        if ordered[i][0] < ordered[i - 1][1]:
            return False
    return True`,
    javascript: `function canAttendMeetings(intervals) {
  const ordered = [...intervals].sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ordered.length; i++) {
    if (ordered[i][0] < ordered[i - 1][1]) return false;
  }
  return true;
}`,
    cpp: `bool canAttendMeetings(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    for (int i = 1; i < (int)intervals.size(); i++) {
        if (intervals[i][0] < intervals[i - 1][1]) return false;
    }
    return true;
}`,
    java: `public boolean canAttendMeetings(int[][] intervals) {
    Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
    for (int i = 1; i < intervals.length; i++) {
        if (intervals[i][0] < intervals[i - 1][1]) return false;
    }
    return true;
}`,
  },
  'dsa-adv-18': {
    python: `def carPooling(trips, capacity):
    events = []
    for num, start, end in trips:
        events.append((start, num))
        events.append((end, -num))
    events.sort()
    load = 0
    for _, delta in events:
        load += delta
        if load > capacity:
            return False
    return True`,
    javascript: `function carPooling(trips, capacity) {
  const events = [];
  for (const [num, start, end] of trips) {
    events.push([start, num], [end, -num]);
  }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let load = 0;
  for (const [, delta] of events) {
    load += delta;
    if (load > capacity) return false;
  }
  return true;
}`,
    cpp: `bool carPooling(vector<vector<int>>& trips, int capacity) {
    vector<pair<int, int>> events;
    events.reserve(trips.size() * 2);
    for (const auto& t : trips) {
        events.emplace_back(t[1], t[0]);
        events.emplace_back(t[2], -t[0]);
    }
    sort(events.begin(), events.end());
    int load = 0;
    for (auto [_, delta] : events) {
        load += delta;
        if (load > capacity) return false;
    }
    return true;
}`,
    java: `public boolean carPooling(int[][] trips, int capacity) {
    int[][] events = new int[trips.length * 2][2];
    for (int i = 0; i < trips.length; i++) {
        events[2 * i] = new int[]{trips[i][1], trips[i][0]};
        events[2 * i + 1] = new int[]{trips[i][2], -trips[i][0]};
    }
    Arrays.sort(events, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    int load = 0;
    for (int[] ev : events) {
        load += ev[1];
        if (load > capacity) return false;
    }
    return true;
}`,
  },
  'dsa-adv-19': {
    python: `def gameOfLife(board):
    m, n = len(board), len(board[0])
    grid = [row[:] for row in board]
    for r in range(m):
        for c in range(n):
            live = 0
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr == 0 and dc == 0:
                        continue
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < m and 0 <= nc < n and (grid[nr][nc] & 1):
                        live += 1
            if (grid[r][c] & 1) and live in (2, 3):
                grid[r][c] |= 2
            elif (grid[r][c] & 1) == 0 and live == 3:
                grid[r][c] |= 2
    for r in range(m):
        for c in range(n):
            grid[r][c] >>= 1
    return grid`,
    javascript: `function gameOfLife(board) {
  const m = board.length, n = board[0].length;
  const grid = board.map((r) => [...r]);
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      let live = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < m && nc >= 0 && nc < n && (grid[nr][nc] & 1)) live++;
        }
      }
      if ((grid[r][c] & 1) === 1 && (live === 2 || live === 3)) grid[r][c] |= 2;
      else if ((grid[r][c] & 1) === 0 && live === 3) grid[r][c] |= 2;
    }
  }
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) grid[r][c] >>= 1;
  }
  return grid;
}`,
    cpp: `vector<vector<int>> gameOfLife(vector<vector<int>>& board) {
    int m = (int)board.size(), n = (int)board[0].size();
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            int live = 0;
            for (int dr = -1; dr <= 1; dr++) {
                for (int dc = -1; dc <= 1; dc++) {
                    if (dr == 0 && dc == 0) continue;
                    int nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nr < m && nc >= 0 && nc < n && (board[nr][nc] & 1)) live++;
                }
            }
            if ((board[r][c] & 1) && (live == 2 || live == 3)) board[r][c] |= 2;
            else if (!(board[r][c] & 1) && live == 3) board[r][c] |= 2;
        }
    }
    for (int r = 0; r < m; r++) for (int c = 0; c < n; c++) board[r][c] >>= 1;
    return board;
}`,
    java: `public int[][] gameOfLife(int[][] board) {
    int m = board.length, n = board[0].length;
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            int live = 0;
            for (int dr = -1; dr <= 1; dr++) {
                for (int dc = -1; dc <= 1; dc++) {
                    if (dr == 0 && dc == 0) continue;
                    int nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nr < m && nc >= 0 && nc < n && (board[nr][nc] & 1) == 1) live++;
                }
            }
            if ((board[r][c] & 1) == 1 && (live == 2 || live == 3)) board[r][c] |= 2;
            else if ((board[r][c] & 1) == 0 && live == 3) board[r][c] |= 2;
        }
    }
    for (int r = 0; r < m; r++) for (int c = 0; c < n; c++) board[r][c] >>= 1;
    return board;
}`,
  },
  'dsa-adv-20': {
    python: `def countSquares(matrix):
    m, n = len(matrix), len(matrix[0])
    dp = [0] * (n + 1)
    total = 0
    for r in range(m):
        prev_diag = 0
        for c in range(1, n + 1):
            temp = dp[c]
            if matrix[r][c - 1] == 1:
                dp[c] = 1 + min(prev_diag, dp[c], dp[c - 1])
                total += dp[c]
            else:
                dp[c] = 0
            prev_diag = temp
    return total`,
    javascript: `function countSquares(matrix) {
  const m = matrix.length, n = matrix[0].length;
  const dp = new Int32Array(n + 1);
  let total = 0;
  for (let r = 0; r < m; r++) {
    let prevDiag = 0;
    for (let c = 1; c <= n; c++) {
      const temp = dp[c];
      if (matrix[r][c - 1] === 1) {
        dp[c] = 1 + Math.min(prevDiag, dp[c], dp[c - 1]);
        total += dp[c];
      } else {
        dp[c] = 0;
      }
      prevDiag = temp;
    }
  }
  return total;
}`,
    cpp: `int countSquares(vector<vector<int>>& matrix) {
    int m = (int)matrix.size(), n = (int)matrix[0].size(), total = 0;
    vector<int> dp(n + 1, 0);
    for (int r = 0; r < m; r++) {
        int prevDiag = 0;
        for (int c = 1; c <= n; c++) {
            int temp = dp[c];
            if (matrix[r][c - 1] == 1) {
                dp[c] = 1 + min({prevDiag, dp[c], dp[c - 1]});
                total += dp[c];
            } else dp[c] = 0;
            prevDiag = temp;
        }
    }
    return total;
}`,
    java: `public int countSquares(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length, total = 0;
    int[] dp = new int[n + 1];
    for (int r = 0; r < m; r++) {
        int prevDiag = 0;
        for (int c = 1; c <= n; c++) {
            int temp = dp[c];
            if (matrix[r][c - 1] == 1) {
                dp[c] = 1 + Math.min(prevDiag, Math.min(dp[c], dp[c - 1]));
                total += dp[c];
            } else dp[c] = 0;
            prevDiag = temp;
        }
    }
    return total;
}`,
  },
};
