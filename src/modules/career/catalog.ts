export interface ResumeTemplateSpec {
  id: string;
  title: string;
  targetAudience: string;
  filename: string;
  overleafUrl: string;
  texContent: string;
}

export interface ProfileChecklistItem {
  id: string;
  category: 'ATS Formatting' | 'GitHub Portfolio' | 'LinkedIn Optimization';
  label: string;
}

export interface MockMcqQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correct_index: 0 | 1 | 2 | 3;
}

export interface MockAssessmentSpec {
  id: string;
  title: string;
  target_tier: 'Product SDE-1' | 'Service Digital/Prime' | 'Startup Core';
  duration_minutes: number;
  mcq_questions: MockMcqQuestion[];
  coding_problem_ids: [string, string];
}

export interface HrStarPrompt {
  id: string;
  category: string;
  question: string;
  weakExample: string;
  strongOutline: string;
}

export const RESUME_TEMPLATES: ResumeTemplateSpec[] = [
  {
    id: 'tpl-sde1',
    title: 'SDE-1 / Product Fresher Template',
    targetAudience: 'Campus Placements & Off-Campus SDE-1',
    filename: 'sde1-product-ats-resume.tex',
    overleafUrl: 'https://www.overleaf.com/latex/templates/jakes-resume/syzfjbzwjncs',
    texContent: `% SDE-1 Product Fresher ATS Resume (Single Column)
\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.55in]{geometry}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\pagestyle{empty}

\\begin{document}
\\begin{center}
  {\\LARGE \\textbf{YOUR FULL NAME}} \\\\
  Bengaluru, India $\\cdot$ \\href{mailto:you@email.com}{you@email.com} $\\cdot$
  \\href{https://github.com/username}{github.com/username} $\\cdot$
  \\href{https://linkedin.com/in/username}{linkedin.com/in/username}
\\end{center}

\\section*{EDUCATION}
\\textbf{B.Tech in Computer Science} \\hfill 2022 -- 2026 \\\\
Institute Name $\\cdot$ CGPA: 8.7 / 10

\\section*{TECHNICAL SKILLS}
\\textbf{Languages:} C++, Java, Python, TypeScript, SQL \\\\
\\textbf{Technologies:} Next.js, React, Node.js, PostgreSQL, Redis, Docker, Git

\\section*{CAPSTONE PROJECTS}
\\textbf{Multi-Tenant Incident \\& SLA Tracker} $|$ \\textit{Next.js, PostgreSQL, RLS}
\\begin{itemize}[leftmargin=1.2em,noitemsep]
  \\item Engineered row-level tenant isolation across 6 relational tables, reducing cross-tenant query latency by 38\\%.
  \\item Added automated schema validation and SLA timers tested across 500+ simulated concurrent payloads.
\\end{itemize}

\\section*{PROBLEM SOLVING \\& ACHIEVEMENTS}
\\begin{itemize}[leftmargin=1.2em,noitemsep]
  \\item Solved 135+ pattern-curated DSA problems independently across Graphs, Trees, and Dynamic Programming.
\\end{itemize}
\\end{document}
`,
  },
  {
    id: 'tpl-backend',
    title: 'Backend / Cloud Systems Template',
    targetAudience: 'Java Backend, Go/Node & DevOps Roles',
    filename: 'backend-cloud-ats-resume.tex',
    overleafUrl: 'https://www.overleaf.com/latex/templates/jakes-resume/syzfjbzwjncs',
    texContent: `% Backend / Cloud Engineer ATS Resume
\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.55in]{geometry}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\pagestyle{empty}

\\begin{document}
\\begin{center}
  {\\LARGE \\textbf{YOUR FULL NAME}} \\\\
  Hyderabad, India $\\cdot$ \\href{mailto:you@email.com}{you@email.com} $\\cdot$
  \\href{https://github.com/username}{github.com/username}
\\end{center}

\\section*{TECHNICAL SKILLS}
\\textbf{Backend \\& Databases:} Java 21, Spring Boot, PostgreSQL, Redis, Kafka, Docker, Linux

\\section*{SYSTEMS PROJECTS}
\\textbf{Transactional Order \\& Inventory Reservation API} $|$ \\textit{Spring Boot, PostgreSQL, Swagger}
\\begin{itemize}[leftmargin=1.2em,noitemsep]
  \\item Eliminated overselling under 200 concurrent checkout threads using pessimistic row-level locking.
  \\item Published OpenAPI Swagger UI and multi-stage Dockerfile shrinking image size by 58\\%.
\\end{itemize}
\\end{document}
`,
  },
  {
    id: 'tpl-data',
    title: 'Data Analyst / Python AI Template',
    targetAudience: 'Data Analytics, ML & FastAPI Services',
    filename: 'data-python-ats-resume.tex',
    overleafUrl: 'https://www.overleaf.com/latex/templates/jakes-resume/syzfjbzwjncs',
    texContent: `% Data Analyst & Python GenAI ATS Resume
\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.55in]{geometry}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\pagestyle{empty}

\\begin{document}
\\begin{center}
  {\\LARGE \\textbf{YOUR FULL NAME}} \\\\
  Pune, India $\\cdot$ \\href{mailto:you@email.com}{you@email.com} $\\cdot$
  \\href{https://github.com/username}{github.com/username}
\\end{center}

\\section*{TECHNICAL SKILLS}
\\textbf{Data \\& Backend:} Python 3.12, SQL (CTEs/Window Functions), Pandas, FastAPI, Tableau, Power BI

\\section*{DATA \\& AI PROJECTS}
\\textbf{E-Commerce Cohort Retention Pipeline} $|$ \\textit{Python, SQL, Tableau Public}
\\begin{itemize}[leftmargin=1.2em,noitemsep]
  \\item Cleaned 120k+ raw order records via reproducible Pandas/SQL pipelines, surfacing a 14\\% Month-2 churn driver.
\\end{itemize}
\\end{document}
`,
  },
];

