import type { CoreCsProblem } from '../types.js';

export const CORE_CS_PROBLEMS: CoreCsProblem[] = [
  // ===================== WEEK 1: OOPs, Memory Model & SOLID Labs =====================
  {
    problem_id: 'core-w1-oops-01',
    week_number: 1,
    domain: 'OOPs',
    benchmark_source_style: 'SOLID / Design Pattern Lab',
    topic: 'Open/Closed Principle Notification Refactor',
    difficulty: 'Moderate',
    sandbox_type: 'judge0_oops',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Replace growing if/elif channel switches with a polymorphic Strategy registry so new channels add zero edits to NotificationService.',
    lmn_summary_md:
      '- Define an abstract `Channel` contract with `send(msg)`.\n- Register implementations (`email`, `sms`) in `NotificationService` dynamically.',
    schema_seed_id: null,
    prompt_text:
      'Implement polymorphic channel classes (`EmailChannel`, `SmsChannel`) and `NotificationService.dispatch(channel, msg)` without hardcoding if/elif branches inside `dispatch`. Return `"EMAIL:" + msg` or `"SMS:" + msg`.',
    starter_payload: {
      code: {
        python: `class NotificationChannel:
    def send(self, message: str) -> str:
        raise NotImplementedError

class EmailChannel(NotificationChannel):
    def send(self, message: str) -> str:
        # TODO: return "EMAIL:" + message
        pass

class SmsChannel(NotificationChannel):
    def send(self, message: str) -> str:
        # TODO: return "SMS:" + message
        pass

class NotificationService:
    def dispatch(self, channel: NotificationChannel, message: str) -> str:
        # TODO: dispatch polymorphically via channel.send(message)
        pass
`,
        java: `interface NotificationChannel {
    String send(String message);
}

class EmailChannel implements NotificationChannel {
    public String send(String message) {
        return "EMAIL:" + message;
    }
}

class SmsChannel implements NotificationChannel {
    public String send(String message) {
        return "SMS:" + message;
    }
}

class NotificationService {
    public String dispatch(NotificationChannel channel, String message) {
        return channel.send(message);
    }
}
`,
        cpp: `#include <string>
using namespace std;

struct NotificationChannel {
    virtual string send(const string& msg) const = 0;
    virtual ~NotificationChannel() = default;
};

struct EmailChannel : NotificationChannel {
    string send(const string& msg) const override { return "EMAIL:" + msg; }
};

struct SmsChannel : NotificationChannel {
    string send(const string& msg) const override { return "SMS:" + msg; }
};

struct NotificationService {
    string dispatch(const NotificationChannel& ch, const string& msg) const {
        return ch.send(msg);
    }
};
`,
      },
    },
    validation_payload: {
      oopsExpectedOutput: 'EMAIL:Offer|SMS:OTP|SLACK:Ping',
      oopsLanguageHarness: {
        python: `
class _SlackChannel(NotificationChannel):
    def send(self, message: str) -> str:
        return "SLACK:" + message

svc = NotificationService()
assert isinstance(EmailChannel(), NotificationChannel), "EmailChannel must inherit NotificationChannel"
assert isinstance(SmsChannel(), NotificationChannel), "SmsChannel must inherit NotificationChannel"
r1 = svc.dispatch(EmailChannel(), "Offer")
r2 = svc.dispatch(SmsChannel(), "OTP")
r3 = svc.dispatch(_SlackChannel(), "Ping")
print(f"{r1}|{r2}|{r3}")
`,
      },
    },
    hints: [
      'Both EmailChannel and SmsChannel should inherit NotificationChannel and override send().',
      'NotificationService.dispatch() should simply call channel.send(message) without checking isinstance().',
      'Return f"EMAIL:{message}" in EmailChannel and f"SMS:{message}" in SmsChannel.',
    ],
    approaches: {
      naive: {
        title: 'Rigid if/elif Switch (Violates OCP)',
        summary: 'Every new channel requires editing NotificationService directly.',
        code: `def dispatch(kind, msg):\n    if kind == "email": return "EMAIL:" + msg\n    elif kind == "sms": return "SMS:" + msg`,
      },
      optimal: {
        title: 'Polymorphic Strategy Dispatch (OCP Compliant)',
        summary: 'Any new subclass works seamlessly without modifying NotificationService.',
        code: `class NotificationService:\n    def dispatch(self, ch, msg):\n        return ch.send(msg)`,
      },
    },
    company_tags: ['Amazon', 'TCS Digital', 'Infosys SP'],
    interview_followup: 'How does Dependency Inversion pair with OCP when injecting mock gateways in unit tests?',
  },
  {
    problem_id: 'core-w1-oops-02',
    week_number: 1,
    domain: 'OOPs',
    benchmark_source_style: 'Encapsulation & Invariant Lab',
    topic: 'Encapsulated Wallet Invariant Guard',
    difficulty: 'Easy',
    sandbox_type: 'judge0_oops',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Protect class invariants (`balance >= 0`) behind validated methods instead of exposing mutable public fields.',
    lmn_summary_md:
      '- Reject negative deposits and overdrafts cleanly.\n- Keep `_balance` private to prevent external corruption.',
    schema_seed_id: null,
    prompt_text:
      'Implement `WalletAccount(initial_balance)` with `deposit(amount) -> bool`, `withdraw(amount) -> bool` (returning False if `amount <= 0` or `amount > balance`), and `get_balance() -> int`.',
    starter_payload: {
      code: {
        python: `class WalletAccount:
    def __init__(self, initial_balance: int):
        self._balance = max(0, initial_balance)

    def deposit(self, amount: int) -> bool:
        # TODO: reject <= 0, otherwise add to _balance
        pass

    def withdraw(self, amount: int) -> bool:
        # TODO: reject <= 0 or insufficient funds
        pass

    def get_balance(self) -> int:
        return self._balance
`,
      },
    },
    validation_payload: {
      oopsExpectedOutput: 'True|False|True|120',
      oopsLanguageHarness: {
        python: `
acc = WalletAccount(100)
d1 = acc.deposit(50)
w1 = acc.withdraw(200)
w2 = acc.withdraw(30)
assert acc.withdraw(-10) is False, "Negative withdraw must return False"
print(f"{d1}|{w1}|{w2}|{acc.get_balance()}")
`,
      },
    },
    hints: [
      'Check `if amount <= 0: return False` in both deposit and withdraw.',
      'In withdraw, also verify `if amount > self._balance: return False`.',
      'Mutate `self._balance` only after guard checks pass, then return True.',
    ],
    approaches: {
      naive: {
        title: 'Public Balance Field',
        summary: 'Callers can directly assign `acc.balance = -500`.',
        code: `acc.balance -= 500 # Corrupts domain invariant`,
      },
      optimal: {
        title: 'Encapsulated Domain Invariant',
        summary: 'All mutations flow through boundary-checked methods.',
        code: `if amount <= 0 or amount > self._balance: return False`,
      },
    },
    company_tags: ['Accenture', 'Infosys', 'Cognizant'],
    interview_followup: 'Why should bank/ledger balances prefer integer paise/cents over IEEE-754 floats?',
  },
  {
    problem_id: 'core-w1-oops-03',
    week_number: 1,
    domain: 'OOPs',
    benchmark_source_style: 'Interview Concept Scenario',
    topic: 'C++ Virtual Destructor & Polymorphic Deletion',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Deleting a derived object through a non-virtual base pointer triggers Undefined Behavior and leaks derived resources.',
    lmn_summary_md: '- Always declare `virtual ~Base() = default;` on polymorphic base classes.',
    schema_seed_id: null,
    prompt_text:
      'In C++, `Base* ptr = new Derived(); delete ptr;` runs. If `~Base()` is NOT declared `virtual`, what happens?',
    starter_payload: {
      options: [
        'Only ~Derived() runs; ~Base() is skipped.',
        'Both ~Derived() and ~Base() run automatically.',
        'Only ~Base() is invoked (Undefined Behavior), leaking Derived members.',
        'The compiler emits a syntax error on `new Derived()`.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 2,
      scenarioExplanations: [
        'Incorrect: Base destructor runs without dynamic dispatch to Derived.',
        'Incorrect: Dynamic destructor dispatch requires `virtual ~Base()`.',
        'Correct: Non-virtual base destructors statically bind ~Base(), leaking Derived resources.',
        'Incorrect: Upcasting is valid syntax; the bug occurs at runtime `delete ptr`.',
      ],
    },
    hints: [
      'Think about static vs dynamic dispatch on `ptr` whose static type is `Base*`.',
      'Without `virtual`, the compiler resolves `delete ptr` purely from static type `Base*`.',
      'Derived destructor is skipped -> resource leak.',
    ],
    approaches: {
      naive: {
        title: 'Non-virtual Destructor',
        summary: 'Skips derived cleanup when deleting via base pointer.',
        code: `class Base { public: ~Base() {} };`,
      },
      optimal: {
        title: 'Virtual Destructor Contract',
        summary: 'Enables vtable lookup so ~Derived() runs before ~Base().',
        code: `class Base { public: virtual ~Base() = default; };`,
      },
    },
    company_tags: ['TCS Digital', 'Qualcomm', 'Infosys SP'],
    interview_followup: 'Why cannot constructors themselves be virtual in C++?',
  },

  // ===================== WEEK 2: DBMS Normalization, B+Trees & ACID =====================
  {
    problem_id: 'core-w2-dbms-01',
    week_number: 2,
    domain: 'DBMS',
    benchmark_source_style: 'ACID & Isolation Scenario',
    topic: 'Phantom Reads vs Non-Repeatable Reads',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['postgresql'],
    show_side_by_side_diff: false,
    interview_hook:
      'Existing row UPDATE = Non-Repeatable Read; newly INSERTed row matching your WHERE range = Phantom Read.',
    lmn_summary_md:
      '- Read Committed allows Non-Repeatable & Phantom reads.\n- PostgreSQL Repeatable Read (MVCC snapshots) prevents both!',
    schema_seed_id: null,
    prompt_text:
      'Transaction T1 queries `SELECT COUNT(*) FROM orders WHERE status = \'PAID\'` twice. Between the two reads, T2 inserts a new committed `PAID` order, causing T1\'s second count to increase. Which concurrency anomaly occurred?',
    starter_payload: {
      options: [
        'Dirty Read',
        'Phantom Read',
        'Lost Update',
        'Deadlock Cascade',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Dirty Read reads uncommitted changes from another transaction.',
        'Correct: Newly inserted/deleted rows altering a range/predicate query inside the same TX are Phantom Reads.',
        'Incorrect: Lost Update overwrites a concurrent write without seeing it.',
        'Incorrect: No circular lock wait occurred.',
      ],
    },
    hints: [
      'Notice T2 committed the change, so it is NOT uncommitted dirty data.',
      'Did T2 update an existing row or INSERT a new row matching T1\'s predicate?',
      'A new row appearing inside a repeated range predicate is a Phantom Read.',
    ],
    approaches: {
      naive: {
        title: 'Read Committed Snapshot',
        summary: 'Each statement gets a fresh snapshot, exposing phantom rows.',
        code: `SET TRANSACTION ISOLATION LEVEL READ COMMITTED;`,
      },
      optimal: {
        title: 'Serializable / Range Predicate Lock',
        summary: 'Repeatable Read (MVCC) or Serializable protects query ranges.',
        code: `SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;`,
      },
    },
    company_tags: ['Amazon', 'Deloitte', 'Infosys DSE'],
    interview_followup: 'How do B+Tree gap locks prevent phantom reads in MySQL InnoDB?',
  },
  {
    problem_id: 'core-w2-dbms-02',
    week_number: 2,
    domain: 'DBMS',
    benchmark_source_style: 'Normalization & Indexing',
    topic: 'Composite Index Leftmost Prefix Rule',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['postgresql'],
    show_side_by_side_diff: false,
    interview_hook:
      'Index `(dept_id, salary)` is sorted first by `dept_id`, then by `salary` inside each department.',
    lmn_summary_md: '- Queries filtering only on the trailing column (`salary`) bypass the B+Tree index.',
    schema_seed_id: null,
    prompt_text:
      'Table `employees` has a composite B+Tree index `idx_dept_sal ON employees(dept_id, salary)`. Which query CANNOT efficiently use this index via leftmost prefix seek?',
    starter_payload: {
      options: [
        'WHERE dept_id = 10',
        'WHERE dept_id = 10 AND salary > 80000',
        'WHERE salary > 80000',
        'WHERE dept_id = 10 ORDER BY salary DESC',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 2,
      scenarioExplanations: [
        'Uses leftmost prefix (`dept_id`) cleanly.',
        'Uses both leading and trailing columns.',
        'Correct: Skipping leading column `dept_id` prevents B+Tree index range seek on `salary`.',
        'Uses `dept_id` seek and reads `salary` pre-sorted!',
      ],
    },
    hints: [
      'Think of a phonebook sorted by `(LastName, FirstName)`.',
      'Can you quickly jump to everyone whose FirstName is "Aarav" without knowing LastName?',
      'Filtering solely on `salary` skips the leading column `dept_id`.',
    ],
    approaches: {
      naive: {
        title: 'Single Trailing Predicate',
        summary: 'Forces full B+Tree leaf scan.',
        code: `SELECT * FROM employees WHERE salary > 80000;`,
      },
      optimal: {
        title: 'Add Dedicated Index or Lead with dept_id',
        summary: 'Include leading key or create `idx_salary(salary)`.',
        code: `CREATE INDEX idx_salary ON employees(salary);`,
      },
    },
    company_tags: ['TCS Digital', 'Accenture', 'Cognizant'],
    interview_followup: 'Why do high-cardinality columns generally make better index candidates than boolean flags?',
  },

  // ===================== WEEK 3: Live SQL Part 1 (Joins, NULLs & Aggregates) =====================
  {
    problem_id: 'core-w3-sql-01',
    week_number: 3,
    domain: 'SQL',
    benchmark_source_style: 'SQLZoo Ramp-Up Drill',
    topic: 'Customers With Zero Orders (LEFT JOIN + IS NULL)',
    difficulty: 'Easy',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      '"Never / Zero matching rows" -> LEFT JOIN followed by WHERE right_table.pk IS NULL.',
    lmn_summary_md:
      '- Never write `= NULL`; always use `IS NULL`.\n- Sort deterministically with `ORDER BY c.name ASC`.',
    schema_seed_id: 'schema_ecommerce_v1',
    prompt_text:
      'Write a SQL query returning `name` and `city` of all customers who have NEVER placed any order, sorted by `name ASC`.',
    starter_payload: {
      sql: `SELECT c.name, c.city
FROM customers c
-- TODO: LEFT JOIN orders and filter unmatched rows
ORDER BY c.name ASC;`,
    },
    validation_payload: {
      referenceSql: `SELECT c.name, c.city FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL ORDER BY c.name ASC`,
    },
    hints: [
      'Use LEFT JOIN orders o ON c.customer_id = o.customer_id so unmatched customers stay.',
      'Check WHERE o.order_id IS NULL (never = NULL).',
      'Return only `c.name, c.city` ordered by `c.name ASC`.',
    ],
    approaches: {
      naive: {
        title: 'INNER JOIN Trap',
        summary: 'INNER JOIN drops customers without orders completely.',
        code: `SELECT c.name, c.city FROM customers c INNER JOIN orders o ON c.customer_id = o.customer_id;`,
      },
      optimal: {
        title: 'LEFT JOIN Anti-Join Pattern',
        summary: 'Preserves unmatched left rows and isolates NULL right keys.',
        code: `SELECT c.name, c.city FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL ORDER BY c.name ASC;`,
      },
    },
    company_tags: ['TCS NQT', 'Infosys', 'Accenture'],
    interview_followup: 'What breaks if you replace `LEFT JOIN + IS NULL` with `NOT IN (SELECT customer_id FROM orders)` when `orders.customer_id` contains a NULL?',
  },
  {
    problem_id: 'core-w3-sql-02',
    week_number: 3,
    domain: 'SQL',
    benchmark_source_style: 'SQLZoo Ramp-Up Drill',
    topic: 'High-Value Paid Customers (GROUP BY + HAVING)',
    difficulty: 'Easy',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      'Filter individual rows (`status = \'PAID\'`) in `WHERE` BEFORE aggregating, then filter `SUM(...)` in `HAVING`.',
    lmn_summary_md: '- Columns: `customer_id`, `total_spend` (`SUM(total_amount)`).',
    schema_seed_id: 'schema_ecommerce_v1',
    prompt_text:
      'Return `customer_id` and `total_spend` (`SUM(total_amount)`) considering only `PAID` orders, keeping customers whose `total_spend >= 1500`. Order by `total_spend DESC, customer_id ASC`.',
    starter_payload: {
      sql: `SELECT customer_id, SUM(total_amount) AS total_spend
FROM orders
-- TODO: filter status = 'PAID', group, and apply HAVING
ORDER BY total_spend DESC, customer_id ASC;`,
    },
    validation_payload: {
      referenceSql: `SELECT customer_id, SUM(total_amount) AS total_spend FROM orders WHERE status = 'PAID' GROUP BY customer_id HAVING SUM(total_amount) >= 1500 ORDER BY total_spend DESC, customer_id ASC`,
    },
    hints: [
      "Filter `WHERE status = 'PAID'` before `GROUP BY customer_id`.",
      'Add `HAVING SUM(total_amount) >= 1500` after `GROUP BY`.',
      'Alias `SUM(total_amount) AS total_spend` and break ties by `customer_id ASC`.',
    ],
    approaches: {
      naive: {
        title: 'Aggregate in WHERE Error',
        summary: 'SQL rejects `WHERE SUM(total_amount) >= 1500` because WHERE runs before GROUP BY.',
        code: `SELECT customer_id, SUM(total_amount) FROM orders WHERE SUM(total_amount) >= 1500;`,
      },
      optimal: {
        title: 'WHERE + GROUP BY + HAVING Pipeline',
        summary: 'Pre-filters PAID orders before grouping cleanly.',
        code: `SELECT customer_id, SUM(total_amount) AS total_spend FROM orders WHERE status = 'PAID' GROUP BY customer_id HAVING SUM(total_amount) >= 1500 ORDER BY total_spend DESC, customer_id ASC;`,
      },
    },
    company_tags: ['Cognizant', 'TCS Digital', 'Deloitte'],
    interview_followup: 'Why is filtering `status = \'PAID\'` in WHERE faster than putting it inside HAVING?',
  },
  {
    problem_id: 'core-w3-sql-03',
    week_number: 3,
    domain: 'SQL',
    benchmark_source_style: 'SQLZoo Ramp-Up Drill',
    topic: 'NULL-Safe Quiz Scores (INNER JOIN + COALESCE)',
    difficulty: 'Moderate',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      'Replace ungraded `NULL` submission scores cleanly with `COALESCE(score, 0)`.',
    lmn_summary_md: '- Columns: `full_name`, `final_score` ordered by `full_name ASC`.',
    schema_seed_id: 'schema_edtech_v1',
    prompt_text:
      'Query `students` and `submissions` for `course_id = 2`. Return `full_name` and `COALESCE(sub.score, 0) AS final_score`, ordered by `full_name ASC`.',
    starter_payload: {
      sql: `SELECT s.full_name, COALESCE(sub.score, 0) AS final_score
FROM students s
INNER JOIN submissions sub ON s.student_id = sub.student_id
-- TODO: filter course_id = 2
ORDER BY s.full_name ASC;`,
    },
    validation_payload: {
      referenceSql: `SELECT s.full_name, COALESCE(sub.score, 0) AS final_score FROM students s INNER JOIN submissions sub ON s.student_id = sub.student_id WHERE sub.course_id = 2 ORDER BY s.full_name ASC`,
    },
    hints: [
      'Join `students s` with `submissions sub` on `s.student_id = sub.student_id`.',
      'Filter `WHERE sub.course_id = 2`.',
      'Wrap `sub.score` inside `COALESCE(sub.score, 0) AS final_score`.',
    ],
    approaches: {
      naive: {
        title: 'Raw NULL Leakage',
        summary: 'Returns NULL for pending quizzes, breaking numeric averages downstream.',
        code: `SELECT s.full_name, sub.score FROM students s JOIN submissions sub ON s.student_id = sub.student_id;`,
      },
      optimal: {
        title: 'ANSI COALESCE Normalization',
        summary: 'Safely converts NULL scores to 0 across SQLite, PostgreSQL, and MySQL.',
        code: `SELECT s.full_name, COALESCE(sub.score, 0) AS final_score FROM students s INNER JOIN submissions sub ON s.student_id = sub.student_id WHERE sub.course_id = 2 ORDER BY s.full_name ASC;`,
      },
    },
    company_tags: ['Infosys SE', 'Accenture', 'Capgemini'],
    interview_followup: 'How does `AVG(score)` treat NULL rows differently from `AVG(COALESCE(score, 0))`?',
  },

  // ===================== WEEK 4: Live SQL Part 2 (CTEs, Windows & Query Plans) =====================
  {
    problem_id: 'core-w4-sql-04',
    week_number: 4,
    domain: 'SQL',
    benchmark_source_style: 'LeetCode SQL-50 Hard',
    topic: 'Department Top-2 Distinct Salaries (CTE + DENSE_RANK)',
    difficulty: 'Difficult',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      '"Top N per group keeping duplicate salary ties" -> CTE + `DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)`.',
    lmn_summary_md:
      '- Never use `ROW_NUMBER()` when salary ties must both stay.\n- Return `dept_name, emp_name, salary` ordered by `dept_name ASC, salary DESC, emp_name ASC`.',
    schema_seed_id: 'schema_hr_payroll_v1',
    prompt_text:
      'Find every employee earning one of the Top 2 distinct salaries in their department (including ties). Return `dept_name`, `emp_name`, `salary`, sorted by `dept_name ASC, salary DESC, emp_name ASC`.',
    starter_payload: {
      sql: `WITH ranked AS (
  SELECT
    d.dept_name,
    e.emp_name,
    e.salary,
    DENSE_RANK() OVER (PARTITION BY d.dept_name ORDER BY e.salary DESC) AS rnk
  FROM employees e
  INNER JOIN departments d ON e.dept_id = d.dept_id
)
SELECT dept_name, emp_name, salary
FROM ranked
WHERE rnk <= 2
ORDER BY dept_name ASC, salary DESC, emp_name ASC;`,
    },
    validation_payload: {
      referenceSql: `WITH ranked AS (SELECT d.dept_name, e.emp_name, e.salary, DENSE_RANK() OVER (PARTITION BY d.dept_name ORDER BY e.salary DESC) AS rnk FROM employees e INNER JOIN departments d ON e.dept_id = d.dept_id) SELECT dept_name, emp_name, salary FROM ranked WHERE rnk <= 2 ORDER BY dept_name ASC, salary DESC, emp_name ASC`,
    },
    hints: [
      'Join `employees e` and `departments d` on `dept_id`.',
      'Compute `DENSE_RANK() OVER (PARTITION BY d.dept_name ORDER BY e.salary DESC) AS rnk` inside a CTE.',
      'Select `dept_name, emp_name, salary` in the outer query where `rnk <= 2`.',
    ],
    approaches: {
      naive: {
        title: 'Correlated Subquery O(N^2)',
        summary: 'Counts distinct higher salaries per row via nested subquery.',
        code: `SELECT ... WHERE 2 > (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.salary > e1.salary AND e2.dept_id = e1.dept_id);`,
      },
      optimal: {
        title: 'CTE + DENSE_RANK() Window',
        summary: 'Single partition sort pass handles duplicate salary ties cleanly.',
        code: `WITH ranked AS (SELECT d.dept_name, e.emp_name, e.salary, DENSE_RANK() OVER (PARTITION BY d.dept_name ORDER BY e.salary DESC) AS rnk FROM employees e INNER JOIN departments d ON e.dept_id = d.dept_id) SELECT dept_name, emp_name, salary FROM ranked WHERE rnk <= 2 ORDER BY dept_name ASC, salary DESC, emp_name ASC;`,
      },
    },
    company_tags: ['Amazon', 'Infosys SP', 'TCS Prime'],
    interview_followup: 'How do ROW_NUMBER(), RANK(), and DENSE_RANK() differ when two engineers share ₹85,000?',
  },
  {
    problem_id: 'core-w4-sql-05',
    week_number: 4,
    domain: 'SQL',
    benchmark_source_style: 'SQL-50 Join Filter',
    topic: 'High-Balance Branch Accounts (EXPLAIN Aware)',
    difficulty: 'Easy',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook: 'Join accounts with branches using indexed FK `branch_id` and explicit columns (avoid SELECT *).',
    lmn_summary_md: '- Columns: `holder`, `city`, `balance` for `balance > 20000`, `ORDER BY balance DESC`.',
    schema_seed_id: 'schema_banking_v1',
    prompt_text:
      'List `holder`, `city`, and `balance` for accounts with `balance > 20000` joined with `branches`, ordered by `balance DESC`.',
    starter_payload: {
      sql: `SELECT a.holder, b.city, a.balance
FROM accounts a
INNER JOIN branches b ON a.branch_id = b.branch_id
WHERE a.balance > 20000
ORDER BY a.balance DESC;`,
    },
    validation_payload: {
      referenceSql: `SELECT a.holder, b.city, a.balance FROM accounts a INNER JOIN branches b ON a.branch_id = b.branch_id WHERE a.balance > 20000 ORDER BY a.balance DESC`,
    },
    hints: [
      'Join `accounts a` to `branches b` on `a.branch_id = b.branch_id`.',
      'Apply `WHERE a.balance > 20000`.',
      'Sort with `ORDER BY a.balance DESC`.',
    ],
    approaches: {
      naive: {
        title: 'SELECT * Without Filter',
        summary: 'Scans unnecessary columns and dormant accounts.',
        code: `SELECT * FROM accounts JOIN branches ON accounts.branch_id = branches.branch_id;`,
      },
      optimal: {
        title: 'Projected Indexed Join',
        summary: 'Projects only needed columns and filters > 20000 early.',
        code: `SELECT a.holder, b.city, a.balance FROM accounts a INNER JOIN branches b ON a.branch_id = b.branch_id WHERE a.balance > 20000 ORDER BY a.balance DESC;`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Deloitte'],
    interview_followup: 'Why does `SELECT *` hurt covering index scans in PostgreSQL?',
  },

  // ===================== WEEK 5: Operating Systems & Computer Networks =====================
  {
    problem_id: 'core-w5-os-01',
    week_number: 5,
    domain: 'OS',
    benchmark_source_style: 'Virtual Memory & TLB Calculation',
    topic: 'Effective Memory Access Time (TLB Hit Rate)',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      '`EAT = h * (TLB + Mem) + (1 - h) * (TLB + 2 * Mem)` (single-level page table).',
    lmn_summary_md:
      '- TLB Hit: 1 TLB lookup + 1 physical memory read.\n- TLB Miss: 1 TLB lookup + 1 page table read + 1 data read.',
    schema_seed_id: null,
    prompt_text:
      'A paging system has a TLB access time of 10 ns, main memory access time of 100 ns, and a TLB hit ratio of 80% (0.8). Assuming a single-level page table, what is the Effective Access Time (ns)?',
    starter_payload: {
      options: ['110 ns', '130 ns', '150 ns', '210 ns'],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: 110 ns is only the hit case (10 + 100).',
        'Correct: `0.8 * (10 + 100) + 0.2 * (10 + 200) = 88 + 42 = 130 ns`.',
        'Incorrect: Double-counted page table access on hit.',
        'Incorrect: 210 ns is only the miss case.',
      ],
    },
    hints: [
      'Hit path = `10 + 100 = 110 ns` (80% weight).',
      'Miss path = `10 + 100 + 100 = 210 ns` (20% weight).',
      '`0.8 * 110 + 0.2 * 210 = 88 + 42 = 130 ns`.',
    ],
    approaches: {
      naive: {
        title: 'Ignoring TLB Cost on Miss',
        summary: 'Underestimates miss penalty by omitting the failed TLB probe.',
        code: `EAT = 0.8 * 110 + 0.2 * 200`,
      },
      optimal: {
        title: 'Exact Weighted Hit/Miss Formula',
        summary: 'Always include TLB lookup time on both branches.',
        code: `0.8 * (10 + 100) + 0.2 * (10 + 2 * 100) = 130 ns`,
      },
    },
    company_tags: ['Infosys DSE', 'Qualcomm', 'TCS Prime'],
    interview_followup: 'How do 4-level x86-64 page tables change the miss penalty without TLB hits?',
  },
  {
    problem_id: 'core-w5-cn-02',
    week_number: 5,
    domain: 'CN',
    benchmark_source_style: 'Networking & Transport Protocol Drill',
    topic: 'TCP 3-Way Handshake & Congestion Control',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook: 'TCP opens via `SYN -> SYN-ACK -> ACK`; Slow Start doubles `cwnd` every RTT until `ssthresh`.',
    lmn_summary_md: '- Every reliable TCP socket negotiates initial sequence numbers in 3 packets.',
    schema_seed_id: null,
    prompt_text:
      'During TCP Slow Start with an initial congestion window (`cwnd`) of 1 MSS and `ssthresh = 16` MSS, what is `cwnd` after 3 successful RTT acknowledgments (assuming zero packet loss)?',
    starter_payload: {
      options: ['4 MSS', '6 MSS', '8 MSS', '16 MSS'],
    },
    validation_payload: {
      scenarioCorrectIndex: 2,
      scenarioExplanations: [
        'Incorrect: Linear +1 increase happens in Congestion Avoidance after ssthresh, not Slow Start.',
        'Incorrect: Slow Start grows exponentially (`2^RTT`).',
        'Correct: `1 -> 2 -> 4 -> 8 MSS` after 3 RTTs (still below ssthresh=16).',
        'Incorrect: 16 MSS requires 4 RTTs.',
      ],
    },
    hints: [
      'In Slow Start (`cwnd < ssthresh`), `cwnd` doubles each round-trip time.',
      'Start = 1 MSS -> RTT 1 = 2 -> RTT 2 = 4 -> RTT 3 = ?',
      'After 3 RTTs, `cwnd = 2^3 = 8 MSS`.',
    ],
    approaches: {
      naive: {
        title: 'Linear Growth Assumption',
        summary: 'Confuses Slow Start exponential growth with AIMD linear avoidance.',
        code: `1 + 3 = 4 MSS`,
      },
      optimal: {
        title: 'Exponential Doubling Until ssthresh',
        summary: 'Doubles per RTT (`1 -> 2 -> 4 -> 8 MSS`) until hitting `ssthresh`.',
        code: `cwnd = min(ssthresh, 1 * 2^3) = 8 MSS`,
      },
    },
    company_tags: ['Accenture', 'Cisco', 'TCS Digital'],
    interview_followup: 'How do Fast Retransmit and Fast Recovery react when 3 duplicate ACKs arrive?',
  },

  // ===================== WEEK 6: Git DAG Workflows & Engineering Hygiene =====================
  {
    problem_id: 'core-w6-git-01',
    week_number: 6,
    domain: 'Git',
    benchmark_source_style: 'Visual Git Branch & Linear Rebase',
    topic: 'Feature Branch + Linear Rebase onto Main',
    difficulty: 'Moderate',
    sandbox_type: 'git_dag_cli',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Replaying your feature branch commits onto updated `main` keeps commit history strictly linear without merge bubbles.',
    lmn_summary_md:
      '- Commands: `git checkout feature`, `git rebase main`, `git checkout main`, `git merge feature` (fast-forward).',
    schema_seed_id: null,
    prompt_text:
      'Local `main` moved ahead (`c2`) while `feature` has commit `c3` from `c1`. Rebase `feature` linearly onto `main`, then fast-forward `main` to include `feature` in <= 4 commands (no 2-parent merge commits).',
    starter_payload: {
      gitInitial: {
        commits: {
          c1: { id: 'c1', message: 'init', parents: [] },
          c2: { id: 'c2', message: 'main: hotfix', parents: ['c1'] },
          c3: { id: 'c3', message: 'feat: login', parents: ['c1'] },
        },
        branches: { main: 'c2', feature: 'c3' },
        remoteBranches: { 'origin/main': 'c1' },
        head: { type: 'branch', ref: 'main' },
        nextSeq: 4,
        commandCount: 0,
      },
    },
    validation_payload: {
      gitTarget: {
        requiredHeadBranch: 'main',
        requiredBranches: {
          main: { minCommitsFromRoot: 3 },
          feature: { minCommitsFromRoot: 3 },
        },
        requireMergedBranchInto: [{ source: 'feature', target: 'main' }],
        requireLinearHistoryOn: ['main', 'feature'],
        parCommands: 4,
      },
    },
    hints: [
      'First switch to `feature` via `git checkout feature` or `git switch feature`.',
      'Run `git rebase main` so `feature` replays its commit directly on top of `c2`.',
      'Switch back (`git checkout main`) and run `git merge feature` (fast-forward).',
    ],
    approaches: {
      naive: {
        title: '3-Way Merge Bubble',
        summary: 'Creates a 2-parent merge commit on main, violating linear history.',
        code: `git merge feature`,
      },
      optimal: {
        title: 'Rebase + Fast-Forward Merge',
        summary: 'Replays feature linearly onto main tip and fast-forwards cleanly.',
        code: `git checkout feature\ngit rebase main\ngit checkout main\ngit merge feature`,
      },
    },
    company_tags: ['Infosys SP', 'Amazon', 'Atlassian'],
    interview_followup: 'Why should you avoid rebasing commits already pushed to a shared `main` branch?',
  },
  {
    problem_id: 'core-w6-git-02',
    week_number: 6,
    domain: 'Git',
    benchmark_source_style: 'Remote Sync & Rejected Push Recovery',
    topic: 'Resolve Non-Fast-Forward Push Rejection',
    difficulty: 'Moderate',
    sandbox_type: 'git_dag_cli',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'When `git push` fails because `origin/main` moved ahead, pull/fetch+rebase remote work first before pushing.',
    lmn_summary_md:
      '- Commands: `git pull` (integrates `origin/main` `c4`) followed by `git push`!',
    schema_seed_id: null,
    prompt_text:
      'Your local `main` (`c3`) diverged from `origin/main` (`c4`). Integrate the remote commit into local `main` and push cleanly so `origin/main` matches `main` in <= 3 commands.',
    starter_payload: {
      gitInitial: {
        commits: {
          c1: { id: 'c1', message: 'init', parents: [] },
          c2: { id: 'c2', message: 'base api', parents: ['c1'] },
          c3: { id: 'c3', message: 'local feat', parents: ['c2'] },
        },
        remoteCommits: {
          c4: { id: 'c4', message: 'teammate PR', parents: ['c2'], remoteOnly: true },
        },
        branches: { main: 'c3' },
        remoteBranches: { 'origin/main': 'c4' },
        head: { type: 'branch', ref: 'main' },
        nextSeq: 5,
        commandCount: 0,
      },
    },
    validation_payload: {
      gitTarget: {
        requiredHeadBranch: 'main',
        requiredBranches: {
          main: { minCommitsFromRoot: 4 },
        },
        requiredRemoteBranches: {
          'origin/main': 'match:main',
        },
        parCommands: 3,
      },
    },
    hints: [
      'Running `git push` right now fails because `c4` is missing from local `main`.',
      'Run `git pull` to fetch `c4` and merge `origin/main` into local `main`.',
      'Finish with `git push` so `origin/main` points to the updated local tip.',
    ],
    approaches: {
      naive: {
        title: 'Force Push Over Teammates',
        summary: 'Force-pushing wipes `c4` from origin history.',
        code: `git push --force # Dangerous on shared main!`,
      },
      optimal: {
        title: 'Pull Upstream + Push Cleanly',
        summary: 'Preserves teammate commit `c4` alongside local `c3`.',
        code: `git pull\ngit push`,
      },
    },
    company_tags: ['TCS Digital', 'Accenture', 'Capgemini'],
    interview_followup: 'What is the safer difference between `git fetch` + `git rebase origin/main` vs `git pull`?',
  },
];

export const CORE_CS_PROBLEM_MAP = new Map(
  CORE_CS_PROBLEMS.map((p) => [p.problem_id, p])
);
