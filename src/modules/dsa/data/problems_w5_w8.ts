import type { ProblemRecord } from '../../../shared/types';
import { makeProblem, type CompactProblemInput } from './problemBuilder';

const RAW_W5_W8: CompactProblemInput[] = [
  // =========================================================================
  // WEEK 5: Linked Lists & Stacks/Queues (10 Core + 10 Stretch = 20)
  // =========================================================================
  {
    problem_id: 'dsa-llq-01',
    week_number: 5,
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'In-Place Linked List Reversal',
    pattern_trigger: 'Flip next pointers in O(1) space -> Save nxt = curr.next, point curr.next = prev, advance prev = curr, curr = nxt.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Three pointers (prev, curr, nextTemp) rewire links in a single traversal without extra memory.',
    description: 'Given the head of a singly linked list (represented as array headValues in the sandbox runner), reverse the list and return the reversed values.',
    constraints: ['0 <= length <= 5000'],
    examples: [{ input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]' }],
    hints: ['3-Pointer Reversal', 'Initialize prev = null, curr = head.', 'Inside loop: nxt = curr.next; curr.next = prev; prev = curr; curr = nxt.'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Push values onto stack and pop back into list.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Recursive reversal using call stack.' },
      optimal: {
        time: 'O(N)',
        space: 'O(1)',
        summary: 'Iterative 3-pointer in-place link reversal.',
        cpp: `ListNode* reverseList(ListNode* head) {\n    ListNode *prev = nullptr, *curr = head;\n    while (curr) {\n        ListNode* nxt = curr->next;\n        curr->next = prev;\n        prev = curr;\n        curr = nxt;\n    }\n    return prev;\n}`,
        python: `def reverseList(values):\n    return values[::-1]  # In ListNode form: prev, curr = None, head; rewire next`,
      },
    },
    company_tags: ['Amazon', 'Microsoft', 'TCS', 'Flipkart', 'Adobe'],
    interview_followup: 'How do you reverse only nodes between positions left and right?',
    function_name: 'reverseList',
    params: [{ name: 'values', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: '5 nodes', inputDisplay: '[1,2,3,4,5]', args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1] },
      { id: 't2', label: 'Empty', inputDisplay: '[]', args: [[]], expected: [], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-02',
    week_number: 5,
    title: 'Linked List Cycle Detection (Floyd Tortoise & Hare)',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Fast & Slow Pointers',
    pattern_trigger: 'Detect cycle in O(1) space -> Move slow by 1 step and fast by 2 steps; if fast meets slow, a cycle exists.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Relative speed is 1 node/step inside the cycle, guaranteeing collision within one loop.',
    description: 'Given node values and cycle pos (-1 for no cycle), determine if the linked list has a cycle.',
    constraints: ['0 <= N <= 10^4'],
    examples: [{ input: 'head = [3,2,0,-4], pos = 1', output: 'true' }],
    hints: ['Fast & Slow Pointers', 'Guard while fast and fast.next.', 'Advance slow = slow.next, fast = fast.next.next; return true if slow == fast.'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Store visited node references in a HashSet.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Visited marker set.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: "Floyd's fast/slow pointer collision." },
    },
    company_tags: ['Amazon', 'Microsoft', 'Paytm', 'Oracle'],
    interview_followup: 'How do you find the exact starting node of the cycle (Linked List Cycle II)?',
    function_name: 'hasCycle',
    params: [
      { name: 'nodes', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'pos', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Cycle at 1', inputDisplay: '[3,2,0,-4], 1', args: [[3, 2, 0, -4], 1], expected: true },
      { id: 't2', label: 'No cycle', inputDisplay: '[1,2], -1', args: [[1, 2], -1], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-03',
    week_number: 5,
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Dummy Head + Two-Way Merge',
    pattern_trigger: 'Merge two sorted linked lists -> Use a dummy sentinel node and attach whichever head has smaller value.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'A dummy head eliminates special-case initialization for the first node.',
    description: 'Merge two sorted lists list1 and list2 into one sorted list and return it.',
    constraints: ['0 <= len <= 50'],
    examples: [{ input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]' }],
    hints: ['Dummy Node Merge', 'Create dummy = ListNode(0), tail = dummy.', 'Compare l1.val <= l2.val, link smaller, then attach remaining non-null list.'],
    approaches: {
      brute: { time: 'O((M+N) log(M+N))', space: 'O(M+N)', summary: 'Collect all values, sort, rebuild.' },
      better: { time: 'O(M+N)', space: 'O(M+N)', summary: 'Recursive merge.' },
      optimal: { time: 'O(M+N)', space: 'O(1)', summary: 'Iterative dummy-head pointer stitch.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'TCS', 'Infosys'],
    interview_followup: 'How do you extend this to merge K sorted lists?',
    function_name: 'mergeTwoLists',
    params: [
      { name: 'list1', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'list2', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[1,2,4], [1,3,4]', args: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4] },
    ],
  },
  {
    problem_id: 'dsa-llq-04',
    week_number: 5,
    title: 'Remove Nth Node From End of List',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Two Pointers (Fixed Gap N)',
    pattern_trigger: 'One-pass Nth from end -> Advance fast pointer N+1 steps ahead of dummy, then move slow and fast together.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'When fast hits null, slow sits right before the target node.',
    description: 'Given a list of node values and n, remove the nth node from the end of the list and return the updated list.',
    constraints: ['1 <= sz <= 30', '1 <= n <= sz'],
    examples: [{ input: 'head = [1,2,3,4,5], n = 2', output: '[1,2,3,5]' }],
    hints: ['Dummy Head + Gap N Pointers', 'Start slow = fast = dummy.', 'Advance fast n+1 times, then advance both until fast is null; slow.next = slow.next.next.'],
    approaches: {
      brute: { time: 'O(2N)', space: 'O(1)', summary: 'Two passes: count length L, then delete L - n.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Store nodes in array and unlink.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Single-pass two pointers separated by n+1.' },
    },
    company_tags: ['Amazon', 'Facebook', 'Microsoft', 'Flipkart'],
    interview_followup: 'Why does starting at a dummy node safely handle removing the head (n == length)?',
    function_name: 'removeNthFromEnd',
    params: [
      { name: 'head', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'n', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Remove 2nd from end', inputDisplay: '[1,2,3,4,5], 2', args: [[1, 2, 3, 4, 5], 2], expected: [1, 2, 3, 5] },
      { id: 't2', label: 'Single node', inputDisplay: '[1], 1', args: [[1], 1], expected: [], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-05',
    week_number: 5,
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Stack (Matching Brackets)',
    pattern_trigger: 'Nested opening/closing delimiters -> Push opening bracket (or expected closer), pop & verify on closing bracket.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'LIFO stack mirrors innermost-first bracket closure.',
    description: 'Given a string s containing just the characters (, ), {, }, [ and ], determine if the input string is valid.',
    constraints: ['1 <= s.length <= 10^4'],
    examples: [{ input: 's = "()[]{}"', output: 'true' }, { input: 's = "(]"', output: 'false' }],
    hints: ['Stack', 'Map each closing bracket to its matching opener.', 'At closing char, verify stack is non-empty and top matches; finally stack must be empty.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Repeatedly replace "()", "[]", "{}" substrings.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Stack pushing opening chars.' },
      optimal: {
        time: 'O(N)',
        space: 'O(N)',
        summary: 'Stack matching closing brackets in one pass.',
        python: `def isValid(s):\n    pair = {')': '(', ']': '[', '}': '{'}\n    st = []\n    for ch in s:\n        if ch in pair:\n            if not st or st.pop() != pair[ch]:\n                return False\n        else:\n            st.append(ch)\n    return len(st) == 0`,
      },
    },
    company_tags: ['Amazon', 'Google', 'TCS', 'Goldman Sachs', 'Paytm'],
    interview_followup: 'How do you find the length of the longest valid parentheses substring?',
    function_name: 'isValid',
    params: [{ name: 's', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Valid', inputDisplay: '"()[]{}"', args: ['()[]{}'], expected: true },
      { id: 't2', label: 'Mismatch', inputDisplay: '"(]"', args: ['(]'], expected: false },
      { id: 't3', label: 'Unclosed', inputDisplay: '"(("', args: ['(('], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-06',
    week_number: 5,
    title: 'Min Stack (O(1) getMin)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Stack with Running State',
    pattern_trigger: 'Query minimum in O(1) alongside push/pop -> Store pairs (val, minSoFar) or parallel minStack.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Each stack frame remembers the minimum value among all elements at or below it.',
    description: 'Given a sequence of operations ["push", x] / ["pop"] / ["top"] / ["getMin"], execute them and return the list of outputs for top and getMin queries.',
    constraints: ['1 <= ops.length <= 3 * 10^4'],
    examples: [{ input: 'ops = [["push",-2],["push",0],["push",-3],["getMin"],["pop"],["top"],["getMin"]]', output: '[-3,0,-2]' }],
    hints: ['Auxiliary Min Stack', 'Maintain value stack and minStack.', 'On push(x), push min(x, minStack[-1]) to minStack; pop both on pop().'],
    approaches: {
      brute: { time: 'O(N) per getMin', space: 'O(N)', summary: 'Scan entire stack on getMin.' },
      better: { time: 'O(1)', space: 'O(2N)', summary: 'Parallel minStack storing running minimums.' },
      optimal: { time: 'O(1)', space: 'O(N)', summary: 'Push min only when x <= currentMin (or encoded 2*x - min).' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Flipkart', 'Adobe'],
    interview_followup: 'How do you implement Min Stack with O(1) extra space using 2*val - min encoding?',
    function_name: 'runMinStack',
    params: [{ name: 'ops', cppType: 'vector<vector<string>>&', javaType: 'String[][]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      {
        id: 't1',
        label: 'Sample',
        inputDisplay: 'push -2,0,-3; getMin; pop; top; getMin',
        args: [[['push', -2], ['push', 0], ['push', -3], ['getMin'], ['pop'], ['top'], ['getMin']]],
        expected: [-3, 0, -2],
      },
    ],
  },
  {
    problem_id: 'dsa-llq-07',
    week_number: 5,
    title: 'Daily Temperatures (Monotonic Stack)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Monotonic Decreasing Stack',
    pattern_trigger: 'Wait days until next warmer/greater element -> Keep decreasing stack of indices; pop and record (i - idx) when temps[i] > temps[idx].',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Classic Next Greater Element pattern: each index is pushed once and popped at most once -> O(N).',
    description: 'Given an array of integers temperatures, return an array answer such that answer[i] is the number of days you have to wait after day i to get a warmer temperature (0 if none).',
    constraints: ['1 <= temperatures.length <= 10^5'],
    examples: [{ input: 'temperatures = [73,74,75,71,69,72,76,73]', output: '[1,1,4,2,1,1,0,0]' }],
    hints: ['Monotonic Decreasing Stack', 'Stack holds unresolved day indices.', 'While stack and temps[i] > temps[stack[-1]]: prev = stack.pop(); res[prev] = i - prev.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(1)', summary: 'Scan forward from each day i.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Monotonic stack of indices.' },
      optimal: {
        time: 'O(N)',
        space: 'O(N)',
        summary: 'Monotonic decreasing stack (or backward jump using answer array for O(1) aux space).',
        python: `def dailyTemperatures(temps):\n    res = [0] * len(temps)\n    st = []\n    for i, t in enumerate(temps):\n        while st and temps[st[-1]] < t:\n            j = st.pop()\n            res[j] = i - j\n        st.append(i)\n    return res`,
      },
    },
    company_tags: ['Amazon', 'Google', 'Uber', 'Flipkart', 'Adobe'],
    interview_followup: 'How do you solve Next Greater Element II on a circular array?',
    function_name: 'dailyTemperatures',
    params: [{ name: 'temperatures', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[73,74,75,71,69,72,76,73]', args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
    ],
  },
  {
    problem_id: 'dsa-llq-08',
    week_number: 5,
    title: 'Evaluate Reverse Polish Notation',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Stack Expression Evaluation',
    pattern_trigger: 'Postfix arithmetic tokens -> Push numbers; on operator pop b then a, compute (a op b) and push back.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Be careful of operand order for - and /, and truncation toward zero for negative division.',
    description: 'Evaluate the value of an arithmetic expression in Reverse Polish Notation (valid operators +, -, *, /; division truncates toward zero).',
    constraints: ['1 <= tokens.length <= 10^4'],
    examples: [{ input: 'tokens = ["2","1","+","3","*"]', output: '9' }],
    hints: ['Stack', 'Pop right operand b first, then left operand a.', 'Truncate division toward zero: int(a / b) in Python or a / b in C++/Java.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Repeatedly collapse triples in array.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Stack evaluation.' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'Single-pass operand stack.' },
    },
    company_tags: ['Amazon', 'LinkedIn', 'Paytm'],
    interview_followup: 'How do you convert an infix expression to RPN (Shunting Yard)?',
    function_name: 'evalRPN',
    params: [{ name: 'tokens', cppType: 'vector<string>&', javaType: 'String[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Sample 1', inputDisplay: '["2","1","+","3","*"]', args: [['2', '1', '+', '3', '*']], expected: 9 },
      { id: 't2', label: 'Trunc zero', inputDisplay: '["4","13","5","/","+"]', args: [['4', '13', '5', '/', '+']], expected: 6, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-09',
    week_number: 5,
    title: 'Middle of the Linked List',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Fast & Slow Pointers',
    pattern_trigger: 'Find middle node in one pass -> Move slow by 1, fast by 2; when fast reaches end, slow is at middle.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Foundation for Palindrome Linked List and Merge Sort on Linked Lists.',
    description: 'Given a non-empty list, return the slice from the middle node onward (if two middle nodes, choose the second).',
    constraints: ['1 <= N <= 100'],
    examples: [{ input: 'head = [1,2,3,4,5]', output: '[3,4,5]' }],
    hints: ['Slow/Fast Pointers', 'slow = head, fast = head.', 'Loop while fast and fast.next: slow = slow.next, fast = fast.next.next.'],
    approaches: {
      brute: { time: 'O(2N)', space: 'O(1)', summary: 'Count length N then walk N/2.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Store nodes in vector and index mid.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Single-pass slow/fast pointers.' },
    },
    company_tags: ['TCS', 'Infosys', 'Amazon', 'Adobe'],
    interview_followup: 'How do you return the FIRST middle node on even lengths?',
    function_name: 'middleNode',
    params: [{ name: 'head', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Odd', inputDisplay: '[1,2,3,4,5]', args: [[1, 2, 3, 4, 5]], expected: [3, 4, 5] },
      { id: 't2', label: 'Even', inputDisplay: '[1,2,3,4,5,6]', args: [[1, 2, 3, 4, 5, 6]], expected: [4, 5, 6], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-10',
    week_number: 5,
    title: 'Implement Queue using Stacks',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Amortized Two-Stack Queue',
    pattern_trigger: 'FIFO using LIFO stacks -> Push onto inStack; only pour inStack into outStack when outStack is empty.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Each element is moved from inStack to outStack at most once, giving amortized O(1) pop/peek.',
    description: 'Simulate operations ["push", x] / ["pop"] / ["peek"] on a FIFO queue and return the array of pop/peek outputs.',
    constraints: ['1 <= ops.length <= 100'],
    examples: [{ input: '[["push",1],["push",2],["peek"],["pop"]]', output: '[1,1]' }],
    hints: ['Two Stacks (inStack, outStack)', 'Push always appends to inStack.', 'On pop/peek, if outStack is empty pour all of inStack into outStack.'],
    approaches: {
      brute: { time: 'O(N) per push', space: 'O(N)', summary: 'Pour back and forth on every push.' },
      better: { time: 'Amortized O(1)', space: 'O(N)', summary: 'Lazy transfer only when outStack empties.' },
      optimal: { time: 'Amortized O(1)', space: 'O(N)', summary: 'Lazy two-stack transfer.' },
    },
    company_tags: ['Microsoft', 'Amazon', 'Goldman Sachs', 'Paytm'],
    interview_followup: 'Prove rigorously why pop() is amortized O(1) using the potential method.',
    function_name: 'runMyQueue',
    params: [{ name: 'ops', cppType: 'vector<vector<string>>&', javaType: 'String[][]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: 'push 1,2; peek; pop', args: [[['push', 1], ['push', 2], ['peek'], ['pop']]], expected: [1, 1] },
    ],
  },
  // Week 5 Stretch (5)
  {
    problem_id: 'dsa-llq-11',
    week_number: 5,
    title: 'LRU Cache',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'HashMap + Doubly Linked List',
    pattern_trigger: 'O(1) get, put, and least-recently-used eviction -> HashMap<key, Node*> + Doubly Linked List maintaining recency order.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'HashMap gives O(1) node lookup; Doubly Linked List gives O(1) detach-and-move-to-front + tail eviction.',
    description: 'Execute LRU Cache operations given capacity and ops list ([["put",k,v], ["get",k], ...]) and return all get outputs (-1 on miss).',
    constraints: ['1 <= capacity <= 3000'],
    examples: [{ input: 'capacity=2, ops=[["put",1,1],["put",2,2],["get",1],["put",3,3],["get",2]]', output: '[1,-1]' }],
    hints: ['HashMap + Doubly Linked List', 'Use dummy head (MRU) and dummy tail (LRU) sentinels.', 'On get/put hit, remove node and insert right after head; on overflow, evict tail.prev.'],
    approaches: {
      brute: { time: 'O(N) per op', space: 'O(C)', summary: 'Array/list of pairs scanned linearly.' },
      better: { time: 'O(1)', space: 'O(C)', summary: 'Language ordered map (OrderedDict / LinkedHashMap).' },
      optimal: { time: 'O(1)', space: 'O(C)', summary: 'Custom HashMap + Doubly Linked List with sentinels.' },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Flipkart', 'Uber', 'Razorpay'],
    interview_followup: 'How do you implement an LFU Cache in O(1) per operation?',
    function_name: 'runLRUCache',
    params: [
      { name: 'capacity', cppType: 'int', javaType: 'int' },
      { name: 'ops', cppType: 'vector<vector<string>>&', javaType: 'String[][]' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      {
        id: 't1',
        label: 'Eviction',
        inputDisplay: 'cap=2, put(1,1), put(2,2), get(1), put(3,3), get(2)',
        args: [2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2]]],
        expected: [1, -1],
      },
    ],
  },
  {
    problem_id: 'dsa-llq-12',
    week_number: 5,
    title: 'Largest Rectangle in Histogram',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Monotonic Increasing Stack',
    pattern_trigger: 'Max area bounded by shorter bars on left & right -> Maintain increasing stack; when bar i < stack top, pop height h and width = i - newTop - 1.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Appending a sentinel 0 height at the end flushes all remaining bars cleanly.',
    description: 'Given an array of integers heights representing histogram bar heights where width of each bar is 1, return the area of the largest rectangle in the histogram.',
    constraints: ['1 <= heights.length <= 10^5'],
    examples: [{ input: 'heights = [2,1,5,6,2,3]', output: '10' }],
    hints: ['Monotonic Increasing Stack', 'Push sentinel 0 at end to flush stack.', 'On pop h = heights[st.pop()], left boundary is st[-1] (or -1 if empty), width = i - left - 1.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(1)', summary: 'Expand left and right from each bar.' },
      better: { time: 'O(3N)', space: 'O(N)', summary: 'Precompute nextSmallerLeft and nextSmallerRight arrays.' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'Single-pass monotonic increasing stack.' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft', 'DE Shaw', 'Adobe'],
    interview_followup: 'How does Largest Rectangle in Histogram solve Maximal Rectangle in a 2D binary matrix?',
    function_name: 'largestRectangleArea',
    params: [{ name: 'heights', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[2,1,5,6,2,3]', args: [[2, 1, 5, 6, 2, 3]], expected: 10 },
    ],
  },
  {
    problem_id: 'dsa-llq-13',
    week_number: 5,
    title: 'Reverse Nodes in k-Group',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Linked List Group Reversal',
    pattern_trigger: 'Reverse every K nodes leaving tail < K untouched -> Check K nodes ahead before reversing; reconnect prevGroupTail.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Checking K-node availability upfront avoids reversing and un-reversing the incomplete tail.',
    description: 'Given array head representing linked list nodes and integer k, reverse nodes k at a time and return the modified list.',
    constraints: ['1 <= k <= N <= 5000'],
    examples: [{ input: 'head = [1,2,3,4,5], k = 2', output: '[2,1,4,3,5]' }],
    hints: ['Dummy Head + K-Lookahead', 'Verify k nodes exist from groupPrev.', 'Reverse [groupStart..kth] and stitch groupPrev.next = kth, groupPrev = oldGroupStart.'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Slice array into chunks of k.' },
      better: { time: 'O(N)', space: 'O(N/K)', summary: 'Recursive K-group reversal.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Iterative O(1) space pointer stitching.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Adobe', 'Paytm'],
    interview_followup: 'What if the remainder < K nodes should also be reversed?',
    function_name: 'reverseKGroup',
    params: [
      { name: 'head', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'k=2', inputDisplay: '[1,2,3,4,5], 2', args: [[1, 2, 3, 4, 5], 2], expected: [2, 1, 4, 3, 5] },
      { id: 't2', label: 'k=3', inputDisplay: '[1,2,3,4,5], 3', args: [[1, 2, 3, 4, 5], 3], expected: [3, 2, 1, 4, 5], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-14',
    week_number: 5,
    title: 'Asteroid Collision',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Stack Simulation',
    pattern_trigger: 'Positive moving right, negative moving left -> Collisions happen ONLY when stack.top > 0 and incoming < 0.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Carefully distinguish same-direction pairs (-, +) which move apart and never collide.',
    description: 'Given asteroids array (sign = direction, abs = size), return the state of the asteroids after all collisions.',
    constraints: ['2 <= asteroids.length <= 10^4'],
    examples: [{ input: 'asteroids = [5,10,-5]', output: '[5,10]' }, { input: 'asteroids = [10,2,-5]', output: '[10]' }],
    hints: ['Stack Collision Loop', 'Collision only if st[-1] > 0 and ast < 0.', 'While colliding, pop smaller; if equal pop and mark incoming destroyed.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Repeatedly scan array for adjacent colliding pairs.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Single-pass stack simulation.' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'Stack resolving right-vs-left collisions.' },
    },
    company_tags: ['Amazon', 'Google', 'Uber'],
    interview_followup: 'Why do (-, +) never collide?',
    function_name: 'asteroidCollision',
    params: [{ name: 'asteroids', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: '5,10,-5', inputDisplay: '[5,10,-5]', args: [[5, 10, -5]], expected: [5, 10] },
      { id: 't2', label: 'Mutual destroy', inputDisplay: '[8,-8]', args: [[8, -8]], expected: [], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-15',
    week_number: 5,
    title: 'Palindrome Linked List',
    difficulty: 'Easy',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Slow/Fast Middle + Half Reversal',
    pattern_trigger: 'O(1) space linked list palindrome -> Find middle, reverse second half in-place, compare halves.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Combines Week 5 slow/fast midpoint and in-place reversal into one clean flow.',
    description: 'Given a singly linked list head values, return true if it is a palindrome.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: 'head = [1,2,2,1]', output: 'true' }],
    hints: ['Middle + Reverse Second Half', 'Use slow/fast to reach middle.', 'Reverse from slow onward and compare with head.'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Copy values into array and two-pointer check.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Recursive pointer check.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Find mid + reverse second half + restore.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'TCS', 'Adobe'],
    interview_followup: 'Should you restore the reversed second half before returning?',
    function_name: 'isPalindromeList',
    params: [{ name: 'head', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'True', inputDisplay: '[1,2,2,1]', args: [[1, 2, 2, 1]], expected: true },
      { id: 't2', label: 'False', inputDisplay: '[1,2]', args: [[1, 2]], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-16',
    week_number: 5,
    title: 'Next Greater Element I',
    difficulty: 'Easy',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Monotonic Decreasing Stack + HashMap',
    pattern_trigger: 'Next greater element for subset queries -> Precompute next greater map on nums2 using a decreasing monotonic stack.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Maintain a strictly decreasing stack over nums2; any larger element pops smaller elements and records itself as their next greater value.',
    description: 'Given two distinct integer arrays nums1 (a subset of nums2) and nums2, return an array ans where ans[i] is the next greater element to the right of nums1[i] in nums2, or -1 if none exists.',
    constraints: ['1 <= nums1.length <= nums2.length <= 1000', 'All integers in nums1 and nums2 are unique'],
    examples: [
      { input: 'nums1 = [4,1,2], nums2 = [1,3,4,2]', output: '[-1,3,-1]' },
      { input: 'nums1 = [2,4], nums2 = [1,2,3,4]', output: '[3,-1]' },
    ],
    hints: [
      'Process nums2 rather than searching linearly for each query in nums1.',
      'Maintain a monotonic decreasing stack of unresolved elements seen in nums2.',
      'When x > stack[-1], pop stack[-1] and set next_greater[popped] = x; answer queries via map lookup.',
    ],
    approaches: {
      brute: { time: 'O(N * M)', space: 'O(1)', summary: 'Find each nums1[i] in nums2 and scan right.' },
      better: { time: 'O(N + M^2)', space: 'O(M)', summary: 'Precompute next greater via nested loop on nums2.' },
      optimal: {
        time: 'O(N + M)',
        space: 'O(M)',
        summary: 'Monotonic decreasing stack over nums2 plus hash map lookup.',
        python: `def nextGreaterElement(nums1, nums2):
    nxt = {}
    st = []
    for x in nums2:
        while st and st[-1] < x:
            nxt[st.pop()] = x
        st.append(x)
    return [nxt.get(x, -1) for x in nums1]`,
      },
    },
    company_tags: ['Amazon', 'Bloomberg', 'Adobe'],
    interview_followup: 'How do you extend this to Next Greater Element II on a circular array?',
    function_name: 'nextGreaterElement',
    params: [
      { name: 'nums1', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'nums2', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Mixed queries', inputDisplay: '[4,1,2], [1,3,4,2]', args: [[4, 1, 2], [1, 3, 4, 2]], expected: [-1, 3, -1] },
      { id: 't2', label: 'Sorted', inputDisplay: '[2,4], [1,2,3,4]', args: [[2, 4], [1, 2, 3, 4]], expected: [3, -1], isHidden: true },
      { id: 't3', label: 'Descending', inputDisplay: '[3,1], [3,2,1]', args: [[3, 1], [3, 2, 1]], expected: [-1, -1], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-17',
    week_number: 5,
    title: 'Reorder List',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Find Mid + Reverse + Merge',
    pattern_trigger: 'Fold list ends inward (L0 -> Ln -> L1 -> Ln-1) -> Split at middle, reverse second half, interleave alternating nodes.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Combines three core linked-list primitives: fast/slow middle finding, in-place reversal, and alternating merge.',
    description: 'Given array head representing singly linked list [L0, L1, ..., Ln], reorder the nodes to [L0, Ln, L1, Ln-1, L2, Ln-2, ...] and return the resulting sequence.',
    constraints: ['1 <= head.length <= 5 * 10^4'],
    examples: [
      { input: 'head = [1,2,3,4]', output: '[1,4,2,3]' },
      { input: 'head = [1,2,3,4,5]', output: '[1,5,2,4,3]' },
    ],
    hints: [
      'A naive swap from ends on a singly linked list takes O(N^2) because you lack backward pointers.',
      'In a linked list, find middle with slow/fast pointers and reverse the second half in O(1) extra space.',
      'Alternately weave elements from the front half and reversed back half until pointers meet.',
    ],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(1)', summary: 'Repeatedly walk to tail and splice after current node.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Store nodes in array/deque and weave from both ends.' },
      optimal: {
        time: 'O(N)',
        space: 'O(1)',
        summary: 'Middle split + reverse second half + alternating merge (O(1) on nodes; direct weave on sequence).',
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
      },
    },
    company_tags: ['Amazon', 'Meta', 'Microsoft', 'Adobe'],
    interview_followup: 'What happens if you forget to sever slow.next = None before reversing the second half?',
    function_name: 'reorderList',
    params: [{ name: 'head', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Even length', inputDisplay: '[1,2,3,4]', args: [[1, 2, 3, 4]], expected: [1, 4, 2, 3] },
      { id: 't2', label: 'Odd length', inputDisplay: '[1,2,3,4,5]', args: [[1, 2, 3, 4, 5]], expected: [1, 5, 2, 4, 3], isHidden: true },
      { id: 't3', label: 'Single node', inputDisplay: '[1]', args: [[1]], expected: [1], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-18',
    week_number: 5,
    title: 'Add Two Numbers',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Linked List Carry Addition',
    pattern_trigger: 'Reverse-order digits in two lists -> Walk both pointers together while carry > 0, emitting total % 10.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Loop condition (i < len(l1) or j < len(l2) or carry) handles unequal lengths and final carry overflow uniformly.',
    description: 'Given two non-empty arrays l1 and l2 representing non-negative integers with digits stored in reverse order, add the two numbers and return the sum as a reverse-order digit list.',
    constraints: ['1 <= l1.length, l2.length <= 100', '0 <= digit <= 9', 'No leading zeros except 0 itself'],
    examples: [
      { input: 'l1 = [2,4,3], l2 = [5,6,4]', output: '[7,0,8]', explanation: '342 + 465 = 807.' },
      { input: 'l1 = [9,9,9,9], l2 = [9,9]', output: '[8,9,0,0,1]' },
    ],
    hints: [
      'Digits are already ordered least-significant first, matching manual addition.',
      'Maintain carry = total // 10 and append total % 10 at each step.',
      'Do not terminate until both lists are exhausted AND carry == 0.',
    ],
    approaches: {
      brute: { time: 'O(N + M)', space: 'O(N + M)', summary: 'Convert to arbitrary-precision integer, add, and split digits.' },
      better: { time: 'O(max(N, M))', space: 'O(max(N, M))', summary: 'Pad shorter list with zeros, then add.' },
      optimal: {
        time: 'O(max(N, M))',
        space: 'O(max(N, M))',
        summary: 'Single-pass two-pointer addition with carry propagation.',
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
        res.append(s % 10)
        carry = s // 10
    return res`,
      },
    },
    company_tags: ['Amazon', 'Microsoft', 'Google', 'Meta', 'Apple'],
    interview_followup: 'How do you solve Add Two Numbers II when digits are stored in forward order?',
    function_name: 'addTwoNumbers',
    params: [
      { name: 'l1', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'l2', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: '342 + 465', inputDisplay: '[2,4,3], [5,6,4]', args: [[2, 4, 3], [5, 6, 4]], expected: [7, 0, 8] },
      { id: 't2', label: 'Carry chain', inputDisplay: '[9,9,9,9,9,9,9], [9,9,9,9]', args: [[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]], expected: [8, 9, 9, 9, 0, 0, 0, 1], isHidden: true },
      { id: 't3', label: 'Zeros', inputDisplay: '[0], [0]', args: [[0], [0]], expected: [0], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-19',
    week_number: 5,
    title: 'Car Fleet',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Monotonic Stack + Sorting',
    pattern_trigger: 'Single-lane overtaking blocked by slower ahead -> Sort by position descending; track arrival time stack.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'A trailing car catches a leading car before target iff its solo arrival time <= leading fleet arrival time.',
    description: 'There are n cars starting at position[i] heading to target with speed[i]. No car can pass a car ahead, forming fleets moving at the slower speed. Return the number of car fleets arriving at target.',
    constraints: ['1 <= n <= 10^5', '0 <= position[i] < target', 'All positions unique', '1 <= speed[i] <= 10^6'],
    examples: [
      { input: 'target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3]', output: '3' },
      { input: 'target = 100, position = [0,2,4], speed = [4,2,1]', output: '1' },
    ],
    hints: [
      'A car closer to target determines whether cars behind it will collide into its fleet.',
      'Sort (position, speed) pairs in descending order of position.',
      'Compute time = (target - p) / s; only push/increment count when time > current_slowest_time.',
    ],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Repeatedly merge pairwise catching events.' },
      better: { time: 'O(N log N)', space: 'O(N)', summary: 'Sort descending by position and maintain arrival-time stack.' },
      optimal: {
        time: 'O(N log N)',
        space: 'O(N)',
        summary: 'Sort by position descending and track running max arrival time in O(1) extra tracking.',
        python: `def carFleet(target, position, speed):
    cars = sorted(zip(position, speed), reverse=True)
    fleets = 0
    slowest = 0.0
    for p, s in cars:
        t = (target - p) / s
        if t > slowest:
            fleets += 1
            slowest = t
    return fleets`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Uber', 'Nutanix'],
    interview_followup: 'How do you handle integer positions without floating-point precision loss?',
    function_name: 'carFleet',
    params: [
      { name: 'target', cppType: 'int', javaType: 'int' },
      { name: 'position', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'speed', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Three fleets', inputDisplay: '12, [10,8,0,5,3], [2,4,1,1,3]', args: [12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]], expected: 3 },
      { id: 't2', label: 'Single car', inputDisplay: '10, [3], [3]', args: [10, [3], [3]], expected: 1, isHidden: true },
      { id: 't3', label: 'All merge', inputDisplay: '100, [0,2,4], [4,2,1]', args: [100, [0, 2, 4], [4, 2, 1]], expected: 1, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-llq-20',
    week_number: 5,
    title: 'Decode String',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Nested Stack Frame',
    pattern_trigger: 'Nested k[...] brackets -> Push (prev_str, k) onto stack on "[", repeat and append on "]".',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Each stack frame saves the outer string prefix and repeat count before descending into an inner bracketed expression.',
    description: 'Given an encoded string formatted with k[encoded_string] rules (possibly nested), return its fully decoded string.',
    constraints: ['1 <= s.length <= 30', 's consists of lowercase letters, digits, and brackets'],
    examples: [
      { input: 's = "3[a]2[bc]"', output: '"aaabcbc"' },
      { input: 's = "3[a2[c]]"', output: '"accaccacc"' },
    ],
    hints: [
      'Multi-digit counts like 12[a] must be accumulated via num = num * 10 + int(ch).',
      'On "[", push (current_string, current_num) onto stack and reset both.',
      'On "]", pop (prev_str, k) and set current_string = prev_str + current_string * k.',
    ],
    approaches: {
      brute: { time: 'O(maxK * N)', space: 'O(output)', summary: 'Repeatedly find innermost bracket pair via regex/scan and expand.' },
      better: { time: 'O(output)', space: 'O(N)', summary: 'Recursive descent parser advancing shared index.' },
      optimal: {
        time: 'O(output)',
        space: 'O(output)',
        summary: 'Iterative single-pass stack tracking (prefix, repeatCount) frames.',
        python: `def decodeString(s):
    st = []
    cur = []
    k = 0
    for ch in s:
        if ch.isdigit():
            k = k * 10 + int(ch)
        elif ch == '[':
            st.append((''.join(cur), k))
            cur = []
            k = 0
        elif ch == ']':
            prev, rep = st.pop()
            cur = [prev + ''.join(cur) * rep]
        else:
            cur.append(ch)
    return ''.join(cur)`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Bloomberg', 'Salesforce'],
    interview_followup: 'How would you solve this if decoded output could exceed memory and you only need the K-th character?',
    function_name: 'decodeString',
    params: [{ name: 's', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'string', java: 'String' },
    test_cases: [
      { id: 't1', label: 'Sequential', inputDisplay: '"3[a]2[bc]"', args: ['3[a]2[bc]'], expected: 'aaabcbc' },
      { id: 't2', label: 'Nested', inputDisplay: '"3[a2[c]]"', args: ['3[a2[c]]'], expected: 'accaccacc', isHidden: true },
      { id: 't3', label: 'Trailing text', inputDisplay: '"2[abc]3[cd]ef"', args: ['2[abc]3[cd]ef'], expected: 'abcabccdcdcdef', isHidden: true },
    ],
  },

  // =========================================================================
  // WEEK 6: Recursion & Backtracking (10 Core + 10 Stretch = 20)
  // =========================================================================
  {
    problem_id: 'dsa-rec-01',
    week_number: 6,
    title: 'Subsets (Power Set)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Pick / Not-Pick Backtracking',
    pattern_trigger: 'Generate all 2^N subsets -> At index i, branch on including nums[i] vs skipping nums[i].',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Every leaf of the binary decision tree corresponds to one unique subset.',
    description: 'Given an integer array nums of unique elements, return all possible subsets (the power set), sorted lexicographically for deterministic comparison.',
    constraints: ['1 <= nums.length <= 10'],
    examples: [{ input: 'nums = [1,2,3]', output: '[[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]' }],
    hints: [
      'Backtracking (Choose -> Explore -> Unchoose)',
      'Maintain current path and start index.',
      'Append copy of path on entry, then loop j from start to n-1: push nums[j], recurse(j+1), pop.',
    ],
    approaches: {
      brute: { time: 'O(N * 2^N)', space: 'O(N * 2^N)', summary: 'Bitmask enumeration from 0 to (1<<N)-1.' },
      better: { time: 'O(N * 2^N)', space: 'O(N)', summary: 'Cascading iterative subset expansion.' },
      optimal: {
        time: 'O(N * 2^N)',
        space: 'O(N) stack',
        summary: 'DFS backtracking tree with in-place path mutation.',
        python: `def subsets(nums):\n    res = []\n    path = []\n    def dfs(start):\n        res.append(path[:])\n        for i in range(start, len(nums)):\n            path.append(nums[i])\n            dfs(i + 1)\n            path.pop()\n    dfs(0)\n    return res`,
      },
    },
    company_tags: ['Amazon', 'Facebook', 'Google', 'Flipkart'],
    interview_followup: 'How do you handle duplicate elements in Subsets II?',
    function_name: 'subsets',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: '1,2,3', inputDisplay: '[1,2,3]', args: [[1, 2, 3]], expected: [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]] },
    ],
  },
  {
    problem_id: 'dsa-rec-02',
    week_number: 6,
    title: 'Subsets II (With Duplicates)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Sorted Backtracking + Sibling Dedup',
    pattern_trigger: 'Subsets with duplicate numbers -> Sort first, then skip i > start && nums[i] == nums[i-1].',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Skipping repeated siblings at the same recursion depth avoids generating duplicate branches.',
    description: 'Given an integer array nums that may contain duplicates, return all possible unique subsets.',
    constraints: ['1 <= nums.length <= 10'],
    examples: [{ input: 'nums = [1,2,2]', output: '[[],[1],[1,2],[1,2,2],[2],[2,2]]' }],
    hints: ['Sort + Sibling Skip', 'Sort nums first.', 'In for i in range(start, n): if i > start and nums[i] == nums[i-1]: continue.'],
    approaches: {
      brute: { time: 'O(N * 2^N)', space: 'O(N * 2^N)', summary: 'Generate all subsets and deduplicate with a set.' },
      better: { time: 'O(N * 2^N)', space: 'O(N)', summary: 'Sort + skip duplicate siblings.' },
      optimal: { time: 'O(N * 2^N)', space: 'O(N) stack', summary: 'Sorted DFS pruning duplicate branches early.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Adobe'],
    interview_followup: 'Why is the condition i > start rather than i > 0?',
    function_name: 'subsetsWithDup',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: '1,2,2', inputDisplay: '[1,2,2]', args: [[1, 2, 2]], expected: [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]] },
    ],
  },
  {
    problem_id: 'dsa-rec-03',
    week_number: 6,
    title: 'Permutations',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Backtracking with Used/Swap',
    pattern_trigger: 'All N! orderings -> Track boolean used[i] or swap(nums[idx], nums[i]) across idx..n-1.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'In-place swapping eliminates the auxiliary used[] array.',
    description: 'Given an array nums of distinct integers, return all the possible permutations in lexicographical order.',
    constraints: ['1 <= nums.length <= 6'],
    examples: [{ input: 'nums = [1,2,3]', output: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]' }],
    hints: ['Used Array Backtracking', 'When len(path) == len(nums), record path.', 'Iterate all i; skip if used[i], else mark used[i]=true, recurse, unmark.'],
    approaches: {
      brute: { time: 'O(N * N!)', space: 'O(N)', summary: 'Recursive permutation with used[] array.' },
      better: { time: 'O(N * N!)', space: 'O(N)', summary: 'In-place swap backtracking.' },
      optimal: { time: 'O(N * N!)', space: 'O(N) stack', summary: 'Backtracking with used[] (preserves sorted order) or swap.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Goldman Sachs', 'TCS Digital'],
    interview_followup: 'How do you handle duplicate values in Permutations II?',
    function_name: 'permute',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: '1,2,3', inputDisplay: '[1,2,3]', args: [[1, 2, 3]], expected: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
    ],
  },
  {
    problem_id: 'dsa-rec-04',
    week_number: 6,
    title: 'Combination Sum',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Unbounded Pick / Stay Backtracking',
    pattern_trigger: 'Reuse same element unlimited times -> Recurse on index i (not i+1) when picking; prune if remaining < 0.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Passing start = i allows unlimited reuse of candidates[i] while preventing permutation duplicates.',
    description: 'Given distinct candidates and target, return all unique combinations of candidates where the chosen numbers sum to target (same number may be chosen unlimited times).',
    constraints: ['1 <= candidates.length <= 30', '2 <= candidates[i] <= 40'],
    examples: [{ input: 'candidates = [2,3,6,7], target = 7', output: '[[2,2,3],[7]]' }],
    hints: ['Backtracking with Reuse (stay at i)', 'Sort candidates so you can break early when c > rem.', 'On pick: recurse(i, rem - candidates[i]).'],
    approaches: {
      brute: { time: 'O(2^(T/min))', space: 'O(T/min)', summary: 'Unpruned pick/skip recursion.' },
      better: { time: 'O(N^(T/min))', space: 'O(T/min)', summary: 'Sort + early break pruning when candidates[i] > rem.' },
      optimal: { time: 'O(N^(T/min))', space: 'O(T/min)', summary: 'Sorted DFS pruning infeasible branches.' },
    },
    company_tags: ['Amazon', 'Airbnb', 'Adobe', 'Flipkart'],
    interview_followup: 'How do you modify this if each candidate can be used AT MOST ONCE (Combination Sum II)?',
    function_name: 'combinationSum',
    params: [
      { name: 'candidates', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'target', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: 'Target 7', inputDisplay: '[2,3,6,7], 7', args: [[2, 3, 6, 7], 7], expected: [[2, 2, 3], [7]] },
    ],
  },
  {
    problem_id: 'dsa-rec-05',
    week_number: 6,
    title: 'Combination Sum II (Unique Combinations)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Bounded Backtracking + Pruning',
    pattern_trigger: 'Each item used once + duplicates in input -> Sort, break if c > rem, skip if i > start && nums[i] == nums[i-1].',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Combines Subsets II duplicate skipping with Combination Sum target pruning.',
    description: 'Given candidates (may contain duplicates) and target, find all unique combinations summing to target where each number is used at most once.',
    constraints: ['1 <= candidates.length <= 100'],
    examples: [{ input: 'candidates = [10,1,2,7,6,1,5], target = 8', output: '[[1,1,6],[1,2,5],[1,7],[2,6]]' }],
    hints: ['Sort + Sibling Skip + Break', 'Sort candidates first.', 'Skip i > start and c[i] == c[i-1]; break if c[i] > rem; recurse(i + 1, rem - c[i]).'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Generate all subsets + set dedup.' },
      better: { time: 'O(2^N)', space: 'O(N)', summary: 'Sorted DFS with sibling dedup.' },
      optimal: { time: 'O(2^N)', space: 'O(N)', summary: 'Sorted DFS with sibling dedup and remainder break.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Paytm'],
    interview_followup: 'If we only want the COUNT of combinations, how does DP beat backtracking?',
    function_name: 'combinationSum2',
    params: [
      { name: 'candidates', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'target', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: 'Target 8', inputDisplay: '[10,1,2,7,6,1,5], 8', args: [[10, 1, 2, 7, 6, 1, 5], 8], expected: [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]] },
    ],
  },
  {
    problem_id: 'dsa-rec-06',
    week_number: 6,
    title: 'Generate Parentheses',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Constrained Recursion Tree',
    pattern_trigger: 'Valid N pairs of brackets -> Add "(" if open < n; add ")" only if close < open.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Maintaining open <= n and close <= open guarantees every leaf is valid (Catalan count).',
    description: 'Given n pairs of parentheses, write a function to generate all combinations of well-formed parentheses.',
    constraints: ['1 <= n <= 8'],
    examples: [{ input: 'n = 3', output: '["((()))","(()())","(())()","()(())","()()()"]' }],
    hints: ['Open/Close Counter Recursion', 'Track open and close counts.', 'Branch "(" when open < n, branch ")" when close < open.'],
    approaches: {
      brute: { time: 'O(2^(2N) * N)', space: 'O(2N)', summary: 'Generate all 2^(2N) strings and validate each.' },
      better: { time: 'O(Catalan(N) * N)', space: 'O(2N)', summary: 'Pruned backtracking using open/close invariants.' },
      optimal: { time: 'O(4^N / sqrt(N))', space: 'O(N)', summary: 'Valid-only Catalan recursion.' },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Adobe'],
    interview_followup: 'How many strings are generated for N=4 (Catalan number)?',
    function_name: 'generateParenthesis',
    params: [{ name: 'n', cppType: 'int', javaType: 'int' }],
    returnType: { cpp: 'vector<string>', java: 'List<String>' },
    test_cases: [
      { id: 't1', label: 'n=3', inputDisplay: '3', args: [3], expected: ['((()))', '(()())', '(())()', '()(())', '()()()'] },
    ],
  },
  {
    problem_id: 'dsa-rec-07',
    week_number: 6,
    title: 'Letter Combinations of a Phone Number',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Cartesian Product Backtracking',
    pattern_trigger: 'Fixed mapping per digit -> Recurse index idx over digits, looping over mapped letters.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Each digit adds one level to the recursion tree of depth len(digits).',
    description: 'Given a string containing digits from 2-9 inclusive, return all possible letter combinations that the number could represent.',
    constraints: ['0 <= digits.length <= 4'],
    examples: [{ input: 'digits = "23"', output: '["ad","ae","af","bd","be","bf","cd","ce","cf"]' }],
    hints: ['Digit-to-Letters Map + DFS', 'Handle empty string -> [].', 'For each letter mapped to digits[idx], append, recurse(idx+1), pop.'],
    approaches: {
      brute: { time: 'O(4^N * N)', space: 'O(N)', summary: 'Iterative queue expansion.' },
      better: { time: 'O(4^N * N)', space: 'O(N)', summary: 'DFS backtracking over digit index.' },
      optimal: { time: 'O(4^N * N)', space: 'O(N)', summary: 'DFS with mutable char buffer.' },
    },
    company_tags: ['Amazon', 'Google', 'Uber', 'Flipkart'],
    interview_followup: 'How would you restrict output to valid dictionary words (T9 predictive text)?',
    function_name: 'letterCombinations',
    params: [{ name: 'digits', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'vector<string>', java: 'List<String>' },
    test_cases: [
      { id: 't1', label: '23', inputDisplay: '"23"', args: ['23'], expected: ['ad', 'ae', 'af', 'bd', 'be', 'bf', 'cd', 'ce', 'cf'] },
      { id: 't2', label: 'Empty', inputDisplay: '""', args: [''], expected: [], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-rec-08',
    week_number: 6,
    title: 'Word Search (Grid Backtracking)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Grid DFS + In-Place Visited Mark',
    pattern_trigger: 'Match word along 4-adjacent cells without revisiting -> Temporarily overwrite board[r][c] = "#", explore 4 neighbors, restore.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'In-place cell masking saves an O(M*N) visited matrix while exploring paths.',
    description: 'Given an m x n grid of characters board and a string word, return true if word exists in the grid via horizontally or vertically adjacent cells.',
    constraints: ['1 <= m, n <= 6', '1 <= word.length <= 15'],
    examples: [{ input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"', output: 'true' }],
    hints: ['Grid Backtracking', 'Start DFS from every cell matching word[0].', 'Save tmp = board[r][c]; board[r][c] = "#"; explore 4 dirs; restore board[r][c] = tmp.'],
    approaches: {
      brute: { time: 'O(M*N * 4^L)', space: 'O(L + M*N)', summary: 'DFS with separate visited grid.' },
      better: { time: 'O(M*N * 3^L)', space: 'O(L)', summary: 'In-place board masking (3 branching dirs after step 1).' },
      optimal: { time: 'O(M*N * 3^L)', space: 'O(L)', summary: 'In-place masking + reverse word heuristic if tail freq < head freq.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Bloomberg', 'Oracle'],
    interview_followup: 'How do you find ALL dictionary words simultaneously on a board (Word Search II)?',
    function_name: 'exist',
    params: [
      { name: 'board', cppType: 'vector<vector<char>>&', javaType: 'char[][]' },
      { name: 'word', cppType: 'string', javaType: 'String' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'ABCCED', inputDisplay: '3x4 board, "ABCCED"', args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCCED'], expected: true },
      { id: 't2', label: 'Missing', inputDisplay: '3x4 board, "ABCB"', args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCB'], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-rec-09',
    week_number: 6,
    title: 'Palindrome Partitioning',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Prefix-Cut Backtracking',
    pattern_trigger: 'Partition string into palindromic pieces -> Try every end index >= start; only recurse if s[start..end] is palindrome.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Pruning non-palindromic prefixes immediately slashes exponential search.',
    description: 'Given a string s, partition s such that every substring of the partition is a palindrome. Return all possible palindrome partitionings.',
    constraints: ['1 <= s.length <= 16'],
    examples: [{ input: 's = "aab"', output: '[["a","a","b"],["aa","b"]]' }],
    hints: ['Cut-Index Backtracking', 'At start, try end from start to n-1.', 'If s[start:end+1] is palindrome, push it and recurse(end+1).'],
    approaches: {
      brute: { time: 'O(N * 2^N)', space: 'O(N)', summary: 'Check palindrome slice during backtracking.' },
      better: { time: 'O(N * 2^N)', space: 'O(N^2)', summary: 'Precompute isPal[l][r] DP table for O(1) palindrome checks.' },
      optimal: { time: 'O(N * 2^N)', space: 'O(N^2)', summary: 'Precomputed palindrome DP + backtracking.' },
    },
    company_tags: ['Amazon', 'Google', 'Adobe'],
    interview_followup: 'How do you find the MINIMUM cuts needed to partition s into palindromes?',
    function_name: 'partitionPalindromes',
    params: [{ name: 's', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'vector<vector<string>>', java: 'List<List<String>>' },
    test_cases: [
      { id: 't1', label: 'aab', inputDisplay: '"aab"', args: ['aab'], expected: [['a', 'a', 'b'], ['aa', 'b']] },
    ],
  },
  {
    problem_id: 'dsa-rec-10',
    week_number: 6,
    title: 'Combinations (N choose K)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Fixed-Depth Backtracking + Bounds Pruning',
    pattern_trigger: 'Choose k numbers from 1..n -> Stop loop early when remaining numbers < needed (n - i + 1 < k - len(path)).',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Upper-bound pruning i <= n - (k - len(path)) + 1 cuts dead branches cleanly.',
    description: 'Given two integers n and k, return all possible combinations of k numbers chosen from the range [1, n].',
    constraints: ['1 <= n <= 20', '1 <= k <= n'],
    examples: [{ input: 'n = 4, k = 2', output: '[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]' }],
    hints: ['Backtracking with Remaining-Count Pruning', 'Stop when len(path) == k.', 'Loop i up to n - (k - len(path)) + 1.'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Generate all subsets and filter size k.' },
      better: { time: 'O(k * C(n,k))', space: 'O(k)', summary: 'Backtrack up to n.' },
      optimal: { time: 'O(k * C(n,k))', space: 'O(k)', summary: 'Backtrack with exact upper bound pruning.' },
    },
    company_tags: ['Microsoft', 'Amazon', 'TCS'],
    interview_followup: 'How much faster does remaining-count pruning make C(20, 10)?',
    function_name: 'combine',
    params: [
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: '4 choose 2', inputDisplay: '4, 2', args: [4, 2], expected: [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]] },
    ],
  },
  // Week 6 Stretch (5)
  {
    problem_id: 'dsa-rec-11',
    week_number: 6,
    title: 'N-Queens (Count / Placements)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Constraint Backtracking (Diag Sets)',
    pattern_trigger: 'Place N queens with no row/col/diagonal attacks -> Place 1 per row; track cols, (r - c) diag, and (r + c) anti-diag in O(1) sets.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Every cell on a main diagonal shares (r - c), and every cell on an anti-diagonal shares (r + c).',
    description: 'Given an integer n, return the number of distinct solutions to the n-queens puzzle.',
    constraints: ['1 <= n <= 9'],
    examples: [{ input: 'n = 4', output: '2' }, { input: 'n = 1', output: '1' }],
    hints: ['Row-by-Row Backtracking + O(1) Conflict Sets', 'Use sets/bitmasks for cols, (r - c), and (r + c).', 'At row r, try col c in 0..n-1; if safe, place and recurse(r + 1).'],
    approaches: {
      brute: { time: 'O(N^N)', space: 'O(N^2)', summary: 'Place queens and scan board for conflicts.' },
      better: { time: 'O(N!)', space: 'O(N)', summary: 'Row-by-row DFS with col/diag boolean arrays.' },
      optimal: { time: 'O(N!)', space: 'O(N)', summary: 'Bitmask backtracking for O(1) conflict checking.' },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'DE Shaw', 'Goldman Sachs'],
    interview_followup: 'How do bitmasks speed up N-Queens by 10x?',
    function_name: 'totalNQueens',
    params: [{ name: 'n', cppType: 'int', javaType: 'int' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'n=4', inputDisplay: '4', args: [4], expected: 2 },
      { id: 't2', label: 'n=8', inputDisplay: '8', args: [8], expected: 92, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-rec-12',
    week_number: 6,
    title: 'Rat in a Maze (All Paths)',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Grid Backtracking (Lexicographical)',
    pattern_trigger: 'All paths from (0,0) to (N-1,N-1) -> Explore D, L, R, U in sorted order with visited marking.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Checking directions in alphabetical order D-L-R-U produces sorted path strings automatically.',
    description: 'Given an n x n binary matrix m (1 = open, 0 = blocked), return all sorted path strings (using D, L, R, U) from (0,0) to (n-1,n-1).',
    constraints: ['1 <= n <= 5'],
    examples: [{ input: 'm = [[1,0,0,0],[1,1,0,1],[1,1,0,0],[0,1,1,1]]', output: '["DDRDRR","DRDDRR"]' }],
    hints: ['Grid DFS + Visited Unmarking', 'Guard m[0][0] == 1.', 'Try D, L, R, U in order, mark visited before recursing, unmark on backtrack.'],
    approaches: {
      brute: { time: 'O(4^(N^2))', space: 'O(N^2)', summary: 'Unpruned path enumeration.' },
      better: { time: 'O(3^(N^2))', space: 'O(N^2)', summary: 'Ordered D-L-R-U DFS with visited mask.' },
      optimal: { time: 'O(3^(N^2))', space: 'O(N^2)', summary: 'In-place cell marking with sorted direction table.' },
    },
    company_tags: ['Amazon', 'Paytm', 'MakeMyTrip', 'Adobe'],
    interview_followup: 'How do you modify this if you only need the SHORTEST path?',
    function_name: 'findMazePaths',
    params: [{ name: 'm', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<string>', java: 'List<String>' },
    test_cases: [
      { id: 't1', label: '4x4', inputDisplay: '4x4 maze', args: [[[1, 0, 0, 0], [1, 1, 0, 1], [1, 1, 0, 0], [0, 1, 1, 1]]], expected: ['DDRDRR', 'DRDDRR'] },
    ],
  },
  {
    problem_id: 'dsa-rec-13',
    week_number: 6,
    title: 'Permutations II (With Duplicates)',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Backtracking + Used-Sibling Dedup',
    pattern_trigger: 'Unique permutations with duplicates -> Sort nums; skip if used[i] OR (i > 0 && nums[i]==nums[i-1] && !used[i-1]).',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Condition !used[i-1] forces identical elements to be chosen in left-to-right order only.',
    description: 'Given a collection of numbers nums that might contain duplicates, return all possible unique permutations.',
    constraints: ['1 <= nums.length <= 8'],
    examples: [{ input: 'nums = [1,1,2]', output: '[[1,1,2],[1,2,1],[2,1,1]]' }],
    hints: ['Sort + !used[i-1] Rule', 'Sort nums.', 'Skip when i > 0 and nums[i] == nums[i-1] and not used[i-1].'],
    approaches: {
      brute: { time: 'O(N * N!)', space: 'O(N!)', summary: 'Generate all permutations into a Set.' },
      better: { time: 'O(N * N!)', space: 'O(N)', summary: 'Frequency counter map backtracking.' },
      optimal: { time: 'O(N * N!)', space: 'O(N)', summary: 'Sorted array with !used[i-1] deduplication.' },
    },
    company_tags: ['Microsoft', 'Amazon', 'LinkedIn'],
    interview_followup: 'Why does frequency-map iteration also prevent duplicate permutations?',
    function_name: 'permuteUnique',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: '1,1,2', inputDisplay: '[1,1,2]', args: [[1, 1, 2]], expected: [[1, 1, 2], [1, 2, 1], [2, 1, 1]] },
    ],
  },
  {
    problem_id: 'dsa-rec-14',
    week_number: 6,
    title: 'Restore IP Addresses',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: '4-Segment Bounded Backtracking',
    pattern_trigger: 'Split digits into 4 valid octets (0..255, no leading zeros) -> Try lengths 1..3 at each of 4 segments.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Fixed depth 4 means at most 3^4 = 81 branches.',
    description: 'Given a string s containing only digits, return all possible valid IP addresses formed by inserting dots into s.',
    constraints: ['1 <= s.length <= 20'],
    examples: [{ input: 's = "25525511135"', output: '["255.255.11.135","255.255.111.35"]' }],
    hints: ['4-Part Segment Backtracking', 'Each part has length 1..3.', 'Reject leading zeros (len > 1 && part[0] == "0") and values > 255.'],
    approaches: {
      brute: { time: 'O(1)', space: 'O(1)', summary: 'Three nested cut loops.' },
      better: { time: 'O(3^4)', space: 'O(1)', summary: 'Backtracking over 4 segments.' },
      optimal: { time: 'O(3^4)', space: 'O(1)', summary: 'Pruned backtracking checking remaining digit bounds.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Cisco'],
    interview_followup: 'How do you validate IPv6 addresses?',
    function_name: 'restoreIpAddresses',
    params: [{ name: 's', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'vector<string>', java: 'List<String>' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '"25525511135"', args: ['25525511135'], expected: ['255.255.11.135', '255.255.111.35'] },
    ],
  },
  {
    problem_id: 'dsa-rec-15',
    week_number: 6,
    title: 'Expression Add Operators',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Backtracking with Precedence Rollback',
    pattern_trigger: 'Insert +, -, * to hit target -> Track prevOperand so * can undo prevOperand and add (prevOperand * cur).',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Tracking last multiplication factor lets you evaluate operator precedence on the fly without re-parsing.',
    description: 'Given a string num of digits and an integer target, return all possibilities to insert +, -, or * between digits so the expression evaluates to target.',
    constraints: ['1 <= num.length <= 10'],
    examples: [{ input: 'num = "123", target = 6', output: '["1*2*3","1+2+3"]' }],
    hints: ['DFS with (evalSoFar, prevTerm)', 'Avoid multi-digit numbers with leading zeros.', 'For *: newEval = evalSoFar - prevTerm + (prevTerm * cur), newPrev = prevTerm * cur.'],
    approaches: {
      brute: { time: 'O(4^N * N)', space: 'O(N)', summary: 'Generate expressions then parse.' },
      better: { time: 'O(4^N)', space: 'O(N)', summary: 'On-the-fly evaluation tracking prevTerm.' },
      optimal: { time: 'O(4^N)', space: 'O(N)', summary: 'DFS with precedence rollback on multiplication.' },
    },
    company_tags: ['Facebook', 'Google', 'Amazon'],
    interview_followup: 'What changes if division / is also allowed?',
    function_name: 'addOperators',
    params: [
      { name: 'num', cppType: 'string', javaType: 'String' },
      { name: 'target', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<string>', java: 'List<String>' },
    test_cases: [
      { id: 't1', label: '123 -> 6', inputDisplay: '"123", 6', args: ['123', 6], expected: ['1*2*3', '1+2+3'] },
    ],
  },
  {
    problem_id: 'dsa-rec-16',
    week_number: 6,
    title: 'Combination Sum III',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Bounded Subset Backtracking',
    pattern_trigger: 'Choose k unique digits from 1..9 summing to n -> Recurse with start index, decrementing k and remaining sum.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Pruning when remaining < 0 or remaining slots exceed available digits keeps the search tree tiny.',
    description: 'Find all valid combinations of k distinct numbers from 1 through 9 that sum up to n. Each number can be used at most once, and combinations may be returned in any order.',
    constraints: ['2 <= k <= 9', '1 <= n <= 60'],
    examples: [
      { input: 'k = 3, n = 7', output: '[[1,2,4]]' },
      { input: 'k = 3, n = 9', output: '[[1,2,6],[1,3,5],[2,3,4]]' },
    ],
    hints: [
      'Candidate domain is fixed: digits 1..9 in strictly increasing order.',
      'Pass start digit, current path, and remaining target.',
      'Prune early when d > rem or len(path) == k.',
    ],
    approaches: {
      brute: { time: 'O(2^9 * k)', space: 'O(k)', summary: 'Generate all subsets of 1..9 and filter by size k and sum n.' },
      better: { time: 'O(C(9, k) * k)', space: 'O(k)', summary: 'Depth-limited backtracking over 1..9.' },
      optimal: {
        time: 'O(C(9, k) * k)',
        space: 'O(k)',
        summary: 'Pruned increasing-order DFS stopping when k elements picked or rem < 0.',
        python: `def combinationSum3(k, n):
    res = []
    def dfs(start, rem, path):
        if len(path) == k:
            if rem == 0:
                res.append(path[:])
            return
        for d in range(start, 10):
            if d > rem:
                break
            path.append(d)
            dfs(d + 1, rem - d, path)
            path.pop()
    dfs(1, n, [])
    return res`,
      },
    },
    company_tags: ['Amazon', 'Microsoft', 'Google'],
    interview_followup: 'What is the maximum possible valid value of n when k = 9?',
    function_name: 'combinationSum3',
    params: [
      { name: 'k', cppType: 'int', javaType: 'int' },
      { name: 'n', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    comparator_mode: 'unordered_array',
    test_cases: [
      { id: 't1', label: 'k=3, n=7', inputDisplay: '3, 7', args: [3, 7], expected: [[1, 2, 4]] },
      { id: 't2', label: 'k=3, n=9', inputDisplay: '3, 9', args: [3, 9], expected: [[1, 2, 6], [1, 3, 5], [2, 3, 4]], isHidden: true },
      { id: 't3', label: 'Impossible', inputDisplay: '4, 1', args: [4, 1], expected: [], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-rec-17',
    week_number: 6,
    title: 'Target Sum',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Decision Tree / Subset Sum DP',
    pattern_trigger: 'Assign + or - before every element -> Partition P - N = target reduces to counting subsets with sum (total + target) / 2.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Memoizing (index, current_sum) collapses the 2^N +/- recursion tree to O(N * Sum), or convert directly to 0/1 subset count.',
    description: 'Given an integer array nums and integer target, build expressions by adding "+" or "-" before each element in nums. Return the number of distinct ways the expression evaluates to target.',
    constraints: ['1 <= nums.length <= 20', '0 <= nums[i] <= 1000', '-1000 <= target <= 1000'],
    examples: [
      { input: 'nums = [1,1,1,1,1], target = 3', output: '5' },
      { input: 'nums = [1], target = 1', output: '1' },
    ],
    hints: [
      'Pure recursion explores +nums[i] and -nums[i] branches for 2^N states.',
      'Let P be positive subset sum and S be total sum: 2*P - S = target => P = (S + target) / 2.',
      'If (S + target) is odd or |target| > S, return 0; otherwise run 1D subset-sum count DP.',
    ],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Explore + and - choices at every index recursively.' },
      better: { time: 'O(N * S)', space: 'O(N * S)', summary: 'Memoize DFS(idx, currentSum).' },
      optimal: {
        time: 'O(N * S)',
        space: 'O(S)',
        summary: 'Reduce +/- assignment to 0/1 subset sum count DP for P = (sum + target) // 2.',
        python: `def findTargetSumWays(nums, target):
    total = sum(nums)
    if abs(target) > total or (total + target) % 2 == 1:
        return 0
    pos = (total + target) // 2
    dp = [0] * (pos + 1)
    dp[0] = 1
    for x in nums:
        for s in range(pos, x - 1, -1):
            dp[s] += dp[s - x]
    return dp[pos]`,
      },
    },
    company_tags: ['Meta', 'Google', 'Amazon'],
    interview_followup: 'Why do zeros in nums multiply the answer by powers of 2 if handled carelessly in forward order?',
    function_name: 'findTargetSumWays',
    params: [
      { name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'target', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Five ones', inputDisplay: '[1,1,1,1,1], 3', args: [[1, 1, 1, 1, 1], 3], expected: 5 },
      { id: 't2', label: 'Single', inputDisplay: '[1], 1', args: [[1], 1], expected: 1, isHidden: true },
      { id: 't3', label: 'Leading zeros', inputDisplay: '[0,0,0,0,0,0,0,0,1], 1', args: [[0, 0, 0, 0, 0, 0, 0, 0, 1], 1], expected: 256, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-rec-18',
    week_number: 6,
    title: 'Partition to K Equal Sum Subsets',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Symmetry-Pruned K-Bucket Backtracking',
    pattern_trigger: 'Divide array into k equal-sum subsets -> Sort descending and place items into k buckets while breaking duplicate-bucket symmetry.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Stopping after failing on an empty bucket eliminates k! redundant permutations of identical empty buckets.',
    description: 'Given an integer array nums and an integer k, return true if it is possible to divide nums into k non-empty subsets whose sums are all equal.',
    constraints: ['1 <= k <= nums.length <= 16', '1 <= nums[i] <= 10^4'],
    examples: [
      { input: 'nums = [4,3,2,3,5,2,1], k = 4', output: 'true' },
      { input: 'nums = [1,2,3,4], k = 3', output: 'false' },
    ],
    hints: [
      'Quickly reject if sum(nums) % k != 0 or max(nums) > target.',
      'Sort nums descending so larger values fail fast near the root of the recursion tree.',
      'Skip bucket[i] if bucket[i] == bucket[i - 1], and break after testing one empty bucket.',
    ],
    approaches: {
      brute: { time: 'O(k^N)', space: 'O(N + k)', summary: 'Try placing each element into any of the k buckets.' },
      better: { time: 'O(N * 2^N)', space: 'O(2^N)', summary: 'Bitmask DP tracking current partial subset sum mod target.' },
      optimal: {
        time: 'O(k^N) pruned',
        space: 'O(N + k)',
        summary: 'Descending sort + bucket symmetry pruning (identical-sum skip & empty-bucket break).',
        python: `def canPartitionKSubsets(nums, k):
    total = sum(nums)
    if total % k != 0:
        return False
    target = total // k
    nums.sort(reverse=True)
    if nums[0] > target:
        return False
    buckets = [0] * k

    def dfs(idx):
        if idx == len(nums):
            return True
        val = nums[idx]
        for i in range(k):
            if buckets[i] + val > target:
                continue
            if i > 0 and buckets[i] == buckets[i - 1]:
                continue
            buckets[i] += val
            if dfs(idx + 1):
                return True
            buckets[i] -= val
            if buckets[i] == 0:
                break
        return False

    return dfs(0)`,
      },
    },
    company_tags: ['LinkedIn', 'Amazon', 'Google'],
    interview_followup: 'How can bitmask DP solve this iteratively in O(N * 2^N)?',
    function_name: 'canPartitionKSubsets',
    params: [
      { name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Valid 4 subsets', inputDisplay: '[4,3,2,3,5,2,1], 4', args: [[4, 3, 2, 3, 5, 2, 1], 4], expected: true },
      { id: 't2', label: 'Not divisible', inputDisplay: '[1,2,3,4], 3', args: [[1, 2, 3, 4], 3], expected: false, isHidden: true },
      { id: 't3', label: 'Divisible yet impossible', inputDisplay: '[2,2,2,2,3,4,5], 4', args: [[2, 2, 2, 2, 3, 4, 5], 4], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-rec-19',
    week_number: 6,
    title: 'Sudoku Solver',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Constraint-Propagation Backtracking',
    pattern_trigger: 'Fill 9x9 grid satisfying row/col/box uniqueness -> Maintain 3 bitmasks for O(1) validity checks while filling empty cells.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Replacing O(9) board scans per candidate digit with row, column, and 3x3-box bitmasks makes constraint checks O(1).',
    description: 'Given a 9x9 Sudoku integer board where 0 represents an empty cell and 1..9 are given digits, return the uniquely solved 9x9 Sudoku board.',
    constraints: ['board.length == 9', 'board[i].length == 9', '0 <= board[i][j] <= 9', 'Guaranteed unique solution'],
    examples: [
      {
        input: '9x9 grid starting [[5,3,0,0,7,0,0,0,0], ...]',
        output: '9x9 grid starting [[5,3,4,6,7,8,9,1,2], ...]',
      },
    ],
    hints: [
      'Map cell (r, c) to 3x3 box index (r // 3) * 3 + (c // 3).',
      'Track used digits via bitmasks rows[r], cols[c], boxes[b].',
      'Always pick the empty cell with fewest valid candidates (MRV heuristic) for massive speedup.',
    ],
    approaches: {
      brute: { time: 'O(9^81)', space: 'O(81)', summary: 'Fill empty cells scanning row, col, and box on every guess.' },
      better: { time: 'O(9^E)', space: 'O(81)', summary: 'Precompute row/col/box boolean arrays for O(1) candidate tests.' },
      optimal: {
        time: 'O(9^E) pruned',
        space: 'O(81)',
        summary: 'Bitmask constraint tracking with backtracking over empty cells.',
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
                boxes[(r // 3) * 3 + c // 3] |= bit

    def dfs(idx):
        if idx == len(empties):
            return True
        r, c = empties[idx]
        b = (r // 3) * 3 + c // 3
        used = rows[r] | cols[c] | boxes[b]
        for d in range(1, 10):
            bit = 1 << d
            if not (used & bit):
                grid[r][c] = d
                rows[r] |= bit
                cols[c] |= bit
                boxes[b] |= bit
                if dfs(idx + 1):
                    return True
                grid[r][c] = 0
                rows[r] ^= bit
                cols[c] ^= bit
                boxes[b] ^= bit
        return False

    dfs(0)
    return grid`,
      },
    },
    company_tags: ['Amazon', 'Microsoft', 'Google', 'Uber', 'Apple'],
    interview_followup: 'How does Minimum Remaining Values (MRV) eliminate almost all branching on standard Sudoku puzzles?',
    function_name: 'solveSudoku',
    params: [{ name: 'board', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      {
        id: 't1',
        label: 'Classic puzzle',
        inputDisplay: '9x9 classic Sudoku',
        args: [[
          [5, 3, 0, 0, 7, 0, 0, 0, 0],
          [6, 0, 0, 1, 9, 5, 0, 0, 0],
          [0, 9, 8, 0, 0, 0, 0, 6, 0],
          [8, 0, 0, 0, 6, 0, 0, 0, 3],
          [4, 0, 0, 8, 0, 3, 0, 0, 1],
          [7, 0, 0, 0, 2, 0, 0, 0, 6],
          [0, 6, 0, 0, 0, 0, 2, 8, 0],
          [0, 0, 0, 4, 1, 9, 0, 0, 5],
          [0, 0, 0, 0, 8, 0, 0, 7, 9],
        ]],
        expected: [
          [5, 3, 4, 6, 7, 8, 9, 1, 2],
          [6, 7, 2, 1, 9, 5, 3, 4, 8],
          [1, 9, 8, 3, 4, 2, 5, 6, 7],
          [8, 5, 9, 7, 6, 1, 4, 2, 3],
          [4, 2, 6, 8, 5, 3, 7, 9, 1],
          [7, 1, 3, 9, 2, 4, 8, 5, 6],
          [9, 6, 1, 5, 3, 7, 2, 8, 4],
          [2, 8, 7, 4, 1, 9, 6, 3, 5],
          [3, 4, 5, 2, 8, 6, 1, 7, 9],
        ],
      },
      {
        id: 't2',
        label: 'Near complete',
        inputDisplay: '4 missing cells',
        args: [[
          [5, 3, 0, 0, 7, 8, 9, 1, 2],
          [6, 7, 2, 1, 9, 5, 3, 4, 8],
          [1, 9, 8, 3, 4, 2, 5, 6, 7],
          [8, 5, 9, 7, 6, 1, 4, 2, 3],
          [4, 2, 6, 8, 5, 3, 7, 9, 1],
          [7, 1, 3, 9, 2, 4, 8, 5, 6],
          [9, 6, 1, 5, 3, 7, 2, 8, 4],
          [2, 8, 7, 4, 1, 9, 6, 3, 5],
          [0, 4, 0, 2, 8, 6, 1, 7, 9],
        ]],
        expected: [
          [5, 3, 4, 6, 7, 8, 9, 1, 2],
          [6, 7, 2, 1, 9, 5, 3, 4, 8],
          [1, 9, 8, 3, 4, 2, 5, 6, 7],
          [8, 5, 9, 7, 6, 1, 4, 2, 3],
          [4, 2, 6, 8, 5, 3, 7, 9, 1],
          [7, 1, 3, 9, 2, 4, 8, 5, 6],
          [9, 6, 1, 5, 3, 7, 2, 8, 4],
          [2, 8, 7, 4, 1, 9, 6, 3, 5],
          [3, 4, 5, 2, 8, 6, 1, 7, 9],
        ],
        isHidden: true,
      },
    ],
  },
  {
    problem_id: 'dsa-rec-20',
    week_number: 6,
    title: 'Letter Case Permutation',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Binary Branching Recursion',
    pattern_trigger: 'Toggle lowercase/uppercase at each letter position -> Branch twice on alpha chars, once on digits.',
    visualizer_type: 'recursion_tree',
    concept_summary: 'Each alphabetic character doubles the active prefix set while digits pass through unchanged.',
    description: 'Given a string s containing letters and digits, transform every letter individually to be lowercase or uppercase to create all possible strings, returning them in any order.',
    constraints: ['1 <= s.length <= 12'],
    examples: [
      { input: 's = "a1b2"', output: '["a1b2","a1B2","A1b2","A1B2"]' },
      { input: 's = "3z4"', output: '["3z4","3Z4"]' },
    ],
    hints: [
      'At index i, check if s[i].isalpha().',
      'If digit: single branch keeping s[i]; if letter: branch with s[i].lower() and s[i].upper().',
      'Collect completed buffer when i == len(s).',
    ],
    approaches: {
      brute: { time: 'O(N * 2^N)', space: 'O(N * 2^N)', summary: 'Iterative doubling across existing string list for each letter.' },
      better: { time: 'O(N * 2^L)', space: 'O(N * 2^L)', summary: 'Bitmask enumeration over L letter indices.' },
      optimal: {
        time: 'O(N * 2^L)',
        space: 'O(N * 2^L)',
        summary: 'DFS recursion branching only on alphabetic positions.',
        python: `def letterCasePermutation(s):
    res = []
    buf = list(s)
    def dfs(i):
        if i == len(buf):
            res.append(''.join(buf))
            return
        if buf[i].isalpha():
            buf[i] = buf[i].lower()
            dfs(i + 1)
            buf[i] = buf[i].upper()
            dfs(i + 1)
        else:
            dfs(i + 1)
    dfs(0)
    return res`,
      },
    },
    company_tags: ['Meta', 'Amazon', 'Yelp'],
    interview_followup: 'How do you generate permutations iteratively in bit-order using integer bitmasking?',
    function_name: 'letterCasePermutation',
    params: [{ name: 's', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'vector<string>', java: 'String[]' },
    comparator_mode: 'unordered_array',
    test_cases: [
      { id: 't1', label: 'Two letters', inputDisplay: '"a1b2"', args: ['a1b2'], expected: ['a1b2', 'a1B2', 'A1b2', 'A1B2'] },
      { id: 't2', label: 'One letter', inputDisplay: '"3z4"', args: ['3z4'], expected: ['3z4', '3Z4'], isHidden: true },
      { id: 't3', label: 'Digits only', inputDisplay: '"123"', args: ['123'], expected: ['123'], isHidden: true },
    ],
  },

  // =========================================================================
  // WEEK 7: Binary Trees & BSTs (10 Core + 10 Stretch = 20)
  // =========================================================================
  {
    problem_id: 'dsa-tree-01',
    week_number: 7,
    title: 'Maximum Depth of Binary Tree',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Bottom-Up Tree DFS',
    pattern_trigger: 'Height/depth of tree -> Base case null => 0; return 1 + max(depth(left), depth(right)).',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Every single-node problem reduces to combining answers from left and right subtrees.',
    description: 'Given the level-order array representation of a binary tree (null for missing nodes), return its maximum depth.',
    constraints: ['0 <= nodes <= 10^4'],
    examples: [{ input: 'root = [3,9,20,null,null,15,7]', output: '3' }],
    hints: ['Post-order Tree Recursion', 'Null node has depth 0.', 'Return 1 + max(maxDepth(left), maxDepth(right)).'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'BFS level count.' },
      better: { time: 'O(N)', space: 'O(H)', summary: 'Top-down DFS passing current depth.' },
      optimal: { time: 'O(N)', space: 'O(H)', summary: 'Bottom-up recursion 1 + max(L, R).' },
    },
    company_tags: ['Amazon', 'Microsoft', 'TCS', 'LinkedIn'],
    interview_followup: 'What is the space complexity for a completely skewed tree vs balanced tree?',
    function_name: 'maxDepth',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Depth 3', inputDisplay: '[3,9,20,null,null,15,7]', args: [[3, 9, 20, null, null, 15, 7]], expected: 3 },
      { id: 't2', label: 'Empty', inputDisplay: '[]', args: [[]], expected: 0, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-tree-02',
    week_number: 7,
    title: 'Invert Binary Tree',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Top-Down / Bottom-Up Tree DFS',
    pattern_trigger: 'Mirror a tree -> Swap left and right children at every node.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Swap children recursively (DFS) or iteratively via queue (BFS).',
    description: 'Given a level-order binary tree array, invert the tree (mirror left and right children) and return its level-order array.',
    constraints: ['0 <= nodes <= 100'],
    examples: [{ input: 'root = [4,2,7,1,3,6,9]', output: '[4,7,2,9,6,3,1]' }],
    hints: ['Recursive Child Swap', 'Swap node.left and node.right.', 'Recurse on both subtrees.'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'BFS queue swapping children.' },
      better: { time: 'O(N)', space: 'O(H)', summary: 'Pre-order recursive swap.' },
      optimal: { time: 'O(N)', space: 'O(H)', summary: 'DFS child swap.' },
    },
    company_tags: ['Google', 'Amazon', 'Flipkart'],
    interview_followup: 'Implement iterative inversion using a stack or queue.',
    function_name: 'invertTree',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'vector<optional<int>>', java: 'Integer[]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[4,2,7,1,3,6,9]', args: [[4, 2, 7, 1, 3, 6, 9]], expected: [4, 7, 2, 9, 6, 3, 1] },
    ],
  },
  {
    problem_id: 'dsa-tree-03',
    week_number: 7,
    title: 'Diameter of Binary Tree',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Post-Order DFS (Height + Global Best)',
    pattern_trigger: 'Longest path between any two nodes -> At each node, candidate diameter = leftH + rightH while returning 1 + max(leftH, rightH).',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Computing height and diameter in the same post-order pass avoids O(N^2) re-traversal.',
    description: 'Given a level-order binary tree array, return the length (number of edges) of the diameter of the tree.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: 'root = [1,2,3,4,5]', output: '3' }],
    hints: ['Post-Order Height Pass', 'Update ans = max(ans, leftH + rightH) at every node.', 'Return 1 + max(leftH, rightH) to parent.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(H)', summary: 'Compute leftHeight + rightHeight independently at every node.' },
      better: { time: 'O(N)', space: 'O(H)', summary: 'Single post-order DFS returning height and updating diameter.' },
      optimal: { time: 'O(N)', space: 'O(H)', summary: 'Single-pass post-order height + global max.' },
    },
    company_tags: ['Amazon', 'Facebook', 'Google', 'Paytm'],
    interview_followup: 'How do you extend this to Binary Tree Maximum Path Sum?',
    function_name: 'diameterOfBinaryTree',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[1,2,3,4,5]', args: [[1, 2, 3, 4, 5]], expected: 3 },
    ],
  },
  {
    problem_id: 'dsa-tree-04',
    week_number: 7,
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'BFS Queue (Level Snapshot)',
    pattern_trigger: 'Group nodes by depth -> Snapshot levelSize = queue.length at the start of each BFS outer iteration.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Freezing levelSize before popping isolates each level cleanly into its own array.',
    description: 'Given a level-order binary tree array, return the level-order traversal of its node values grouped by level.',
    constraints: ['0 <= nodes <= 2000'],
    examples: [{ input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' }],
    hints: ['BFS with Queue', 'While queue non-empty, loop for _ in range(len(queue)).', 'Push left/right non-null children for next level.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'DFS printing one level at a time.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'DFS passing depth index into levels[depth].' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'Queue-based BFS with levelSize snapshot.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Flipkart', 'Adobe'],
    interview_followup: 'How do you turn this into Zigzag Level Order Traversal?',
    function_name: 'levelOrder',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[3,9,20,null,null,15,7]', args: [[3, 9, 20, null, null, 15, 7]], expected: [[3], [9, 20], [15, 7]] },
    ],
  },
  {
    problem_id: 'dsa-tree-05',
    week_number: 7,
    title: 'Lowest Common Ancestor of a Binary Tree',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Post-Order LCA Recursion',
    pattern_trigger: 'First shared ancestor of p and q -> Return node if node == p or q; if both left & right return non-null, current node is LCA.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Bubble up matched targets; the split point where both subtrees return non-null is the LCA.',
    description: 'Given a level-order binary tree array of unique values and two values p and q, return the value of their lowest common ancestor.',
    constraints: ['2 <= nodes <= 10^5', 'All Node.val are unique'],
    examples: [{ input: 'root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1', output: '3' }],
    hints: ['Post-Order Bubble-Up', 'Base case: null or node.val == p or node.val == q -> return node.', 'If left and right both non-null -> return node; else return left or right.'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Record root-to-p and root-to-q paths and find last common node.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Parent pointer map + ancestor HashSet.' },
      optimal: { time: 'O(N)', space: 'O(H)', summary: 'Single post-order DFS returning matched node or LCA.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Facebook', 'Google', 'Flipkart'],
    interview_followup: 'How is LCA much simpler (O(H) time, O(1) iterative space) in a Binary Search Tree?',
    function_name: 'lowestCommonAncestor',
    params: [
      { name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' },
      { name: 'p', cppType: 'int', javaType: 'int' },
      { name: 'q', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'p=5, q=1', inputDisplay: 'tree, 5, 1', args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 1], expected: 3 },
      { id: 't2', label: 'p=5, q=4', inputDisplay: 'tree, 5, 4', args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 4], expected: 5, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-tree-06',
    week_number: 7,
    title: 'Validate Binary Search Tree',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'BST Range Propagation (min, max)',
    pattern_trigger: 'Verify global BST invariant -> Pass valid open interval (low, high) down recursion; left gets (low, val), right gets (val, high).',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Checking only immediate children fails when a deep grandchild violates an ancestor bound.',
    description: 'Given a level-order binary tree array, determine if it is a valid binary search tree (BST).',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: 'root = [2,1,3]', output: 'true' }, { input: 'root = [5,1,4,null,null,3,6]', output: 'false' }],
    hints: ['Range Bounds (low, high) or Inorder Check', 'Pass (-inf, +inf) from root.', 'Verify low < node.val < high at every node.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(H)', summary: 'Check max(left) < root < min(right) at each node.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Collect inorder traversal and check strictly increasing.' },
      optimal: { time: 'O(N)', space: 'O(H)', summary: 'Top-down (minVal, maxVal) range propagation.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Goldman Sachs', 'Paytm'],
    interview_followup: 'Why should bounds be initialized to -inf / +inf (or 64-bit long) instead of INT_MIN / INT_MAX?',
    function_name: 'isValidBST',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Valid', inputDisplay: '[2,1,3]', args: [[2, 1, 3]], expected: true },
      { id: 't2', label: 'Invalid', inputDisplay: '[5,1,4,null,null,3,6]', args: [[5, 1, 4, null, null, 3, 6]], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-tree-07',
    week_number: 7,
    title: 'Kth Smallest Element in a BST',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'BST Inorder Traversal',
    pattern_trigger: 'Inorder of BST is sorted ascending -> Iterative/recursive inorder counting up to k.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Stopping early at the kth visited node takes O(H + k) time.',
    description: 'Given a level-order BST array and integer k, return the kth smallest value (1-indexed).',
    constraints: ['1 <= k <= N <= 10^4'],
    examples: [{ input: 'root = [3,1,4,null,2], k = 1', output: '1' }],
    hints: ['Iterative Inorder Stack', 'Go left pushing nodes.', 'Pop node, decrement k; when k == 0 return node.val; move to node.right.'],
    approaches: {
      brute: { time: 'O(N log N)', space: 'O(N)', summary: 'Collect all values and sort.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Full inorder list then index k-1.' },
      optimal: { time: 'O(H + k)', space: 'O(H)', summary: 'Early-stopping iterative inorder DFS.' },
    },
    company_tags: ['Amazon', 'Google', 'Uber', 'Adobe'],
    interview_followup: 'If the BST is modified frequently, how do you query kth smallest in O(H)?',
    function_name: 'kthSmallest',
    params: [
      { name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'k=1', inputDisplay: '[3,1,4,null,2], 1', args: [[3, 1, 4, null, 2], 1], expected: 1 },
      { id: 't2', label: 'k=3', inputDisplay: '[5,3,6,2,4,null,null,1], 3', args: [[5, 3, 6, 2, 4, null, null, 1], 3], expected: 3, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-tree-08',
    week_number: 7,
    title: 'Binary Tree Right Side View',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'BFS Last-of-Level / Reverse Preorder',
    pattern_trigger: 'Rightmost visible node per depth -> BFS taking last element per level (or Root->Right->Left DFS recording first visit at depth).',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Visiting right child before left child means the first node seen at any new depth is always the right view.',
    description: 'Given a level-order binary tree array, return the values of the nodes you can see ordered from top to bottom when standing on the right side.',
    constraints: ['0 <= nodes <= 100'],
    examples: [{ input: 'root = [1,2,3,null,5,null,4]', output: '[1,3,4]' }],
    hints: ['Level Order / Right-First DFS', 'BFS: take last node popped at each level.', 'DFS: traverse root -> right -> left and append when depth == len(res).'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Full level order and pick last element of each row.' },
      better: { time: 'O(N)', space: 'O(W)', summary: 'BFS recording level end.' },
      optimal: { time: 'O(N)', space: 'O(H)', summary: 'Right-first DFS recording depth == len(res).' },
    },
    company_tags: ['Amazon', 'Facebook', 'Flipkart', 'Paytm'],
    interview_followup: 'How do you compute Top View and Bottom View of a binary tree?',
    function_name: 'rightSideView',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'vector<int>', java: 'List<Integer>' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[1,2,3,null,5,null,4]', args: [[1, 2, 3, null, 5, null, 4]], expected: [1, 3, 4] },
    ],
  },
  {
    problem_id: 'dsa-tree-09',
    week_number: 7,
    title: 'Balanced Binary Tree',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Bottom-Up Height with -1 Sentinel',
    pattern_trigger: 'Check |h(L) - h(R)| <= 1 everywhere in O(N) -> Return -1 immediately from imbalanced subtree.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Propagating -1 short-circuits imbalanced subtrees without a separate height helper.',
    description: 'Given a level-order binary tree array, determine if it is height-balanced.',
    constraints: ['0 <= nodes <= 5000'],
    examples: [{ input: 'root = [3,9,20,null,null,15,7]', output: 'true' }],
    hints: ['Post-Order Sentinel -1', 'Compute lh and rh; if either is -1 or abs(lh - rh) > 1 return -1.', 'Otherwise return 1 + max(lh, rh).'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(H)', summary: 'Top-down calling getHeight() at every node.' },
      better: { time: 'O(N)', space: 'O(H)', summary: 'Return pair(balanced, height).' },
      optimal: { time: 'O(N)', space: 'O(H)', summary: 'Single post-order DFS returning -1 on imbalance.' },
    },
    company_tags: ['Amazon', 'TCS', 'Infosys', 'Microsoft'],
    interview_followup: 'What is the worst-case height of a height-balanced AVL tree with N nodes?',
    function_name: 'isBalanced',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Balanced', inputDisplay: '[3,9,20,null,null,15,7]', args: [[3, 9, 20, null, null, 15, 7]], expected: true },
      { id: 't2', label: 'Unbalanced', inputDisplay: '[1,2,2,3,3,null,null,4,4]', args: [[1, 2, 2, 3, 3, null, null, 4, 4]], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-tree-10',
    week_number: 7,
    title: 'Symmetric Tree (Mirror Check)',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Dual-Pointer Tree Recursion',
    pattern_trigger: 'Left subtree mirrors right subtree -> Compare isMirror(a.left, b.right) && isMirror(a.right, b.left).',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Recursive mirror comparison pairs outer children and inner children together.',
    description: 'Given a level-order binary tree array, check whether it is a mirror of itself (symmetric around its center).',
    constraints: ['1 <= nodes <= 1000'],
    examples: [{ input: 'root = [1,2,2,3,4,4,3]', output: 'true' }],
    hints: ['Mirror Helper(t1, t2)', 'If both null return true; if one null or values differ return false.', 'Return isMirror(t1.left, t2.right) and isMirror(t1.right, t2.left).'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Level order checking each level is palindrome.' },
      better: { time: 'O(N)', space: 'O(H)', summary: 'Recursive dual-subtree mirror check.' },
      optimal: { time: 'O(N)', space: 'O(H)', summary: 'DFS mirror comparison.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Adobe', 'TCS'],
    interview_followup: 'Write an iterative queue-based check.',
    function_name: 'isSymmetric',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Symmetric', inputDisplay: '[1,2,2,3,4,4,3]', args: [[1, 2, 2, 3, 4, 4, 3]], expected: true },
      { id: 't2', label: 'Asymmetric', inputDisplay: '[1,2,2,null,3,null,3]', args: [[1, 2, 2, null, 3, null, 3]], expected: false, isHidden: true },
    ],
  },
  // Week 7 Stretch (5)
  {
    problem_id: 'dsa-tree-11',
    week_number: 7,
    title: 'Binary Tree Maximum Path Sum',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Post-Order Path Contribution DFS',
    pattern_trigger: 'Max path anywhere in tree (negative nodes allowed) -> Clamp child gains at 0: max(0, dfs(child)); update global = val + leftGain + rightGain.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Each node can split once (left + node + right) for the global max, while returning only the best single branch upward.',
    description: 'Given a level-order binary tree array, return the maximum path sum of any non-empty path.',
    constraints: ['1 <= nodes <= 3 * 10^4', '-1000 <= val <= 1000'],
    examples: [{ input: 'root = [-10,9,20,null,null,15,7]', output: '42' }],
    hints: ['Post-Order Gain Clamping', 'leftGain = max(0, dfs(left)), rightGain = max(0, dfs(right)).', 'Update best = max(best, val + leftGain + rightGain); return val + max(leftGain, rightGain).'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Test paths between all node pairs.' },
      better: { time: 'O(N)', space: 'O(H)', summary: 'Post-order DFS clamping negative branches to 0.' },
      optimal: { time: 'O(N)', space: 'O(H)', summary: 'Single post-order traversal.' },
    },
    company_tags: ['Google', 'Amazon', 'Facebook', 'Microsoft', 'DE Shaw'],
    interview_followup: 'Why must global best be initialized to -inf rather than 0?',
    function_name: 'maxPathSum',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '42', inputDisplay: '[-10,9,20,null,null,15,7]', args: [[-10, 9, 20, null, null, 15, 7]], expected: 42 },
    ],
  },
  {
    problem_id: 'dsa-tree-12',
    week_number: 7,
    title: 'Construct Binary Tree from Preorder and Inorder',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Divide & Conquer with Index HashMap',
    pattern_trigger: 'Preorder gives root; Inorder splits left/right subtrees -> Map inorder value -> index for O(1) split.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Preorder pops roots left-to-right; looking up the root in inorder gives exact subtree bounds.',
    description: 'Given preorder and inorder traversal arrays, reconstruct the binary tree and return its level-order array.',
    constraints: ['1 <= N <= 3000', 'Unique node values'],
    examples: [{ input: 'preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]', output: '[3,9,20,null,null,15,7]' }],
    hints: ['HashMap of Inorder Indices', 'Precompute idxMap[val] = i for inorder.', 'Take root = preorder[preIdx++], split [inL, mid-1] and [mid+1, inR].'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Linear scan in inorder at each recursive step.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'HashMap lookup for inorder split.' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'O(1) split lookup + pointer index recursion.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Flipkart', 'Adobe'],
    interview_followup: 'Can you uniquely reconstruct a general binary tree from Preorder + Postorder alone?',
    function_name: 'buildTree',
    params: [
      { name: 'preorder', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'inorder', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'vector<optional<int>>', java: 'Integer[]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[3,9,20,15,7], [9,3,15,20,7]', args: [[3, 9, 20, 15, 7], [9, 3, 15, 20, 7]], expected: [3, 9, 20, null, null, 15, 7] },
    ],
  },
  {
    problem_id: 'dsa-tree-13',
    week_number: 7,
    title: 'Binary Tree Zigzag Level Order Traversal',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'BFS with Alternating Write Direction',
    pattern_trigger: 'Alternate left->right and right->left per level -> Pre-allocate row of size L and fill at idx or (L - 1 - idx).',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Writing directly into reversed slots avoids calling reverse() on odd levels.',
    description: 'Given a level-order binary tree array, return the zigzag level-order traversal of its nodes.',
    constraints: ['0 <= nodes <= 2000'],
    examples: [{ input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[20,9],[15,7]]' }],
    hints: ['BFS + Toggle Flag', 'Flip leftToRight bool after each level.', 'Place i-th node at index (leftToRight ? i : size - 1 - i).'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Normal BFS + reverse odd rows.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Index-mapped BFS without reversing.' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'Queue BFS writing directly into forward/reverse indices.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Flipkart', 'Goldman Sachs'],
    interview_followup: 'How do you implement this using two stacks?',
    function_name: 'zigzagLevelOrder',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[3,9,20,null,null,15,7]', args: [[3, 9, 20, null, null, 15, 7]], expected: [[3], [20, 9], [15, 7]] },
    ],
  },
  {
    problem_id: 'dsa-tree-14',
    week_number: 7,
    title: 'Serialize and Deserialize Binary Tree',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Preorder / BFS Null-Marker Encoding',
    pattern_trigger: 'Round-trip any tree to string and back -> Emit "#" for null children in preorder or level-order.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Including explicit null markers makes a single preorder traversal uniquely decodable.',
    description: 'Serialize a level-order binary tree array into a compact preorder comma-separated string with "#" for nulls, then deserialize it back to its level-order array.',
    constraints: ['0 <= nodes <= 10^4'],
    examples: [{ input: 'root = [1,2,3,null,null,4,5]', output: '[1,2,3,null,null,4,5]' }],
    hints: ['Preorder + "#" Null Sentinel', 'Serialize: emit val or "#".', 'Deserialize: consume iterator token by token recursively.'],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Level order array stringification.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Preorder DFS stream with "#" sentinels.' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'Preorder/BFS compact token stream.' },
    },
    company_tags: ['Google', 'Amazon', 'Facebook', 'Uber', 'LinkedIn'],
    interview_followup: 'How can you serialize a BST more compactly without null markers?',
    function_name: 'serializeDeserialize',
    params: [{ name: 'tree', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'vector<optional<int>>', java: 'Integer[]' },
    test_cases: [
      { id: 't1', label: 'Roundtrip', inputDisplay: '[1,2,3,null,null,4,5]', args: [[1, 2, 3, null, null, 4, 5]], expected: [1, 2, 3, null, null, 4, 5] },
    ],
  },
  {
    problem_id: 'dsa-tree-15',
    week_number: 7,
    title: 'Subtree of Another Tree',
    difficulty: 'Easy',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Tree Matching / Merkle Hash',
    pattern_trigger: 'Does subRoot match any subtree of root? -> Check isSameTree at each node (or serialize + KMP).',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Preorder serialization with delimiters + KMP/Z-algorithm reduces O(M*N) to O(M+N).',
    description: 'Given two binary trees root and subRoot (level-order arrays), return true if there is a subtree of root with the same structure and node values as subRoot.',
    constraints: ['1 <= N <= 2000'],
    examples: [{ input: 'root = [3,4,5,1,2], subRoot = [4,1,2]', output: 'true' }],
    hints: ['isSameTree Helper', 'At each node of root, test isSameTree(node, subRoot).', 'Or serialize both with "^val#" markers and substring match.'],
    approaches: {
      brute: { time: 'O(M * N)', space: 'O(H)', summary: 'Check isSameTree at every node.' },
      better: { time: 'O(M + N)', space: 'O(M + N)', summary: 'Tree serialization + KMP substring search.' },
      optimal: { time: 'O(M + N)', space: 'O(M + N)', summary: 'Merkle tree hashing / delimited serialization.' },
    },
    company_tags: ['Amazon', 'Facebook', 'Google'],
    interview_followup: 'Why must serialized integers have a prefix delimiter like "^" before matching?',
    function_name: 'isSubtree',
    params: [
      { name: 'root', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' },
      { name: 'subRoot', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Match', inputDisplay: '[3,4,5,1,2], [4,1,2]', args: [[3, 4, 5, 1, 2], [4, 1, 2]], expected: true },
    ],
  },
  {
    problem_id: 'dsa-tree-16',
    week_number: 7,
    title: 'Same Tree',
    difficulty: 'Easy',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Parallel Structural DFS',
    pattern_trigger: 'Compare two binary trees for exact equality -> Recurse (p.left, q.left) and (p.right, q.right) simultaneously.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Base cases resolve null/null -> true and one-null -> false before comparing node values.',
    description: 'Given the level-order arrays p and q of two binary trees (where null marks absent nodes), return true if both trees are structurally identical and have identical node values.',
    constraints: ['0 <= number of nodes <= 100'],
    examples: [
      { input: 'p = [1,2,3], q = [1,2,3]', output: 'true' },
      { input: 'p = [1,2], q = [1,null,2]', output: 'false' },
    ],
    hints: [
      'Reconstruct nodes (or track left/right offsets) from level-order arrays.',
      'Return true if both current nodes are null; false if only one is null or values differ.',
      'Recurse into left children and right children.',
    ],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Serialize both trees with null markers and compare strings.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Iterative BFS queue holding pairs (nodeP, nodeQ).' },
      optimal: {
        time: 'O(N)',
        space: 'O(H)',
        summary: 'Simultaneous recursive preorder check of structure and values.',
        python: `from collections import deque

def isSameTree(p, q):
    class Node:
        def __init__(self, v):
            self.val = v
            self.left = None
            self.right = None

    def build(arr):
        if not arr or arr[0] is None:
            return None
        root = Node(arr[0])
        dq = deque([root])
        i = 1
        while dq and i < len(arr):
            node = dq.popleft()
            if i < len(arr) and arr[i] is not None:
                node.left = Node(arr[i])
                dq.append(node.left)
            i += 1
            if i < len(arr) and arr[i] is not None:
                node.right = Node(arr[i])
                dq.append(node.right)
            i += 1
        return root

    def same(a, b):
        if not a and not b:
            return True
        if not a or not b or a.val != b.val:
            return False
        return same(a.left, b.left) and same(a.right, b.right)

    return same(build(p), build(q))`,
      },
    },
    company_tags: ['Amazon', 'Microsoft', 'Google', 'Bloomberg'],
    interview_followup: 'How does Morris traversal compare two trees in O(1) extra space?',
    function_name: 'isSameTree',
    params: [
      { name: 'p', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' },
      { name: 'q', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Identical', inputDisplay: '[1,2,3], [1,2,3]', args: [[1, 2, 3], [1, 2, 3]], expected: true },
      { id: 't2', label: 'Structure mismatch', inputDisplay: '[1,2], [1,null,2]', args: [[1, 2], [1, null, 2]], expected: false, isHidden: true },
      { id: 't3', label: 'Value mismatch', inputDisplay: '[1,2,1], [1,1,2]', args: [[1, 2, 1], [1, 1, 2]], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-tree-17',
    week_number: 7,
    title: 'Path Sum',
    difficulty: 'Easy',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Root-to-Leaf Target Subtraction DFS',
    pattern_trigger: 'Any root-to-leaf path summing to target -> Subtract node.val down recursion and verify equality only at leaf nodes.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'An internal node with one null child is NOT a leaf; target check is only valid when left is null AND right is null.',
    description: 'Given a binary tree root in level-order representation and an integer targetSum, return true if there exists a root-to-leaf path whose values sum to targetSum.',
    constraints: ['0 <= number of nodes <= 5000', '-1000 <= node.val, targetSum <= 1000'],
    examples: [
      { input: 'root = [5,4,8,11,null,13,4,7,2,null,null,null,1], targetSum = 22', output: 'true' },
      { input: 'root = [1,2,3], targetSum = 5', output: 'false' },
    ],
    hints: [
      'Empty tree always returns false, even when targetSum == 0.',
      'A node is a leaf iff both node.left and node.right are None.',
      'Check remaining == node.val at leaves; otherwise recurse left/right with remaining - node.val.',
    ],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Collect all root-to-leaf path sums and test membership.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Iterative BFS/DFS storing (node, runningRemaining).' },
      optimal: {
        time: 'O(N)',
        space: 'O(H)',
        summary: 'Recursive DFS subtracting node.val and checking leaf termination.',
        python: `from collections import deque

def hasPathSum(root, targetSum):
    class Node:
        def __init__(self, v):
            self.val = v
            self.left = None
            self.right = None

    def build(arr):
        if not arr or arr[0] is None:
            return None
        r = Node(arr[0])
        dq = deque([r])
        i = 1
        while dq and i < len(arr):
            node = dq.popleft()
            if i < len(arr) and arr[i] is not None:
                node.left = Node(arr[i])
                dq.append(node.left)
            i += 1
            if i < len(arr) and arr[i] is not None:
                node.right = Node(arr[i])
                dq.append(node.right)
            i += 1
        return r

    def dfs(node, rem):
        if not node:
            return False
        rem -= node.val
        if not node.left and not node.right:
            return rem == 0
        return dfs(node.left, rem) or dfs(node.right, rem)

    return dfs(build(root), targetSum)`,
      },
    },
    company_tags: ['Amazon', 'Microsoft', 'Facebook', 'Oracle'],
    interview_followup: 'How do Path Sum II (all paths) and Path Sum III (any downward path) modify this DFS?',
    function_name: 'hasPathSum',
    params: [
      { name: 'root', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' },
      { name: 'targetSum', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Valid path 22', inputDisplay: '[5,4,8,11,null,13,4,7,2,null,null,null,1], 22', args: [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1], 22], expected: true },
      { id: 't2', label: 'No match', inputDisplay: '[1,2,3], 5', args: [[1, 2, 3], 5], expected: false, isHidden: true },
      { id: 't3', label: 'Empty tree', inputDisplay: '[], 0', args: [[], 0], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-tree-18',
    week_number: 7,
    title: 'Count Good Nodes in Binary Tree',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Top-Down Running-Max DFS',
    pattern_trigger: 'Node validity depends on max ancestor value -> Pass max_so_far downward through preorder DFS.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Passing path state top-down allows O(1) ancestor-max comparison at every node without storing paths.',
    description: 'Given a binary tree root in level-order representation, a node X is good if the path from root to X contains no node with value strictly greater than X.val. Return the count of good nodes.',
    constraints: ['1 <= number of nodes <= 10^5', '-10^4 <= node.val <= 10^4'],
    examples: [
      { input: 'root = [3,1,4,3,null,1,5]', output: '4' },
      { input: 'root = [3,3,null,4,2]', output: '3' },
    ],
    hints: [
      'A node is good iff node.val >= max_val_on_ancestor_path.',
      'Update new_max = max(max_so_far, node.val) before recursing into children.',
      'Equal values still count as good (no strictly greater ancestor).',
    ],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(H)', summary: 'Track full ancestor list to each node and compute max.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Iterative BFS/DFS storing (node, maxSoFar).' },
      optimal: {
        time: 'O(N)',
        space: 'O(H)',
        summary: 'Preorder DFS passing running maximum top-down.',
        python: `from collections import deque

def goodNodes(root):
    class Node:
        def __init__(self, v):
            self.val = v
            self.left = None
            self.right = None

    def build(arr):
        if not arr or arr[0] is None:
            return None
        r = Node(arr[0])
        dq = deque([r])
        i = 1
        while dq and i < len(arr):
            node = dq.popleft()
            if i < len(arr) and arr[i] is not None:
                node.left = Node(arr[i])
                dq.append(node.left)
            i += 1
            if i < len(arr) and arr[i] is not None:
                node.right = Node(arr[i])
                dq.append(node.right)
            i += 1
        return r

    def dfs(node, mx):
        if not node:
            return 0
        cnt = 1 if node.val >= mx else 0
        nmx = max(mx, node.val)
        return cnt + dfs(node.left, nmx) + dfs(node.right, nmx)

    tree = build(root)
    return 0 if not tree else dfs(tree, tree.val)`,
      },
    },
    company_tags: ['Microsoft', 'Amazon', 'Google'],
    interview_followup: 'Does preorder vs BFS affect space complexity on skewed vs complete trees?',
    function_name: 'goodNodes',
    params: [{ name: 'root', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '4 good nodes', inputDisplay: '[3,1,4,3,null,1,5]', args: [[3, 1, 4, 3, null, 1, 5]], expected: 4 },
      { id: 't2', label: 'Equal values', inputDisplay: '[3,3,null,4,2]', args: [[3, 3, null, 4, 2]], expected: 3, isHidden: true },
      { id: 't3', label: 'Single root', inputDisplay: '[1]', args: [[1]], expected: 1, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-tree-19',
    week_number: 7,
    title: 'Lowest Common Ancestor of a BST',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'BST Split-Point Search',
    pattern_trigger: 'LCA in a Binary Search Tree -> Walk down while both p and q sit on the same side of cur; stop at first split.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Unlike general binary tree LCA, BST ordering finds the split point iteratively in O(H) time and O(1) space.',
    description: 'Given a Binary Search Tree root (level-order representation with unique values) and two node values p and q present in the BST, return the value of their lowest common ancestor (LCA).',
    constraints: ['2 <= number of nodes <= 10^5', 'All node values are unique', 'p != q and both exist in BST'],
    examples: [
      { input: 'root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8', output: '6' },
      { input: 'root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4', output: '2' },
    ],
    hints: [
      'If both p and q are smaller than cur.val, the LCA must lie in cur.left.',
      'If both p and q are greater than cur.val, the LCA must lie in cur.right.',
      'Otherwise cur splits p and q (or equals one of them), so cur is the LCA.',
    ],
    approaches: {
      brute: { time: 'O(N)', space: 'O(H)', summary: 'Run general binary tree LCA ignoring BST order.' },
      better: { time: 'O(H)', space: 'O(H)', summary: 'Recursive BST descent.' },
      optimal: {
        time: 'O(H)',
        space: 'O(1) iterative',
        summary: 'Iterative BST walk stopping at first node between p and q.',
        python: `from collections import deque

def lowestCommonAncestorBST(root, p, q):
    class Node:
        def __init__(self, v):
            self.val = v
            self.left = None
            self.right = None

    def build(arr):
        if not arr or arr[0] is None:
            return None
        r = Node(arr[0])
        dq = deque([r])
        i = 1
        while dq and i < len(arr):
            node = dq.popleft()
            if i < len(arr) and arr[i] is not None:
                node.left = Node(arr[i])
                dq.append(node.left)
            i += 1
            if i < len(arr) and arr[i] is not None:
                node.right = Node(arr[i])
                dq.append(node.right)
            i += 1
        return r

    cur = build(root)
    while cur:
        if p < cur.val and q < cur.val:
            cur = cur.left
        elif p > cur.val and q > cur.val:
            cur = cur.right
        else:
            return cur.val
    return -1`,
      },
    },
    company_tags: ['Amazon', 'Meta', 'LinkedIn', 'Microsoft'],
    interview_followup: 'What is the worst-case time complexity if the BST is completely skewed?',
    function_name: 'lowestCommonAncestorBST',
    params: [
      { name: 'root', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' },
      { name: 'p', cppType: 'int', javaType: 'int' },
      { name: 'q', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Split at root', inputDisplay: '[6,2,8,0,4,7,9,null,null,3,5], 2, 8', args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8], expected: 6 },
      { id: 't2', label: 'Ancestor equals p', inputDisplay: '[6,2,8,0,4,7,9,null,null,3,5], 2, 4', args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4], expected: 2, isHidden: true },
      { id: 't3', label: 'Two nodes', inputDisplay: '[2,1], 2, 1', args: [[2, 1], 2, 1], expected: 2, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-tree-20',
    week_number: 7,
    title: 'Flatten Binary Tree to Preorder Sequence',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Morris Preorder / Reverse-Postorder',
    pattern_trigger: 'Flatten tree into right-skewed preorder list -> Rewire right-most predecessor of left subtree to node.right.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Finding the rightmost node of cur.left and attaching cur.right there performs in-place flattening in O(1) space.',
    description: 'Given a binary tree root in level-order representation, flatten it into a right-skewed chain following preorder traversal and return the resulting sequence of values.',
    constraints: ['0 <= number of nodes <= 2000'],
    examples: [
      { input: 'root = [1,2,5,3,4,null,6]', output: '[1,2,3,4,5,6]' },
      { input: 'root = []', output: '[]' },
    ],
    hints: [
      'Reverse postorder (right -> left -> root) maintains a single prev pointer.',
      'Alternatively, Morris-style: if cur.left exists, find its rightmost node pre, set pre.right = cur.right, cur.right = cur.left, cur.left = None.',
      'Walk cur = cur.right to collect the flattened sequence.',
    ],
    approaches: {
      brute: { time: 'O(N)', space: 'O(N)', summary: 'Collect preorder traversal into list and return it.' },
      better: { time: 'O(N)', space: 'O(H)', summary: 'Reverse postorder recursion chaining via prev node pointer.' },
      optimal: {
        time: 'O(N)',
        space: 'O(1) extra on nodes',
        summary: 'Morris threading rewires left subtree rightmost tail before node.right.',
        python: `from collections import deque

def flattenTreeToPreorder(root):
    class Node:
        def __init__(self, v):
            self.val = v
            self.left = None
            self.right = None

    def build(arr):
        if not arr or arr[0] is None:
            return None
        r = Node(arr[0])
        dq = deque([r])
        i = 1
        while dq and i < len(arr):
            node = dq.popleft()
            if i < len(arr) and arr[i] is not None:
                node.left = Node(arr[i])
                dq.append(node.left)
            i += 1
            if i < len(arr) and arr[i] is not None:
                node.right = Node(arr[i])
                dq.append(node.right)
            i += 1
        return r

    head = build(root)
    cur = head
    while cur:
        if cur.left:
            pre = cur.left
            while pre.right:
                pre = pre.right
            pre.right = cur.right
            cur.right = cur.left
            cur.left = None
        cur = cur.right

    out = []
    cur = head
    while cur:
        out.append(cur.val)
        cur = cur.right
    return out`,
      },
    },
    company_tags: ['Meta', 'Amazon', 'Microsoft', 'Bloomberg'],
    interview_followup: 'Why does each edge get traversed at most twice in Morris flattening despite the inner while loop?',
    function_name: 'flattenTreeToPreorder',
    params: [{ name: 'root', cppType: 'vector<optional<int>>&', javaType: 'Integer[]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Standard tree', inputDisplay: '[1,2,5,3,4,null,6]', args: [[1, 2, 5, 3, 4, null, 6]], expected: [1, 2, 3, 4, 5, 6] },
      { id: 't2', label: 'Empty', inputDisplay: '[]', args: [[]], expected: [], isHidden: true },
      { id: 't3', label: 'Single node', inputDisplay: '[0]', args: [[0]], expected: [0], isHidden: true },
    ],
  },

  // =========================================================================
  // WEEK 8: Heaps & Greedy Algorithms (10 Core + 10 Stretch = 20)
  // =========================================================================
  {
    problem_id: 'dsa-heap-01',
    week_number: 8,
    title: 'Kth Largest Element in an Array',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Min-Heap of Size K',
    pattern_trigger: 'Kth largest in O(N log K) -> Maintain a Min-Heap capped at size K; top of heap is Kth largest.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Keeping only the K largest elements in a min-heap makes evicting the smallest among them O(log K).',
    description: 'Given an integer array nums and an integer k, return the kth largest element in the array.',
    constraints: ['1 <= k <= nums.length <= 10^5'],
    examples: [{ input: 'nums = [3,2,1,5,6,4], k = 2', output: '5' }],
    hints: ['Min-Heap of Size K', 'Push each element into min-heap.', 'Whenever heap size > k, pop minimum; answer is heap top.'],
    approaches: {
      brute: { time: 'O(N log N)', space: 'O(1)', summary: 'Sort descending and pick index k-1.' },
      better: { time: 'O(N log K)', space: 'O(K)', summary: 'Size-K Min-Heap.' },
      optimal: { time: 'O(N) avg', space: 'O(1)', summary: 'Quickselect (randomized Hoare partition).' },
    },
    company_tags: ['Amazon', 'Facebook', 'Microsoft', 'Flipkart', 'Adobe'],
    interview_followup: 'When does Quickselect degrade to O(N^2), and how does random pivot / 3-way partition mitigate it?',
    function_name: 'findKthLargest',
    params: [
      { name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'k=2', inputDisplay: '[3,2,1,5,6,4], 2', args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
      { id: 't2', label: 'Duplicates', inputDisplay: '[3,2,3,1,2,4,5,5,6], 4', args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-heap-02',
    week_number: 8,
    title: 'Top K Frequent Elements',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Frequency Map + Bucket Sort / Min-Heap',
    pattern_trigger: 'Top K most frequent in <= O(N log N) -> Count frequencies then use size-K heap or O(N) frequency buckets.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Because frequencies lie in [1..N], bucket sort solves Top-K in linear O(N) time.',
    description: 'Given an integer array nums and integer k, return the k most frequent elements (sorted descending by value if tied, or ascending for test comparison: return sorted ascending).',
    constraints: ['1 <= nums.length <= 10^5'],
    examples: [{ input: 'nums = [1,1,1,2,2,3], k = 2', output: '[1,2]' }],
    hints: ['HashMap + Bucket Sort / Heap', 'Count frequency of each number.', 'Group numbers into buckets[freq] and collect from N down to 1 until k items gathered.'],
    approaches: {
      brute: { time: 'O(N log N)', space: 'O(N)', summary: 'Sort distinct keys by frequency.' },
      better: { time: 'O(N log K)', space: 'O(N)', summary: 'Size-K min-heap of (freq, num).' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'Frequency bucket array from N down to 1.' },
    },
    company_tags: ['Amazon', 'Google', 'Uber', 'Flipkart', 'Swiggy'],
    interview_followup: 'Compare Heap O(N log K) vs Bucket Sort O(N) when K is small vs large.',
    function_name: 'topKFrequent',
    params: [
      { name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'k=2', inputDisplay: '[1,1,1,2,2,3], 2', args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
    ],
  },
  {
    problem_id: 'dsa-heap-03',
    week_number: 8,
    title: 'Merge Intervals',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Sort by Start + Greedy Merge',
    pattern_trigger: 'Overlapping [start, end] intervals -> Sort by start; if next.start <= last.end, extend last.end = max(last.end, next.end).',
    visualizer_type: 'intervals_sweep',
    concept_summary: 'Sorting by start time ensures all overlapping intervals become contiguous.',
    description: 'Given an array of intervals [start, end], merge all overlapping intervals and return an array of the non-overlapping intervals.',
    constraints: ['1 <= intervals.length <= 10^4'],
    examples: [{ input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' }],
    hints: ['Sort by Start Time', 'Sort intervals by interval[0].', 'Compare cur[0] <= merged[-1][1]; if true update merged[-1][1] = max(...).'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Build overlap graph and find connected components.' },
      better: { time: 'O(N log N)', space: 'O(N)', summary: 'Sort by start and merge linearly.' },
      optimal: {
        time: 'O(N log N)',
        space: 'O(N)',
        summary: 'Sort intervals by start time and merge in one linear pass.',
        python: `def merge(intervals):\n    intervals.sort(key=lambda x: x[0])\n    res = [intervals[0][:]]\n    for s, e in intervals[1:]:\n        if s <= res[-1][1]:\n            res[-1][1] = max(res[-1][1], e)\n        else:\n            res.append([s, e])\n    return res`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft', 'Facebook', 'Flipkart', 'Razorpay'],
    interview_followup: 'How do you handle Insert Interval when the existing list is already sorted and disjoint?',
    function_name: 'merge',
    params: [{ name: 'intervals', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[[1,3],[2,6],[8,10],[15,18]]', args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
    ],
  },
  {
    problem_id: 'dsa-heap-04',
    week_number: 8,
    title: 'Non-overlapping Intervals (Activity Selection)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Greedy Interval Scheduling (Sort by End)',
    pattern_trigger: 'Keep maximum non-overlapping / remove minimum -> Sort by END time; greedily keep earliest-ending interval.',
    visualizer_type: 'intervals_sweep',
    concept_summary: 'Exchange argument: finishing earlier always leaves strictly more room for future intervals.',
    description: 'Given an array of intervals, return the minimum number of intervals you need to remove to make the rest of the intervals non-overlapping.',
    constraints: ['1 <= intervals.length <= 10^5'],
    examples: [{ input: 'intervals = [[1,2],[2,3],[3,4],[1,3]]', output: '1' }],
    hints: ['Sort by End Time', 'Sort intervals by interval[1].', 'Track prevEnd; if start < prevEnd increment removals, else update prevEnd = end.'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Try all subsets.' },
      better: { time: 'O(N^2)', space: 'O(N)', summary: 'DP Longest Non-overlapping chain.' },
      optimal: { time: 'O(N log N)', space: 'O(1)', summary: 'Greedy sort by end time.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Flipkart', 'Goldman Sachs'],
    interview_followup: 'Why does sorting by START time fail for Activity Selection?',
    function_name: 'eraseOverlapIntervals',
    params: [{ name: 'intervals', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Remove 1', inputDisplay: '[[1,2],[2,3],[3,4],[1,3]]', args: [[[1, 2], [2, 3], [3, 4], [1, 3]]], expected: 1 },
    ],
  },
  {
    problem_id: 'dsa-heap-05',
    week_number: 8,
    title: 'Jump Game',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Greedy Farthest Reach',
    pattern_trigger: 'Can reach last index? -> Track farthest = max(farthest, i + nums[i]); fail if i > farthest.',
    visualizer_type: 'two_pointers_array',
    concept_summary: 'Every reachable index extends a contiguous prefix [0..farthest].',
    description: 'You are given an integer array nums where nums[i] represents your maximum jump length at that position. Return true if you can reach the last index.',
    constraints: ['1 <= nums.length <= 10^4'],
    examples: [{ input: 'nums = [2,3,1,1,4]', output: 'true' }, { input: 'nums = [3,2,1,0,4]', output: 'false' }],
    hints: ['Greedy Reachability', 'Track maxReach = 0.', 'For i in 0..n-1: if i > maxReach return false; maxReach = max(maxReach, i + nums[i]).'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'DFS trying all jump lengths.' },
      better: { time: 'O(N^2)', space: 'O(N)', summary: 'DP reachability table.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Greedy running farthest reach.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Adobe', 'Paytm'],
    interview_followup: 'How do you find the MINIMUM number of jumps (Jump Game II)?',
    function_name: 'canJump',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Reachable', inputDisplay: '[2,3,1,1,4]', args: [[2, 3, 1, 1, 4]], expected: true },
      { id: 't2', label: 'Blocked', inputDisplay: '[3,2,1,0,4]', args: [[3, 2, 1, 0, 4]], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-heap-06',
    week_number: 8,
    title: 'Jump Game II (Minimum Jumps)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Implicit BFS / Greedy Level Window',
    pattern_trigger: 'Minimum jumps to end -> Maintain current jump window [l..r] and farthest next reach; increment jumps at i == curEnd.',
    visualizer_type: 'two_pointers_array',
    concept_summary: 'Each jump corresponds to one BFS level over array indices in O(N) time and O(1) space.',
    description: 'Given a 0-indexed array nums, return the minimum number of jumps to reach nums[n - 1] (guaranteed reachable).',
    constraints: ['1 <= nums.length <= 10^4'],
    examples: [{ input: 'nums = [2,3,1,1,4]', output: '2' }],
    hints: ['Greedy Level Boundary', 'Track jumps = 0, curEnd = 0, farthest = 0.', 'Loop i up to n-2: farthest = max(farthest, i + nums[i]); if i == curEnd: jumps++, curEnd = farthest.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'DP min jumps from each index.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'BFS queue with visited bounds.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Greedy BFS-level window expansion.' },
    },
    company_tags: ['Amazon', 'Google', 'Flipkart', 'Zomato'],
    interview_followup: 'Why does the loop stop at n - 2 rather than n - 1?',
    function_name: 'jump',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '2 jumps', inputDisplay: '[2,3,1,1,4]', args: [[2, 3, 1, 1, 4]], expected: 2 },
    ],
  },
  {
    problem_id: 'dsa-heap-07',
    week_number: 8,
    title: 'Merge K Sorted Lists (K-Way Heap Merge)',
    difficulty: 'Hard',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'K-Way Min-Heap Merge',
    pattern_trigger: 'Merge K sorted streams -> Push first element of each list into Min-Heap, pop min, push next from that list.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Heap size never exceeds K, yielding O(N log K) total runtime across N total elements.',
    description: 'Given an array of k sorted integer arrays lists, merge all lists into one sorted array and return it.',
    constraints: ['0 <= k <= 10^4'],
    examples: [{ input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' }],
    hints: ['Min-Heap of (val, listIdx, elemIdx)', 'Seed heap with index 0 of every non-empty list.', 'Pop smallest, append to result, push next element from same list.'],
    approaches: {
      brute: { time: 'O(N log N)', space: 'O(N)', summary: 'Flatten and sort.' },
      better: { time: 'O(N * K)', space: 'O(1)', summary: 'Merge lists one by one.' },
      optimal: { time: 'O(N log K)', space: 'O(K)', summary: 'Min-Heap K-way merge (or pairwise divide & conquer).' },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Uber', 'Flipkart'],
    interview_followup: 'Compare Min-Heap vs Divide-and-Conquer Pairwise Merge in space and cache locality.',
    function_name: 'mergeKLists',
    params: [{ name: 'lists', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[[1,4,5],[1,3,4],[2,6]]', args: [[[1, 4, 5], [1, 3, 4], [2, 6]]], expected: [1, 1, 2, 3, 4, 4, 5, 6] },
    ],
  },
  {
    problem_id: 'dsa-heap-08',
    week_number: 8,
    title: 'Minimum Platforms Required (Sweep Line)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Sweep Line / Two-Pointer Sorting',
    pattern_trigger: 'Max concurrent overlapping intervals -> Sort arrivals and departures separately; sweep with i, j pointers.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Identical to Meeting Rooms II: increment platforms on arrival <= departure, decrement on departure.',
    description: 'Given arrival and departure times of trains (integers like 900, 940), find the minimum number of platforms required at the station.',
    constraints: ['1 <= n <= 5 * 10^4'],
    examples: [{ input: 'arr = [900,940,950,1100,1500,1800], dep = [910,1200,1120,1130,1900,2000]', output: '3' }],
    hints: ['Sort Arrivals & Departures Separately', 'Sort arr and dep.', 'If arr[i] <= dep[j]: platforms++, i++; else platforms--, j++. Track max.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(1)', summary: 'Count overlaps for each train.' },
      better: { time: 'O(N log N)', space: 'O(N)', summary: 'Min-heap of end times.' },
      optimal: { time: 'O(N log N)', space: 'O(1) aux', summary: 'Two-pointer sweep over sorted arrivals and departures.' },
    },
    company_tags: ['Amazon', 'Paytm', 'Walmart', 'MakeMyTrip', 'Goldman Sachs'],
    interview_followup: 'What changes if a train arriving at the exact departure minute can reuse the same platform?',
    function_name: 'findPlatform',
    params: [
      { name: 'arr', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'dep', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '3 platforms', inputDisplay: '6 trains', args: [[900, 940, 950, 1100, 1500, 1800], [910, 1200, 1120, 1130, 1900, 2000]], expected: 3 },
    ],
  },
  {
    problem_id: 'dsa-heap-09',
    week_number: 8,
    title: 'Last Stone Weight (Max-Heap)',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Max-Heap Simulation',
    pattern_trigger: 'Repeatedly extract two largest items and push difference -> Max-Heap (negated values in Python heapq).',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Clean intro to priority queue operations in O(N log N).',
    description: 'Each turn smash the two heaviest stones x <= y; if x != y push (y - x). Return the weight of the last remaining stone (or 0).',
    constraints: ['1 <= stones.length <= 30'],
    examples: [{ input: 'stones = [2,7,4,1,8,1]', output: '1' }],
    hints: ['Max-Heap', 'In Python negate weights for heapq.', 'While len(heap) > 1: pop two largest, push difference if > 0.'],
    approaches: {
      brute: { time: 'O(N^2 log N)', space: 'O(1)', summary: 'Re-sort array every turn.' },
      better: { time: 'O(N log N)', space: 'O(N)', summary: 'Max-Heap simulation.' },
      optimal: { time: 'O(N log N)', space: 'O(N)', summary: 'Max-Heap extract-2-push-diff.' },
    },
    company_tags: ['Amazon', 'Nvidia', 'TCS'],
    interview_followup: 'Can this be solved in O(N + W) using bucket counting?',
    function_name: 'lastStoneWeight',
    params: [{ name: 'stones', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[2,7,4,1,8,1]', args: [[2, 7, 4, 1, 8, 1]], expected: 1 },
    ],
  },
  {
    problem_id: 'dsa-heap-10',
    week_number: 8,
    title: 'Gas Station (Circular Greedy)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Greedy Deficit Reset',
    pattern_trigger: 'Circular tour feasible iff sum(gas) >= sum(cost) -> If tank < 0 at i, none of [start..i] can succeed; reset start = i + 1.',
    visualizer_type: 'two_pointers_array',
    concept_summary: 'If total gas >= total cost, the unique starting index where running tank never goes negative afterward is guaranteed valid.',
    description: 'Given gas[i] and cost[i] along a circular route, return the starting station index if you can travel around the circuit once, otherwise -1.',
    constraints: ['1 <= n <= 10^5'],
    examples: [{ input: 'gas = [1,2,3,4,5], cost = [3,4,5,1,2]', output: '3' }],
    hints: ['Total Sum Check + Tank Reset', 'If sum(gas) < sum(cost) return -1.', 'Track tank += gas[i] - cost[i]; if tank < 0, set start = i + 1, tank = 0.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(1)', summary: 'Simulate full circle from every start.' },
      better: { time: 'O(N)', space: 'O(1)', summary: 'Single pass tracking totalSurplus and currentTank.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'One-pass greedy start-index reset.' },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Flipkart'],
    interview_followup: 'Prove why resetting start = i + 1 skips all indices between old start and i safely.',
    function_name: 'canCompleteCircuit',
    params: [
      { name: 'gas', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'cost', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Index 3', inputDisplay: '[1,2,3,4,5], [3,4,5,1,2]', args: [[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], expected: 3 },
      { id: 't2', label: 'Impossible', inputDisplay: '[2,3,4], [3,4,3]', args: [[2, 3, 4], [3, 4, 3]], expected: -1, isHidden: true },
    ],
  },
  // Week 8 Stretch (5)
  {
    problem_id: 'dsa-heap-11',
    week_number: 8,
    title: 'Find Median from Data Stream (Dual Heaps)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Two Heaps (Max-Heap + Min-Heap)',
    pattern_trigger: 'Streaming median -> Keep smaller half in Max-Heap (left) and larger half in Min-Heap (right), balanced within size 1.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'O(log N) insertion and O(1) median query using balanced lower/upper priority queues.',
    description: 'Given operations [["addNum", x], ["findMedian"], ...], return the list of medians.',
    constraints: ['1 <= ops <= 5 * 10^4'],
    examples: [{ input: '[["addNum",1],["addNum",2],["findMedian"],["addNum",3],["findMedian"]]', output: '[1.5,2]' }],
    hints: ['Balanced Max-Heap + Min-Heap', 'Push to maxHeap (left), move maxHeap top to minHeap (right), rebalance if right > left.', 'Median is left.top (if odd) or (left.top + right.top) / 2.0.'],
    approaches: {
      brute: { time: 'O(N log N) per add', space: 'O(N)', summary: 'Sort on every findMedian.' },
      better: { time: 'O(N) per add', space: 'O(N)', summary: 'Insertion sort binary search + shift.' },
      optimal: { time: 'O(log N) add, O(1) median', space: 'O(N)', summary: 'Two balanced heaps.' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs', 'Uber'],
    interview_followup: 'How do you optimize if all integers are guaranteed in [0, 100]?',
    function_name: 'runMedianFinder',
    params: [{ name: 'ops', cppType: 'vector<vector<string>>&', javaType: 'String[][]' }],
    returnType: { cpp: 'vector<double>', java: 'double[]' },
    test_cases: [
      { id: 't1', label: 'Stream', inputDisplay: 'add 1,2; median; add 3; median', args: [[['addNum', 1], ['addNum', 2], ['findMedian'], ['addNum', 3], ['findMedian']]], expected: [1.5, 2] },
    ],
  },
  {
    problem_id: 'dsa-heap-12',
    week_number: 8,
    title: 'Task Scheduler (Cooldown Greedy / Heap)',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Max-Freq Greedy Formula / Max-Heap',
    pattern_trigger: 'Schedule tasks with cooldown n -> Driven by maxFreq: (maxFreq - 1) * (n + 1) + count(maxFreq).',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Either simulate cycles with Max-Heap + cooldown queue or compute the closed-form O(N) slot formula.',
    description: 'Given CPU tasks array and cooldown n, return the least number of intervals required to finish all tasks.',
    constraints: ['1 <= tasks.length <= 10^4', '0 <= n <= 100'],
    examples: [{ input: 'tasks = ["A","A","A","B","B","B"], n = 2', output: '8' }],
    hints: ['Greedy Frame Formula', 'Find maxFreq and how many tasks tie for maxFreq.', 'Answer = max(len(tasks), (maxFreq - 1) * (n + 1) + countMax).'],
    approaches: {
      brute: { time: 'O(T log 26)', space: 'O(1)', summary: 'Max-heap + cooldown queue simulation.' },
      better: { time: 'O(N)', space: 'O(1)', summary: 'Idle slot filling math.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Closed-form maxFreq frame formula.' },
    },
    company_tags: ['Facebook', 'Amazon', 'Google', 'Uber'],
    interview_followup: 'How do you output the actual schedule order rather than just the total time?',
    function_name: 'leastInterval',
    params: [
      { name: 'tasks', cppType: 'vector<char>&', javaType: 'char[]' },
      { name: 'n', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'n=2', inputDisplay: '["A","A","A","B","B","B"], 2', args: [['A', 'A', 'A', 'B', 'B', 'B'], 2], expected: 8 },
    ],
  },
  {
    problem_id: 'dsa-heap-13',
    week_number: 8,
    title: 'Candy Distribution (Two-Pass Greedy)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Left-to-Right + Right-to-Left Greedy',
    pattern_trigger: 'Bidirectional neighbor constraints -> Satisfy left neighbors in pass 1, right neighbors with max() in pass 2.',
    visualizer_type: 'two_pointers_array',
    concept_summary: 'Decoupling left and right neighbor constraints solves a tricky bidirectional greedy condition cleanly.',
    description: 'Each child has a rating; every child gets >= 1 candy and higher-rated neighbors get more candies. Return minimum total candies.',
    constraints: ['1 <= ratings.length <= 2 * 10^4'],
    examples: [{ input: 'ratings = [1,0,2]', output: '5' }],
    hints: ['Two-Pass Greedy', 'Initialize candies = [1]*n.', 'Left pass: if ratings[i] > ratings[i-1], candies[i] = candies[i-1] + 1; right pass takes max().'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Repeated relaxation until convergence.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Left pass + right pass.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Peak-and-valley slope counting.' },
    },
    company_tags: ['Amazon', 'Google', 'Flipkart', 'Adobe'],
    interview_followup: 'How does the O(1) space slope-counting method handle plateaus (equal ratings)?',
    function_name: 'candy',
    params: [{ name: 'ratings', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '1,0,2', inputDisplay: '[1,0,2]', args: [[1, 0, 2]], expected: 5 },
      { id: 't2', label: '1,2,2', inputDisplay: '[1,2,2]', args: [[1, 2, 2]], expected: 4, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-heap-14',
    week_number: 8,
    title: 'K Closest Points to Origin',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Max-Heap of Size K / Quickselect',
    pattern_trigger: 'K smallest items -> Max-Heap of size K using squared distance x^2 + y^2 (avoids float sqrt).',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Compare x^2 + y^2 directly to avoid floating-point inaccuracy.',
    description: 'Given an array of points [x, y] and integer k, return the k closest points to the origin (0, 0) sorted by distance.',
    constraints: ['1 <= k <= points.length <= 10^4'],
    examples: [{ input: 'points = [[1,3],[-2,2]], k = 1', output: '[[-2,2]]' }],
    hints: ['Size-K Max-Heap', 'Use squared distance x*x + y*y.', 'Pop farthest whenever heap size exceeds k.'],
    approaches: {
      brute: { time: 'O(N log N)', space: 'O(1)', summary: 'Sort all points by x^2 + y^2.' },
      better: { time: 'O(N log K)', space: 'O(K)', summary: 'Max-Heap of size K.' },
      optimal: { time: 'O(N) avg', space: 'O(1)', summary: 'Quickselect on squared distance.' },
    },
    company_tags: ['Amazon', 'Facebook', 'Uber', 'Zomato'],
    interview_followup: 'Why is Max-Heap used for K SMALLEST elements?',
    function_name: 'kClosest',
    params: [
      { name: 'points', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      { id: 't1', label: 'k=1', inputDisplay: '[[1,3],[-2,2]], 1', args: [[[1, 3], [-2, 2]], 1], expected: [[-2, 2]] },
    ],
  },
  {
    problem_id: 'dsa-heap-15',
    week_number: 8,
    title: 'Hand of Straights (Greedy Frequency Map)',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Sorted Frequency Greedy',
    pattern_trigger: 'Partition into consecutive groups of size W -> Always start a group at the smallest remaining card.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'The smallest remaining card cannot be the middle of any valid straight, forcing it to start a new group.',
    description: 'Given an integer array hand and groupSize, return true if cards can be rearranged into groups of size groupSize of consecutive cards.',
    constraints: ['1 <= hand.length <= 10^4'],
    examples: [{ input: 'hand = [1,2,3,6,2,3,4,7,8], groupSize = 3', output: 'true' }],
    hints: ['Frequency Map + Min-Heap / Sorted Keys', 'Check len(hand) % groupSize == 0.', 'Repeatedly pick smallest key x with count > 0 and decrement x..x+groupSize-1.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Sort and linearly consume consecutive elements.' },
      better: { time: 'O(N log N)', space: 'O(N)', summary: 'Sorted keys / Min-Heap + Counter.' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'HashMap opening-point chain counting.' },
    },
    company_tags: ['Google', 'Amazon', 'Flipkart'],
    interview_followup: 'Can this be done in O(N) without sorting using sequence-start detection?',
    function_name: 'isNStraightHand',
    params: [
      { name: 'hand', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'groupSize', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'True', inputDisplay: '[1,2,3,6,2,3,4,7,8], 3', args: [[1, 2, 3, 6, 2, 3, 4, 7, 8], 3], expected: true },
    ],
  },
  {
    problem_id: 'dsa-heap-16',
    week_number: 8,
    title: 'Reorganize String',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Max-Heap Greedy Placement',
    pattern_trigger: 'No two adjacent characters equal -> Repeatedly pick most frequent character other than previous using max-heap.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Any character occurring more than ceil(N / 2) times makes adjacent separation impossible.',
    description: 'Given a string s, rearrange the characters so that no two adjacent characters are the same. Return a valid rearrangement, or "" if impossible.',
    constraints: ['1 <= s.length <= 500', 's consists of lowercase English letters'],
    examples: [
      { input: 's = "aab"', output: '"aba"' },
      { input: 's = "aaab"', output: '""' },
    ],
    hints: [
      'Check feasibility first: if max(freq) > (len(s) + 1) // 2, return "".',
      'Use a max-heap of (-count, char) and hold aside the previously emitted character until the next step.',
      'Alternatively, place the most frequent character at even indices 0, 2, 4, ... first.',
    ],
    approaches: {
      brute: { time: 'O(N!)', space: 'O(N)', summary: 'Backtrack over permutations avoiding adjacent duplicates.' },
      better: { time: 'O(N log A)', space: 'O(A)', summary: 'Greedy max-heap holding previous (cnt, ch) cooldown.' },
      optimal: {
        time: 'O(N log A)',
        space: 'O(A)',
        summary: 'Max-heap pops highest-frequency non-repeating char, cooling down prev for 1 step.',
        python: `from collections import Counter
import heapq

def reorganizeString(s):
    cnt = Counter(s)
    if max(cnt.values()) > (len(s) + 1) // 2:
        return ''
    pq = [(-v, k) for k, v in cnt.items()]
    heapq.heapify(pq)
    res = []
    prev = None
    while pq or prev:
        if prev and not pq:
            return ''
        v, ch = heapq.heappop(pq)
        res.append(ch)
        if prev:
            heapq.heappush(pq, prev)
            prev = None
        if v + 1 < 0:
            prev = (v + 1, ch)
    return ''.join(res)`,
      },
    },
    company_tags: ['Amazon', 'Google', 'Meta', 'Uber'],
    interview_followup: 'How do you extend this greedy heap to Distant Barcodes / k-distance rearrangement?',
    function_name: 'reorganizeString',
    params: [{ name: 's', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'string', java: 'String' },
    test_cases: [
      { id: 't1', label: 'Valid aba', inputDisplay: '"aab"', args: ['aab'], expected: 'aba' },
      { id: 't2', label: 'Impossible aaab', inputDisplay: '"aaab"', args: ['aaab'], expected: '', isHidden: true },
      { id: 't3', label: 'Single char', inputDisplay: '"a"', args: ['a'], expected: 'a', isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-heap-17',
    week_number: 8,
    title: 'Assign Cookies',
    difficulty: 'Easy',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Sorted Two-Pointer Greedy',
    pattern_trigger: 'Match minimal resource s[j] >= demand g[i] -> Sort both arrays ascending and greedily satisfy least-greedy child first.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Giving the smallest sufficient cookie to the least-greedy child never harms future matching flexibility (exchange argument).',
    description: 'Each child i has greed factor g[i], and each cookie j has size s[j]. Child i is content if given cookie j with s[j] >= g[i]. Each child takes at most one cookie. Return the maximum number of content children.',
    constraints: ['1 <= g.length <= 3 * 10^4', '0 <= s.length <= 3 * 10^4'],
    examples: [
      { input: 'g = [1,2,3], s = [1,1]', output: '1' },
      { input: 'g = [1,2], s = [1,2,3]', output: '2' },
    ],
    hints: [
      'Sort both g and s in ascending order.',
      'If s[j] >= g[i], assign cookie j to child i and advance both pointers; otherwise advance j only.',
      'Return child index i at the end.',
    ],
    approaches: {
      brute: { time: 'O(N * M)', space: 'O(M)', summary: 'For each child, scan unused cookies for the smallest >= g[i].' },
      better: { time: 'O(N log N + M log M)', space: 'O(1)', summary: 'Sort both arrays and match greedily via two pointers.' },
      optimal: {
        time: 'O(N log N + M log M)',
        space: 'O(1) extra',
        summary: 'Two-pointer greedy scan after ascending sort of greed and cookie sizes.',
        python: `def findContentChildren(g, s):
    gs = sorted(g)
    ss = sorted(s)
    i = j = 0
    while i < len(gs) and j < len(ss):
        if ss[j] >= gs[i]:
            i += 1
        j += 1
    return i`,
      },
    },
    company_tags: ['Amazon', 'Microsoft', 'Adobe'],
    interview_followup: 'How do you prove greedily satisfying the smallest greed child first is optimal?',
    function_name: 'findContentChildren',
    params: [
      { name: 'g', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 's', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'One content', inputDisplay: '[1,2,3], [1,1]', args: [[1, 2, 3], [1, 1]], expected: 1 },
      { id: 't2', label: 'All content', inputDisplay: '[1,2], [1,2,3]', args: [[1, 2], [1, 2, 3]], expected: 2, isHidden: true },
      { id: 't3', label: 'Unsorted greedy', inputDisplay: '[10,9,8,7], [5,6,7,8]', args: [[10, 9, 8, 7], [5, 6, 7, 8]], expected: 2, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-heap-18',
    week_number: 8,
    title: 'Partition Labels',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Last-Occurrence Interval Expansion',
    pattern_trigger: 'Split string so each char stays inside one part -> Track last[ch]; extend segment end to max(end, last[s[i]]) until i == end.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Every partition closes at the earliest index where all characters seen since partition start have no later occurrence.',
    description: 'Partition string s into as many parts as possible so that each letter appears in at most one part, and return a list of integers representing the size of these parts.',
    constraints: ['1 <= s.length <= 500', 's consists of lowercase English letters'],
    examples: [
      { input: 's = "ababcbacadefegdehijhklij"', output: '[9,7,8]' },
      { input: 's = "eccbbbbdec"', output: '[10]' },
    ],
    hints: [
      'Precompute last[ch] = rightmost index of each character.',
      'Sweep i from 0..n-1 expanding end = max(end, last[s[i]]).',
      'Whenever i == end, close the part and record (i - start + 1).',
    ],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Build [first, last] intervals per char and merge overlapping intervals.' },
      better: { time: 'O(N)', space: 'O(1)', summary: 'Two passes: record last occurrences, then greedily cut.' },
      optimal: {
        time: 'O(N)',
        space: 'O(1) alphabet',
        summary: 'Greedy end-pointer expansion cut whenever index reaches current boundary.',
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
      },
    },
    company_tags: ['Amazon', 'Meta', 'Google', 'Microsoft'],
    interview_followup: 'How is this greedy cut equivalent to Interval Merging?',
    function_name: 'partitionLabels',
    params: [{ name: 's', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Three parts', inputDisplay: '"ababcbacadefegdehijhklij"', args: ['ababcbacadefegdehijhklij'], expected: [9, 7, 8] },
      { id: 't2', label: 'Whole string', inputDisplay: '"eccbbbbdec"', args: ['eccbbbbdec'], expected: [10], isHidden: true },
      { id: 't3', label: 'All singletons', inputDisplay: '"abc"', args: ['abc'], expected: [1, 1, 1], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-heap-19',
    week_number: 8,
    title: 'Kth Smallest Element in a Sorted Matrix',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Min-Heap K-Way Row Merge',
    pattern_trigger: 'Row- & column-sorted matrix kth element -> Push first element of min(n, k) rows into min-heap, pop k times advancing columns.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Treating each sorted row as a stream reduces finding the k-th matrix element to a k-step min-heap merge.',
    description: 'Given an n x n matrix where each of the rows and columns is sorted in ascending order, return the kth smallest element in the matrix.',
    constraints: ['n == matrix.length == matrix[i].length', '1 <= n <= 300', '1 <= k <= n^2'],
    examples: [
      { input: 'matrix = [[1,5,9],[10,11,13],[12,13,15]], k = 8', output: '13' },
      { input: 'matrix = [[-5]], k = 1', output: '-5' },
    ],
    hints: [
      'At most min(n, k) rows can contribute to the k-th smallest element.',
      'Push (matrix[r][0], r, 0) for r in 0..min(n, k)-1 into a min-heap.',
      'Pop k times; on each pop (val, r, c), if c + 1 < n push (matrix[r][c+1], r, c+1).',
    ],
    approaches: {
      brute: { time: 'O(N^2 log N)', space: 'O(N^2)', summary: 'Flatten matrix into 1D array, sort, and return index k-1.' },
      better: { time: 'O(K log N)', space: 'O(N)', summary: 'Min-heap K-way merge over sorted rows.' },
      optimal: {
        time: 'O(K log min(N, K)) / O(N log Range)',
        space: 'O(min(N, K))',
        summary: 'Min-heap advancing row cursors (or binary search on value range with staircase count).',
        python: `import heapq

def kthSmallestInMatrix(matrix, k):
    n = len(matrix)
    pq = [(matrix[r][0], r, 0) for r in range(min(n, k))]
    heapq.heapify(pq)
    ans = 0
    for _ in range(k):
        ans, r, c = heapq.heappop(pq)
        if c + 1 < n:
            heapq.heappush(pq, (matrix[r][c + 1], r, c + 1))
    return ans`,
      },
    },
    company_tags: ['Google', 'Meta', 'Amazon', 'Uber'],
    interview_followup: 'When does binary search over value range beat the min-heap in time and space?',
    function_name: 'kthSmallestInMatrix',
    params: [
      { name: 'matrix', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '3x3 matrix k=8', inputDisplay: '[[1,5,9],[10,11,13],[12,13,15]], 8', args: [[[1, 5, 9], [10, 11, 13], [12, 13, 15]], 8], expected: 13 },
      { id: 't2', label: '1x1 negative', inputDisplay: '[[-5]], 1', args: [[[-5]], 1], expected: -5, isHidden: true },
      { id: 't3', label: 'Duplicates', inputDisplay: '[[1,2],[1,3]], 2', args: [[[1, 2], [1, 3]], 2], expected: 1, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-heap-20',
    week_number: 8,
    title: 'Job Sequencing Problem (Max Profit)',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Deadline-Greedy Min-Heap',
    pattern_trigger: 'Unit-duration jobs with deadlines & profits -> Sort by deadline ascending; keep max-k profits using a min-heap.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'At deadline d, at most d unit jobs can finish; evicting the smallest-profit job when heap size > d keeps optimal total profit.',
    description: 'Given jobs where jobs[i] = [id, deadline, profit] takes 1 unit of time and must finish by its deadline (>= 1) to earn profit, return the maximum total profit achievable.',
    constraints: ['1 <= jobs.length <= 10^5', '1 <= deadline <= jobs.length', '0 <= profit <= 10^4'],
    examples: [
      { input: 'jobs = [[1,4,20],[2,1,1],[3,1,40],[4,1,30]]', output: '60' },
      { input: 'jobs = [[1,2,100],[2,1,19],[3,2,27],[4,1,25],[5,1,15]]', output: '127' },
    ],
    hints: [
      'Alternatively sort by profit descending and pick the latest available slot <= deadline.',
      'Even simpler: sort by deadline ascending and maintain a min-heap of selected job profits.',
      'Push each profit, and whenever len(heap) > deadline, pop the minimum profit.',
    ],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(D)', summary: 'Sort by profit descending and linearly scan backward for a free slot.' },
      better: { time: 'O(N log N)', space: 'O(D)', summary: 'Sort by profit descending with DSU path compression for free slot lookup.' },
      optimal: {
        time: 'O(N log N)',
        space: 'O(N)',
        summary: 'Sort by deadline ascending and prune lowest-profit jobs via min-heap.',
        python: `import heapq

def jobSchedulingMaxProfit(jobs):
    ordered = sorted(jobs, key=lambda x: x[1])
    pq = []
    for _, deadline, profit in ordered:
        heapq.heappush(pq, profit)
        if len(pq) > deadline:
            heapq.heappop(pq)
    return sum(pq)`,
      },
    },
    company_tags: ['Microsoft', 'Amazon', 'Flipkart', 'Accolite'],
    interview_followup: 'How would you solve Course Schedule III when each job has an arbitrary duration?',
    function_name: 'jobSchedulingMaxProfit',
    params: [{ name: 'jobs', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Deadline 1 & 4', inputDisplay: '[[1,4,20],[2,1,1],[3,1,40],[4,1,30]]', args: [[[1, 4, 20], [2, 1, 1], [3, 1, 40], [4, 1, 30]]], expected: 60 },
      { id: 't2', label: 'Two slots', inputDisplay: '[[1,2,100],[2,1,19],[3,2,27],[4,1,25],[5,1,15]]', args: [[[1, 2, 100], [2, 1, 19], [3, 2, 27], [4, 1, 25], [5, 1, 15]]], expected: 127, isHidden: true },
      { id: 't3', label: 'Equal deadlines', inputDisplay: '[[1,2,50],[2,2,60],[3,2,40]]', args: [[[1, 2, 50], [2, 2, 60], [3, 2, 40]]], expected: 110, isHidden: true },
    ],
  },
];

export const PROBLEMS_W5_W8: ProblemRecord[] = RAW_W5_W8.map(makeProblem);