export const XYZ_BULLET_EXAMPLES = [
  {
    weak: 'Built a task management web application with login and database.',
    strong:
      'Engineered a multi-tenant REST API using Node.js and PostgreSQL, cutting p95 query latency by 42% via composite indexing.',
  },
  {
    weak: 'Made a machine learning project that checks resumes using Python.',
    strong:
      'Shipped a FastAPI resume analyzer scoring JD overlap in < 180ms across 100+ test benchmarks with strict Pydantic validation.',
  },
  {
    weak: 'Worked on Docker and GitHub Actions for deployment.',
    strong:
      'Containerized 3 microservices with multi-stage Dockerfiles and GitHub Actions CI, reducing image footprint by 56%.',
  },
] as const;

export const CAREER_PROFILE_CHECKLIST: ProfileChecklistItem[] = [
  { id: 'ats-single-col', category: 'ATS Formatting', label: 'Single-column layout under 1 page (no multi-column tables)' },
  { id: 'ats-no-graphics', category: 'ATS Formatting', label: 'Zero headshots, star ratings, or SVG skill bars' },
  { id: 'ats-text-pdf', category: 'ATS Formatting', label: 'PDF exported with selectable text (not scanned image)' },
  { id: 'ats-xyz-bullets', category: 'ATS Formatting', label: 'Every bullet follows Accomplished [X] measured by [Y] by doing [Z]' },
  { id: 'gh-pinned', category: 'GitHub Portfolio', label: 'Pinned 2–3 public Module D verified capstone repositories' },
  { id: 'gh-readme', category: 'GitHub Portfolio', label: 'Each pinned README includes architecture summary + live demo link' },
  { id: 'gh-clean-commits', category: 'GitHub Portfolio', label: 'Commit history demonstrates iterative milestones and zero leaked .env files' },
  { id: 'gh-profile-readme', category: 'GitHub Portfolio', label: 'GitHub profile bio lists primary stack and location clearly' },
  { id: 'li-custom-url', category: 'LinkedIn Optimization', label: 'Custom LinkedIn URL claimed (e.g. linkedin.com/in/yourname)' },
  { id: 'li-headline', category: 'LinkedIn Optimization', label: 'Headline aligns with target role + core stack (e.g. SDE-1 | Java, SQL, DSA)' },
  { id: 'li-featured', category: 'LinkedIn Optimization', label: 'Featured section links directly to live capstone deployments' },
  { id: 'li-about', category: 'LinkedIn Optimization', label: 'About summary concisely states graduation year, projects, and problem-solving focus' },
];

