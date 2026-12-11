export type DiagnosticCategory = 'logic' | 'complexity' | 'core_cs';

export interface DiagnosticQuestion {
  id: string;
  category: DiagnosticCategory;
  categoryLabel: string;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  // 4 Questions — Programming Logic & Dry-Run Tracing
  {
    id: 'diag-01',
    category: 'logic',
    categoryLabel: 'Programming Logic & Tracing',
    prompt: 'What does this loop print when arr = [2, 4, 6, 8]?',
    codeSnippet: `let sum = 0;
for (let i = 0; i < arr.length; i += 2) {
  sum += arr[i];
}
console.log(sum);`,
    options: ['6', '8', '12', '20'],
    correctIndex: 1,
  },
  {
    id: 'diag-02',
    category: 'logic',
    categoryLabel: 'Programming Logic & Tracing',
    prompt: 'What is the return value of f(4)?',
    codeSnippet: `function f(n) {
  if (n <= 1) return 1;
  return n + f(n - 2);
}`,
    options: ['4', '6', '7', '10'],
    correctIndex: 2,
  },
  {
    id: 'diag-03',
    category: 'logic',
    categoryLabel: 'Programming Logic & Tracing',
    prompt: 'After executing this in-place swap on nums = [10, 20, 30, 40], what is nums?',
    codeSnippet: `let l = 0, r = nums.length - 1;
while (l < r) {
  [nums[l], nums[r]] = [nums[r], nums[l]];
  l++;
  r--;
}`,
    options: [
      '[40, 20, 30, 10]',
      '[40, 30, 20, 10]',
      '[20, 10, 40, 30]',
      '[10, 20, 30, 40]',
    ],
    correctIndex: 1,
  },
  {
    id: 'diag-04',
    category: 'logic',
    categoryLabel: 'Programming Logic & Tracing',
    prompt: 'What is the output of s.slice(1, 4) when s = "placement"?',
    options: ['"pla"', '"lac"', '"lace"', '"ace"'],
    correctIndex: 1,
  },

  // 4 Questions — Complexity & Data Structure Selection
  {
    id: 'diag-05',
    category: 'complexity',
    categoryLabel: 'Complexity & Data Structures',
    prompt: 'What is the time complexity of finding if any two numbers in an unsorted array of size N sum to K using a HashMap?',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N^2)'],
    correctIndex: 2,
  },
  {
    id: 'diag-06',
    category: 'complexity',
    categoryLabel: 'Complexity & Data Structures',
    prompt: 'Given N <= 10^5 and a sorted array, which time complexity reliably passes a 1-second time limit (~10^8 ops)?',
    options: ['O(2^N)', 'O(N^2)', 'O(N log N)', 'O(N^3)'],
    correctIndex: 2,
  },
  {
    id: 'diag-07',
    category: 'complexity',
    categoryLabel: 'Complexity & Data Structures',
    prompt: 'Which data structure is best suited for validating balanced parentheses "({[]})" in a single pass?',
    options: ['Queue', 'Stack', 'Binary Heap', 'Adjacency Matrix'],
    correctIndex: 1,
  },
  {
    id: 'diag-08',
    category: 'complexity',
    categoryLabel: 'Complexity & Data Structures',
    prompt: 'What is the worst-case time complexity of Binary Search on a sorted array of N elements?',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
    correctIndex: 1,
  },

  // 4 Questions — Core CS & Analytical Problem Solving
  {
    id: 'diag-09',
    category: 'core_cs',
    categoryLabel: 'Core CS & Analytical',
    prompt: 'In SQL, which JOIN returns all rows from the left table even when there is no matching row in the right table?',
    options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'NATURAL INNER JOIN'],
    correctIndex: 1,
  },
  {
    id: 'diag-10',
    category: 'core_cs',
    categoryLabel: 'Core CS & Analytical',
    prompt: 'In OOP, when a subclass provides its own implementation of a method defined in its parent class with the same signature, what is this called?',
    options: [
      'Method Overloading',
      'Method Overriding',
      'Encapsulation',
      'Constructor Chaining',
    ],
    correctIndex: 1,
  },
  {
    id: 'diag-11',
    category: 'core_cs',
    categoryLabel: 'Core CS & Analytical',
    prompt: 'You need to process tasks strictly in First-In, First-Out (FIFO) order, such as level-order traversal of a tree. Which structure fits?',
    options: ['Stack', 'Queue', 'Trie', 'Disjoint Set'],
    correctIndex: 1,
  },
  {
    id: 'diag-12',
    category: 'core_cs',
    categoryLabel: 'Core CS & Analytical',
    prompt: 'An array function works on [1, 2, 3] and [5, 5, 5] but crashes on []. Which engineering habit catches this before submission?',
    options: [
      'Replacing loops with recursion',
      'Testing boundary & empty-input edge cases',
      'Increasing integer bit width',
      'Sorting the array twice',
    ],
    correctIndex: 1,
  },
];

export type PaceTier = 'foundation' | 'standard' | 'accelerated';

export interface DiagnosticGradingResult {
  diagnostic_score: number;
  diagnostic_breakdown: Record<DiagnosticCategory, number>;
  pace_tier: PaceTier;
  daily_problem_target: number;
  estimated_timeline: string;
  recommended_focus: string;
}

export function gradeDiagnostic(
  answers: Array<{ question_id: string; selected_index: number | null }>
): DiagnosticGradingResult {
  const answerMap = new Map<string, number | null>();
  for (const ans of answers) {
    answerMap.set(ans.question_id, ans.selected_index);
  }

  const breakdown: Record<DiagnosticCategory, number> = {
    logic: 0,
    complexity: 0,
    core_cs: 0,
  };

  let score = 0;
  for (const q of DIAGNOSTIC_QUESTIONS) {
    const picked = answerMap.get(q.id);
    if (picked !== null && picked !== undefined && picked === q.correctIndex) {
      score += 1;
      breakdown[q.category] += 1;
    }
  }

  if (score <= 4) {
    return {
      diagnostic_score: score,
      diagnostic_breakdown: breakdown,
      pace_tier: 'foundation',
      daily_problem_target: 2,
      estimated_timeline: '12–14 Weeks',
      recommended_focus:
        'Start with Week 1 Complexity & Arrays; lean on Step-by-Step SVG Visualizers and Hint 1 before coding.',
    };
  }

  if (score <= 8) {
    return {
      diagnostic_score: score,
      diagnostic_breakdown: breakdown,
      pace_tier: 'standard',
      daily_problem_target: 3,
      estimated_timeline: '9–10 Weeks',
      recommended_focus:
        'Target steady pattern mastery across all 12 topics and re-solve hint-assisted problems cleanly.',
    };
  }

  return {
    diagnostic_score: score,
    diagnostic_breakdown: breakdown,
    pace_tier: 'accelerated',
    daily_problem_target: 4,
    estimated_timeline: '6–8 Weeks',
    recommended_focus:
      'Attempt Medium/Hard problems without hints first and use Top 100 Revision mode for interview sprints.',
  };
}
