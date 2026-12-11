export interface CapstoneMilestone {
  step: number;
  title: string;
  tasks: string[];
}

export interface CapstoneChecklistItem {
  id: string;
  label: string;
}

export interface CapstoneBriefItem {
  id: string;
  slug: string;
  title: string;
  target_role: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimated_hours: number;
  requires_live_url: boolean;
  tech_stack: string[];
  summary: string;
  requirements_md: string;
  specs_md: string;
  milestones: CapstoneMilestone[];
  checklist_items: CapstoneChecklistItem[];
}

export interface JobListingItem {
  id: string;
  company_name: string;
  role_title: string;
  required_stack: string[];
  ctc_lpa_range: string;
  location: string;
  apply_url: string;
  min_completion_pct: number;
  deadline: string;
}

const STANDARD_MILESTONES = (coreFeature: string, deployHint: string): CapstoneMilestone[] => [
  {
    step: 1,
    title: 'Database Schema & Auth Setup',
    tasks: [
      'Initialize repository with clean .gitignore and .env.example template',
      'Design normalized PostgreSQL tables with primary/foreign keys',
      'Implement authentication or API access boundaries',
    ],
  },
  {
    step: 2,
    title: 'Core Business Logic & API Contracts',
    tasks: [
      coreFeature,
      'Validate all incoming payloads using strict schema validation (Zod / Pydantic / Bean Validation)',
    ],
  },
  {
    step: 3,
    title: 'Edge Cases, Testing & Observability',
    tasks: [
      'Handle empty inputs, concurrency conflicts, and proper 400/401/403/404 status codes',
      'Add automated unit/integration tests covering critical paths',
    ],
  },
  {
    step: 4,
    title: 'Documentation & Live Deployment',
    tasks: [
      'Write a structured README (>= 500 chars) with architecture diagram & local setup steps',
      deployHint,
    ],
  },
];