const CORE_MOCK_MCQS: MockMcqQuestion[] = [
  {
    id: 'm1',
    prompt: 'Which time complexity guarantees passing a 1-second judge limit when N <= 10^5?',
    options: ['O(2^N)', 'O(N^2)', 'O(N log N)', 'O(N^3)'],
    correct_index: 2,
  },
  {
    id: 'm2',
    prompt: 'What is printed by: nums = [1, 2, 3, 4]; print(nums[-1] + nums[1])?',
    options: ['4', '5', '6', '7'],
    correct_index: 2,
  },
  {
    id: 'm3',
    prompt: 'Which data structure supports finding the minimum element in O(1) and inserting in O(log N)?',
    options: ['Sorted Array', 'Min-Heap (Priority Queue)', 'Doubly Linked List', 'Stack'],
    correct_index: 1,
  },
  {
    id: 'm4',
    prompt: 'In HTTP REST APIs, which status code best represents invalid request payload validation?',
    options: ['200 OK', '400 Bad Request', '401 Unauthorized', '503 Service Unavailable'],
    correct_index: 1,
  },
  {
    id: 'm5',
    prompt: 'What is the worst-case time complexity of searching a balanced Binary Search Tree (AVL/Red-Black)?',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
    correct_index: 1,
  },
  {
    id: 'm6',
    prompt: 'Which SQL clause filters aggregated groups produced by GROUP BY?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correct_index: 1,
  },
  {
    id: 'm7',
    prompt: 'When checking cycle detection in an undirected graph, which algorithm runs in near-O(1) amortized per edge?',
    options: ['Floyd-Warshall', 'Bellman-Ford', 'Disjoint Set Union (Union-Find)', 'Dijkstra'],
    correct_index: 2,
  },
  {
    id: 'm8',
    prompt: 'Why does Dijkstra’s algorithm fail when edges can have negative weights?',
    options: [
      'Priority queues cannot hold negative numbers',
      'Greedy finalized distances may be improved later via negative-weight edges',
      'Graphs with negative edges cannot be represented as adjacency lists',
      'BFS is always slower than Dijkstra',
    ],
    correct_index: 1,
  },
  {
    id: 'm9',
    prompt: 'Which HTTP header should a REST API return on a 429 Too Many Requests response?',
    options: ['Content-Length', 'Retry-After', 'ETag', 'Accept-Encoding'],
    correct_index: 1,
  },
  {
    id: 'm10',
    prompt: 'What happens if .env is committed once to Git and later added to .gitignore without git rm --cached?',
    options: [
      'Git automatically deletes it from remote',
      'Git continues tracking and committing updates to .env',
      'GitHub rejects the push automatically',
      'The file becomes encrypted',
    ],
    correct_index: 1,
  },
];

export const PLACEMENT_MOCK_TESTS: MockAssessmentSpec[] = [
  {
    id: 'mock-product-sde1',
    title: 'Product SDE-1 Readiness Mock #01',
    target_tier: 'Product SDE-1',
    duration_minutes: 75,
    mcq_questions: CORE_MOCK_MCQS,
    coding_problem_ids: ['dsa-fnd-01', 'dsa-arr-01'],
  },
  {
    id: 'mock-service-digital',
    title: 'Service Digital & Prime Logic Mock #02',
    target_tier: 'Service Digital/Prime',
    duration_minutes: 75,
    mcq_questions: CORE_MOCK_MCQS,
    coding_problem_ids: ['dsa-fnd-02', 'dsa-fnd-04'],
  },
  {
    id: 'mock-startup-core',
    title: 'Startup Full-Stack & DSA Mock #03',
    target_tier: 'Startup Core',
    duration_minutes: 75,
    mcq_questions: CORE_MOCK_MCQS,
    coding_problem_ids: ['dsa-str-01', 'dsa-bs-01'],
  },
];