export const DEFAULT_CAPSTONE_BRIEFS: CapstoneBriefItem[] = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    slug: 'multi-tenant-saas-sla-tracker',
    title: 'Multi-Tenant SaaS Incident & SLA Tracker',
    target_role: 'Full-Stack Web',
    difficulty: 'Intermediate',
    estimated_hours: 25,
    requires_live_url: true,
    tech_stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    summary:
      'Build an authenticated workspace where engineering teams log production incidents, track SLA timers, and publish status updates with strict tenant isolation.',
    requirements_md:
      'Deploy Next.js frontend + PostgreSQL RLS backend with documented REST/Server Action contracts.',
    specs_md: `### Core User Stories (MVP vs Stretch)
- **MVP:** Create workspace, invite team members, create incidents with P1–P4 severity, resolve/acknowledge timers, and view public status feed.
- **Stretch:** Automated webhook alerts when SLA breach is < 15 minutes away.

### Recommended Relational Schema
- \`workspaces(id, slug, name, created_at)\`
- \`incidents(id, workspace_id, title, severity, status, sla_deadline, resolved_at)\`
- \`incident_updates(id, incident_id, author_id, body, created_at)\`

### Key REST Contracts
- \`POST /api/incidents\` — validates severity enum & calculates initial \`sla_deadline\`.
- \`PATCH /api/incidents/:id/status\` — transitions \`open -> investigating -> resolved\`.`,
    milestones: STANDARD_MILESTONES(
      'Build SLA timer engine and multi-tenant incident state transitions',
      'Deploy Next.js web app on Vercel/Render and verify 200 OK public health'
    ),
    checklist_items: [
      { id: 'chk-1', label: 'Protected API routes validate session tokens and return 401/403' },
      { id: 'chk-2', label: 'Tenant isolation prevents cross-workspace reads/writes' },
      { id: 'chk-3', label: 'All API inputs validated strictly before database writes' },
      { id: 'chk-4', label: 'README documents schema, env vars, and local setup' },
      { id: 'chk-5', label: '.gitignore prevents .env or build artifacts from being committed' },
      { id: 'chk-6', label: 'Live deployment returns HTTP 200 and renders cleanly' },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    slug: 'distributed-rate-limiter-job-queue',
    title: 'Distributed Rate Limiter & Webhook Delivery Service',
    target_role: 'SDE-1 (Product / Core)',
    difficulty: 'Advanced',
    estimated_hours: 30,
    requires_live_url: true,
    tech_stack: ['TypeScript', 'Node.js', 'Redis', 'PostgreSQL', 'Docker'],
    summary:
      'Design a Redis-backed token-bucket rate limiter paired with an idempotent async webhook delivery worker and dead-letter retry queue.',
    requirements_md:
      'Provide a deployed OpenAPI / web dashboard demo proving rate limits and retry backoffs under burst traffic.',
    specs_md: `### Core User Stories (MVP vs Stretch)
- **MVP:** Register webhook endpoints, enforce per-API-key sliding-window limits, enqueue events, retry failed deliveries with exponential backoff.
- **Stretch:** Dead-letter inspector UI with manual 1-click replay.

### Key Endpoints
- \`POST /api/events\` — returns \`202 Accepted\` or \`429 Too Many Requests\` with \`Retry-After\`.
- \`GET /api/deliveries\` — returns delivery attempts, latency, and dead-letter status.`,
    milestones: STANDARD_MILESTONES(
      'Implement atomic Redis rate-limiter + exponential backoff retry loop',
      'Expose interactive Swagger/web dashboard at a public URL'
    ),
    checklist_items: [
      { id: 'chk-1', label: 'Rate limiter handles concurrent bursts atomically without race conditions' },
      { id: 'chk-2', label: 'Idempotency keys prevent duplicate event processing' },
      { id: 'chk-3', label: 'Failed webhooks exhaust retries cleanly into dead-letter storage' },
      { id: 'chk-4', label: 'Load test script & p95 latency numbers documented in README' },
      { id: 'chk-5', label: 'Clean .env.example & Docker Compose startup verified' },
      { id: 'chk-6', label: 'Public Swagger/demo URL returns HTTP 200 OK' },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    slug: 'spring-boot-inventory-reservation-api',
    title: 'Transactional Order & Inventory Reservation API (Swagger UI)',
    target_role: 'Java Backend',
    difficulty: 'Intermediate',
    estimated_hours: 28,
    requires_live_url: true,
    tech_stack: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Swagger / OpenAPI', 'Docker'],
    summary:
      'Build a concurrency-safe inventory reservation engine handling flash-sale stock locks, idempotent checkouts, and an interactive public Swagger UI.',
    requirements_md:
      'Deploy Spring Boot service with `/swagger-ui.html` enabled and optimistic/pessimistic locking tests.',
    specs_md: `### Core User Stories (MVP vs Stretch)
- **MVP:** Create SKUs, reserve stock with TTL expiry, confirm or release orders safely under concurrent requests.
- **Stretch:** Scheduled background reaper releasing expired reservations cleanly.

### Key Endpoints
- \`POST /api/reservations\` — uses parameterized JPA/SQL locking to prevent overselling.
- \`GET /swagger-ui.html\` — interactive OpenAPI documentation.`,
    milestones: STANDARD_MILESTONES(
      'Implement pessimistic/optimistic inventory locking and order state machine',
      'Deploy Spring Boot container on Render/Railway with Swagger UI publicly reachable'
    ),
    checklist_items: [
      { id: 'chk-1', label: 'Database transactions prevent negative stock under parallel checkouts' },
      { id: 'chk-2', label: 'Global @ControllerAdvice returns structured JSON error payloads' },
      { id: 'chk-3', label: 'All SQL queries use parameterized JPA / JDBC bindings' },
      { id: 'chk-4', label: 'Unit + integration tests cover double-checkout race cases' },
      { id: 'chk-5', label: 'README explains locking trade-offs and curl examples' },
      { id: 'chk-6', label: 'Public Swagger UI URL loads cleanly with HTTP 200' },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000104',
    slug: 'rag-resume-jd-evaluator-service',
    title: 'ATS Resume Gap Analyzer & RAG Q&A Service',
    target_role: 'Python & GenAI',
    difficulty: 'Intermediate',
    estimated_hours: 25,
    requires_live_url: true,
    tech_stack: ['Python 3.12', 'FastAPI', 'Pydantic', 'Streamlit / Swagger'],
    summary:
      'Create a FastAPI service paired with a lightweight Streamlit or Swagger UI that scores candidate resumes against target SDE-1 job descriptions.',
    requirements_md:
      'Deploy FastAPI + interactive Streamlit/Swagger demo URL with structured JSON validation.',
    specs_md: `### Core User Stories (MVP vs Stretch)
- **MVP:** Upload resume text/PDF + job description -> extract missing skills, compute match score, generate cited bullet improvements.
- **Stretch:** Vector-backed Q&A over uploaded technical project docs with source citations.

### Key Endpoints
- \`POST /api/analyze\` — validates Pydantic input & returns deterministic match breakdown.`,
    milestones: STANDARD_MILESTONES(
      'Implement deterministic keyword + semantic scoring pipeline with Pydantic schemas',
      'Deploy FastAPI Swagger docs or Streamlit frontend publicly'
    ),
    checklist_items: [
      { id: 'chk-1', label: 'Pydantic schemas enforce strict input validation and file size limits' },
      { id: 'chk-2', label: 'Prompt/API secrets read strictly from env vars (no hardcoded keys)' },
      { id: 'chk-3', label: 'Evaluation script tests 10+ sample resumes for scoring consistency' },
      { id: 'chk-4', label: 'Structured error handling for malformed PDFs or LLM timeouts' },
      { id: 'chk-5', label: 'README includes sample JSON request/response payloads' },
      { id: 'chk-6', label: 'Public FastAPI /docs or Streamlit URL responds with 200 OK' },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000105',
    slug: 'ci-cd-docker-observability-blueprint',
    title: 'Zero-Downtime CI/CD & Container Observability Stack',
    target_role: 'Cloud & DevOps',
    difficulty: 'Advanced',
    estimated_hours: 26,
    requires_live_url: false,
    tech_stack: ['Docker', 'GitHub Actions', 'Nginx', 'Prometheus', 'Linux'],
    summary:
      'Containerize a multi-service web API with automated GitHub Actions build/test pipelines, reverse-proxy TLS config, and health metrics.',
    requirements_md:
      'Multi-stage Dockerfiles, GitHub Actions workflow YAML, and reproducible local Prometheus + Grafana compose stack.',
    specs_md: `### Core Deliverables
- Multi-stage non-root Dockerfiles shrinking image size by >= 50%.
- GitHub Actions CI running lint, unit tests, and vulnerability scan on every PR.
- Health-check probe + Prometheus \`/metrics\` endpoint documentation.`,
    milestones: STANDARD_MILESTONES(
      'Author multi-stage Dockerfiles, Nginx config, and GitHub Actions CI pipeline',
      'Verify full stack spins up cleanly from fresh clone via docker compose up'
    ),
    checklist_items: [
      { id: 'chk-1', label: 'Containers run as non-root users with pinned base image digests/tags' },
      { id: 'chk-2', label: 'GitHub Actions pipeline runs automated tests on pull requests' },
      { id: 'chk-3', label: 'Healthcheck and readiness endpoints verified in Compose' },
      { id: 'chk-4', label: 'No credentials or private keys committed in workflow or compose files' },
      { id: 'chk-5', label: 'README includes architecture diagram and runbook commands' },
      { id: 'chk-6', label: '.env.example lists all required infrastructure variables' },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000106',
    slug: 'ecommerce-cohort-etl-bi-dashboard',
    title: 'E-Commerce Funnel & Cohort Retention Analytics',
    target_role: 'Data Analyst',
    difficulty: 'Intermediate',
    estimated_hours: 22,
    requires_live_url: true,
    tech_stack: ['Python', 'SQL', 'Pandas', 'Tableau / Power BI Public'],
    summary:
      'Build a reproducible SQL + Python ETL pipeline cleaning 100k+ order rows and publish a shareable Tableau/Power BI Public retention dashboard.',
    requirements_md:
      'Public GitHub repo with documented SQL queries/notebooks + shareable BI dashboard link.',
    specs_md: `### Core Deliverables
- Data cleaning pipeline handling nulls, duplicate transactions, and currency normalization.
- Cohort retention SQL queries (Month 0 to Month 6) & RFM customer segmentation.
- Interactive public dashboard visualizing churn and AOV trends.`,
    milestones: STANDARD_MILESTONES(
      'Write reproducible Python/SQL ETL transformations and cohort retention views',
      'Publish interactive Tableau Public / Power BI report URL'
    ),
    checklist_items: [
      { id: 'chk-1', label: 'ETL pipeline handles missing timestamps and duplicate order IDs cleanly' },
      { id: 'chk-2', label: 'SQL cohort queries use CTEs and window functions cleanly' },
      { id: 'chk-3', label: 'Notebooks/scripts execute top-to-bottom without hardcoded local paths' },
      { id: 'chk-4', label: 'README summarizes top 3 business recommendations from data' },
      { id: 'chk-5', label: 'Repository includes .gitignore for large raw CSV datasets' },
      { id: 'chk-6', label: 'Public dashboard link opens cleanly without authentication blockers' },
    ],
  },
];

export const DEFAULT_JOB_LISTINGS: JobListingItem[] = [
  {
    id: '00000000-0000-4000-8000-000000000201',
    company_name: 'Razorpay',
    role_title: 'SDE-1 (Backend & Payments Core)',
    required_stack: ['Java', 'Go', 'PostgreSQL', 'Redis', 'DSA'],
    ctc_lpa_range: '18 – 24 LPA',
    location: 'Bengaluru (Hybrid)',
    apply_url: 'https://razorpay.com/jobs/',
    min_completion_pct: 75,
    deadline: '2027-01-31',
  },
  {
    id: '00000000-0000-4000-8000-000000000202',
    company_name: 'Flipkart',
    role_title: 'Software Development Engineer 1',
    required_stack: ['C++', 'Java', 'Distributed Systems', 'Algorithms'],
    ctc_lpa_range: '20 – 26 LPA',
    location: 'Bengaluru',
    apply_url: 'https://www.flipkartcareers.com/',
    min_completion_pct: 75,
    deadline: '2027-02-15',
  },
  {
    id: '00000000-0000-4000-8000-000000000203',
    company_name: 'Zoho',
    role_title: 'Member Technical Staff (Product Engineering)',
    required_stack: ['Java', 'Python', 'SQL', 'Problem Solving'],
    ctc_lpa_range: '8 – 12 LPA',
    location: 'Chennai',
    apply_url: 'https://www.zoho.com/careers/',
    min_completion_pct: 40,
    deadline: '2027-02-28',
  },
  {
    id: '00000000-0000-4000-8000-000000000204',
    company_name: 'Postman',
    role_title: 'Full-Stack Software Engineer (Campus / Fresher)',
    required_stack: ['TypeScript', 'React', 'Node.js', 'REST APIs'],
    ctc_lpa_range: '18 – 22 LPA',
    location: 'Bengaluru / Remote',
    apply_url: 'https://www.postman.com/company/careers/',
    min_completion_pct: 60,
    deadline: '2027-03-10',
  },
  {
    id: '00000000-0000-4000-8000-000000000205',
    company_name: 'Swiggy',
    role_title: 'Associate SDE (Platform Engineering)',
    required_stack: ['Python', 'Java', 'Kafka', 'Algorithms'],
    ctc_lpa_range: '16 – 21 LPA',
    location: 'Bengaluru',
    apply_url: 'https://careers.swiggy.com/',
    min_completion_pct: 75,
    deadline: '2027-03-20',
  },
];