export const HR_STAR_PROMPTS: HrStarPrompt[] = [
  {
    id: 'hr-01',
    category: 'Introduction',
    question: 'Walk me through your resume and strongest project.',
    weakExample: 'I am a final-year CSE student who knows Java and built a simple project.',
    strongOutline:
      'Lead with CS fundamentals -> summarize 1 verified capstone with concrete scale/latency impact -> tie directly to the target SDE role.',
  },
  {
    id: 'hr-02',
    category: 'Technical Depth',
    question: 'Describe a hard bug or bottleneck you solved in your capstone project.',
    weakExample: 'My database was slow so I fixed the query and it worked.',
    strongOutline:
      'Situation: p95 latency spiked -> Task: isolate N+1 / missing index -> Action: EXPLAIN ANALYZE + composite index -> Result: 40% latency drop.',
  },
  {
    id: 'hr-03',
    category: 'Teamwork',
    question: 'Tell me about a technical disagreement with a teammate under a deadline.',
    weakExample: 'I knew I was right so I told them to follow my design.',
    strongOutline:
      'Acknowledge both options -> benchmarked/prototyped trade-offs objectively -> aligned team -> shipped on schedule.',
  },
  {
    id: 'hr-04',
    category: 'Ownership',
    question: 'Describe a mistake or failure in a project and what you changed afterward.',
    weakExample: 'I accidentally pushed keys once and felt bad.',
    strongOutline:
      'Explain incident -> immediate remediation & key rotation -> permanent guardrail (.gitignore + pre-commit/CI check).',
  },
  {
    id: 'hr-05',
    category: 'Motivation',
    question: 'Why should we hire you over other campus or off-campus freshers?',
    weakExample: 'I am hardworking and a quick learner.',
    strongOutline:
      'Combine measurable evidence: 135+ independent DSA solves + public tested capstone with live URL + clean engineering hygiene.',
  },
  {
    id: 'hr-06',
    category: 'Prioritization',
    question: 'How do you handle overlapping exam schedules and project deadlines?',
    weakExample: 'I stay up all night and finish everything at the end.',
    strongOutline:
      'Triage MVP vs stretch scope -> block daily 2-hour focused sprints -> communicate timeline updates early.',
  },
  {
    id: 'hr-07',
    category: 'System Design',
    question: 'Explain one architectural trade-off you made in a recent project.',
    weakExample: 'I picked PostgreSQL because everyone uses it.',
    strongOutline:
      'Compare relational ACID + RLS guarantees vs NoSQL -> show why your workload benefited -> note scaling path.',
  },
  {
    id: 'hr-08',
    category: 'Adaptability',
    question: 'Tell me about a time you had to learn an unfamiliar tech stack quickly.',
    weakExample: 'I watched a tutorial when I needed Python.',
    strongOutline:
      'Read official docs -> built minimal vertical slice in 48 hours -> shipped validated endpoints with unit tests.',
  },
  {
    id: 'hr-09',
    category: 'Code Quality',
    question: 'How do you verify your code works before calling a feature done?',
    weakExample: 'I click around in the UI a couple of times.',
    strongOutline:
      'Outline boundary test cases, automated integration/API checks, and error-path handling (400/401/500).',
  },
  {
    id: 'hr-10',
    category: 'Communication',
    question: 'Explain a complex technical concept from your project to a non-technical stakeholder.',
    weakExample: 'I explain the REST API and JSON schema.',
    strongOutline:
      'Translate technical mechanism (e.g. rate limiting / indexing) into business reliability and cost impact.',
  },
  {
    id: 'hr-11',
    category: 'Problem Solving',
    question: 'When stuck on a bug for over 2 hours, what is your debugging workflow?',
    weakExample: 'I keep changing random lines until it works.',
    strongOutline:
      'Reproduce minimally -> binary-search failing layer -> inspect logs/network/state -> validate hypothesis systematically.',
  },
  {
    id: 'hr-12',
    category: 'Feedback',
    question: 'Tell me about constructive feedback you received and how you acted on it.',
    weakExample: 'Someone said my README was short so I wrote more.',
    strongOutline:
      'Describe review feedback -> refactored module/docs -> quantified improvement in onboarding or test coverage.',
  },
  {
    id: 'hr-13',
    category: 'Collaboration',
    question: 'How did you divide responsibilities in a team project or hackathon?',
    weakExample: 'I did all the coding because others were busy.',
    strongOutline:
      'Defined clean API contracts first so frontend/backend worked in parallel with daily integration checkpoints.',
  },
  {
    id: 'hr-14',
    category: 'Security Hygiene',
    question: 'What steps do you take to secure user data and secrets in your applications?',
    weakExample: 'I use passwords.',
    strongOutline:
      'Parameterized queries, server-side RBAC/RLS validation, SSRF host checks, and env-isolated secrets.',
  },
  {
    id: 'hr-15',
    category: 'Role Fit',
    question: 'What interests you specifically about backend / full-stack / data engineering?',
    weakExample: 'It has good salary and scope.',
    strongOutline:
      'Connect genuine engineering curiosity to concrete modules you built (concurrency, UI latency, ETL accuracy).',
  },
  {
    id: 'hr-16',
    category: 'Constraint Handling',
    question: 'Describe an optimization where you improved time or memory efficiency.',
    weakExample: 'I used a HashMap instead of a loop.',
    strongOutline:
      'Baseline O(N^2) timed out -> identified invariant -> refactored to O(N) sliding window / HashMap -> verified benchmark.',
  },
  {
    id: 'hr-17',
    category: 'Ethics',
    question: 'What would you do if you spotted a critical bug right before a release?',
    weakExample: 'I would hide it and fix it next week.',
    strongOutline:
      'Escalate severity immediately with reproduction steps, assess rollback/hotfix options, protect user data first.',
  },
  {
    id: 'hr-18',
    category: 'Leadership',
    question: 'Give an example of when you took initiative without being asked.',
    weakExample: 'I helped my friend install Git.',
    strongOutline:
      'Spotted recurring manual setup pain -> wrote seed script / CI pipeline -> saved team hours per sprint.',
  },
  {
    id: 'hr-19',
    category: 'Culture',
    question: 'What kind of engineering environment helps you do your best work?',
    weakExample: 'Any place where seniors tell me everything.',
    strongOutline:
      'High ownership, clear code review standards, measurable engineering goals, and collaborative problem-solving.',
  },
  {
    id: 'hr-20',
    category: 'Testing',
    question: 'How do you handle edge cases like empty states, timeouts, or third-party downtime?',
    weakExample: 'I add try/catch everywhere.',
    strongOutline:
      'Explicit timeouts, retry with backoff, clean fallback responses (503 diagnostics), and boundary unit tests.',
  },
  {
    id: 'hr-21',
    category: 'Growth',
    question: 'Where do you see yourself growing technically in your first 12 months on the job?',
    weakExample: 'I want to become a senior engineer in 1 year.',
    strongOutline:
      'Own production services end-to-end, master observability/debugging in live traffic, and deepen system design skills.',
  },
  {
    id: 'hr-22',
    category: 'Pressure',
    question: 'Tell me about performing under time pressure during a contest or assessment.',
    weakExample: 'I panicked during the test.',
    strongOutline:
      'Used structured Pass-1 / Pass-2 triage, checked constraints against 10^8 rule first, verified edge cases calmly.',
  },
  {
    id: 'hr-23',
    category: 'Architecture',
    question: 'Why did you separate background/sandbox execution from your core API?',
    weakExample: 'Because microservices are cool.',
    strongOutline:
      'Untrusted code or slow external APIs block main web threads; isolation keeps APIs responsive and secure.',
  },
  {
    id: 'hr-24',
    category: 'Offer Readiness',
    question: 'Are you comfortable relocating or adapting to hybrid engineering schedules?',
    weakExample: 'Maybe, depends on location.',
    strongOutline:
      'Clear, direct flexibility statement paired with readiness to contribute from Day 1.',
  },
  {
    id: 'hr-25',
    category: 'Questions to Ask',
    question: 'What thoughtful questions will you ask the interviewer at the end?',
    weakExample: 'When do I get my salary hike?',
    strongOutline:
      'Ask about team onboarding milestones (30/60/90 days), current engineering bottlenecks, and deployment cadence.',
  },
];
