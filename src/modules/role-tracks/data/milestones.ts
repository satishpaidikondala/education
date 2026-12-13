import type { RoleMilestone } from '../types';

export const ROLE_MILESTONES: RoleMilestone[] = [
  // ===================== TRACK 05A: Full-Stack Web + AI (Weeks 1-8) =====================
  {
    milestone_id: '05a-w1',
    track_id: 'track-05a-fullstack-ai',
    week_number: 1,
    title: 'TypeScript & Next.js App Router Shell',
    milestone_type: 'micro_lab',
    interview_pitch: 'Strict TypeScript contracts prevent frontend/backend payload drift at compile time.',
    architecture_mermaid: 'Browser -> Next.js Server Shell -> Client Interactive Island',
    api_or_schema_spec: { tables: ['ui_workspace_state'] },
    walkthrough_diff: {
      tutorial_clone: 'const data: any = await fetch("/api/items").then(r => r.json());',
      production_ready: 'const parsed = ItemListSchema.parse(await resp.json()); // Fail loudly at boundary',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'Zero explicit `any` types across components' },
      { id: 'c2', label: 'Responsive Server + Client shell deployed' },
    ],
    hints: [
      'Isolate `' + "'use client'" + '` strictly to interactive leaf islands.',
      'Share Zod or TypeScript interfaces in a dedicated contract file.',
      'Deploy preview build early to verify zero hydration warnings.',
    ],
    grill_questions: [
      'When should a component stay a React Server Component vs Client Component?',
      'Why does strict TS catch bugs that prop-types miss?',
      'How do App Router loading.tsx boundaries prevent layout jank?',
      'What triggers hydration mismatches in Next.js?',
      'How do route groups `(student)` vs `(public)` isolate layouts?',
    ],
    company_tags: ['Razorpay', 'Zoho', 'Freshworks'],
  },
  {
    milestone_id: '05a-w2',
    track_id: 'track-05a-fullstack-ai',
    week_number: 2,
    title: 'Zod Forms, Optimistic State & REST Contracts',
    milestone_type: 'micro_lab',
    interview_pitch: 'Validate once with shared Zod schemas so UI forms and API handlers never drift.',
    architecture_mermaid: 'Form -> Zod Client Check -> Optimistic UI -> Route Handler',
    api_or_schema_spec: {
      endpoints: [{ method: 'POST', path: '/api/v1/tasks', auth: 'Bearer/Cookie', summary: 'Create typed task' }],
    },
    walkthrough_diff: {
      tutorial_clone: 'if (!req.body.title) return res.status(400).send("bad");',
      production_ready: 'const body = CreateTaskSchema.safeParse(raw); if (!body.success) return NextResponse.json({ error: body.error.issues[0]?.message }, { status: 400 });',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'Form shows inline validation messages before submit' },
      { id: 'c2', label: 'Structured error JSON envelope returned on 400/500' },
    ],
    hints: [
      'Use `safeParse()` instead of `parse()` in HTTP handlers so errors return HTTP 400.',
      'Roll back optimistic UI mutations inside the `catch` block.',
      'Disable submit button while mutation is in flight.',
    ],
    grill_questions: [
      'Why validate on both client and server?',
      'How does optimistic UI handle server rejection?',
      'What belongs in a consistent REST error envelope?',
      'When do you prefer TanStack Query vs local React state?',
      'How do you prevent double form submissions?',
    ],
    company_tags: ['Postman', 'Swiggy', 'Groww'],
  },
  {
    milestone_id: '05a-w3',
    track_id: 'track-05a-fullstack-ai',
    week_number: 3,
    title: 'Node/Express & PostgreSQL Relational Modeling',
    milestone_type: 'micro_lab',
    interview_pitch: 'Layered services + indexed foreign keys + cursor pagination eliminate O(N) full-table scans.',
    architecture_mermaid: 'Route -> Zod Middleware -> Service -> Indexed Postgres',
    api_or_schema_spec: {
      tables: ['workspaces', 'documents', 'audit_events'],
      endpoints: [{ method: 'GET', path: '/api/v1/documents?cursor=...', auth: 'Session', summary: 'Cursor-paginated list' }],
    },
    walkthrough_diff: {
      tutorial_clone: 'SELECT * FROM documents OFFSET 5000 LIMIT 20;',
      production_ready: 'SELECT id, title, created_at FROM documents WHERE created_at < $1 ORDER BY created_at DESC LIMIT 20;',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'Foreign keys & query columns indexed' },
      { id: 'c2', label: 'Pagination avoids deep OFFSET performance cliffs' },
    ],
    hints: [
      'Never expose raw `SELECT *` queries inside API responses.',
      'Separate HTTP parsing (controller) from SQL/ORM business logic (service).',
      'Return `nextCursor` alongside data rows.',
    ],
    grill_questions: [
      'Why does OFFSET degrade on large tables compared to keyset/cursor pagination?',
      'How do database transactions protect multi-row writes?',
      'What causes an N+1 query inside an ORM?',
      'When should you add a composite index `(workspace_id, created_at)`?',
      'How do parameterized queries stop SQL injection?',
    ],
    company_tags: ['Flipkart', 'Meesho', 'Atlassian'],
  },
  {
    milestone_id: '05a-w4',
    track_id: 'track-05a-fullstack-ai',
    week_number: 4,
    title: 'Authentication, RBAC & Secret Hygiene',
    milestone_type: 'micro_lab',
    interview_pitch: 'Server-verified RBAC + HTTP-only cookies + `.env.example` close XSS and escalation holes.',
    architecture_mermaid: 'Client -> Auth Guard -> JWT/Session Verification -> DB Row Policy',
    api_or_schema_spec: {
      endpoints: [{ method: 'POST', path: '/api/auth/login', auth: 'Public', summary: 'Issue session cookie' }],
    },
    walkthrough_diff: {
      tutorial_clone: 'if (req.body.role === "admin") grantAdmin(); // Client-controlled privilege!',
      production_ready: 'const role = session.app_metadata.role === "admin" ? "admin" : "student";',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'Passwords hashed with bcrypt/argon2 or managed Auth' },
      { id: 'c2', label: 'Zero secrets committed; .env.example updated cleanly' },
    ],
    hints: [
      'Never read authorization roles from client payloads or editable user_metadata.',
      'Add rate limiting on login and password-reset endpoints.',
      'Return 401 when unauthenticated and 403 when role lacks permission.',
    ],
    grill_questions: [
      'HTTP-only cookies vs localStorage for JWT storage?',
      'Difference between 401 Unauthorized and 403 Forbidden?',
      'Why does rotating refresh tokens mitigate token theft?',
      'How do PostgreSQL RLS policies act as defense-in-depth?',
      'How do you prevent open redirects on `?redirectTo=`?',
    ],
    company_tags: ['Cred', 'BrowserStack', 'Paytm'],
  },
  {
    milestone_id: '05a-w5',
    track_id: 'track-05a-fullstack-ai',
    week_number: 5,
    title: 'Applied AI: Structured LLM Outputs & SSE Streaming',
    milestone_type: 'feature_build',
    interview_pitch: 'SSE token streaming drops perceived latency under 400ms while Zod validates JSON outputs.',
    architecture_mermaid: 'UI Stream Reader <- Server SSE <- LLM Structured JSON / Stream',
    api_or_schema_spec: {
      endpoints: [{ method: 'POST', path: '/api/v1/ai/stream', auth: 'Session', summary: 'SSE AI response + usage log' }],
    },
    walkthrough_diff: {
      tutorial_clone: 'const txt = await llm.generate(prompt); res.json({ txt }); // Blocks 12s & unvalidated',
      production_ready: 'const parsed = AiOutputSchema.parse(rawJson); // Plus SSE ReadableStream flush + timeout fallback',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'SSE stream renders incremental chunks in UI' },
      { id: 'c2', label: 'Structured JSON outputs validated + fallback error handled' },
    ],
    hints: [
      'Set `Content-Type: text/event-stream` and flush chunks cleanly.',
      'Wrap untrusted user documents in clear XML delimiters to mitigate prompt injection.',
      'Log token counts and latency per request.',
    ],
    grill_questions: [
      'Why use Server-Sent Events (SSE) instead of WebSockets for LLM streaming?',
      'How do you guarantee structured JSON from a probabilistic LLM?',
      'How do you defend against prompt injection in user PDFs?',
      'What retry/backoff handles HTTP 429 rate limits?',
      'How do you bound AI API costs per student?',
    ],
    company_tags: ['Sarvam AI', 'Krutrim', 'Freshworks'],
  },
  {
    milestone_id: '05a-w6',
    track_id: 'track-05a-fullstack-ai',
    week_number: 6,
    title: 'Production RAG with PostgreSQL pgvector',
    milestone_type: 'feature_build',
    interview_pitch: 'Chunk overlap + tenant metadata filters + pgvector HNSW return grounded answers with citations.',
    architecture_mermaid: 'PDF -> Chunks -> Embeddings -> pgvector HNSW + Tenant Filter -> Cited Answer',
    api_or_schema_spec: { tables: ['doc_chunks(id, tenant_id, embedding vector(1536), source_ref)'] },
    walkthrough_diff: {
      tutorial_clone: 'SELECT * FROM doc_chunks ORDER BY embedding <-> $1 LIMIT 5; -- Leaks across tenants!',
      production_ready: 'SELECT content, source_ref FROM doc_chunks WHERE tenant_id = $1 ORDER BY embedding <=> $2 LIMIT 5;',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'Chunks filtered by user/tenant before similarity sort' },
      { id: 'c2', label: 'Every AI claim renders clickable source citation' },
    ],
    hints: [
      'Chunk text around 500-800 tokens with ~15% overlap so headings stay attached.',
      'Always scope `WHERE tenant_id = $1` before vector nearest-neighbor ranking.',
      'Instruct the model to say "Not covered in uploaded docs" when similarity scores are low.',
    ],
    grill_questions: [
      'Why combine keyword (BM25/tsvector) search with dense vector search?',
      'How does chunk size affect retrieval recall vs context noise?',
      'Difference between cosine distance (`<=>`) and L2 (`<->`)?',
      'How do you evaluate RAG faithfulness automatically?',
      'How does pgvector avoid adding an extra vector DB infra dependency?',
    ],
    company_tags: ['Postman', 'Perplexity India', 'TCS Digital'],
  },
  {
    milestone_id: '05a-w7',
    track_id: 'track-05a-fullstack-ai',
    week_number: 7,
    title: 'Multi-Stage Docker & GitHub Actions CI',
    milestone_type: 'capstone_audit',
    interview_pitch: 'Multi-stage builds keep container images lean while CI blocks failing lint/tests pre-merge.',
    architecture_mermaid: 'Git Push -> GitHub Actions (Typecheck + Test + Build) -> Multi-Stage Docker',
    api_or_schema_spec: {},
    walkthrough_diff: {
      tutorial_clone: 'FROM node:22\nCOPY . .\nRUN npm install\nCMD ["npm", "run", "dev"]',
      production_ready: 'FROM node:22-alpine AS builder ... # Multi-stage slim production image + non-root USER node',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'Dockerfile + docker-compose.yml present in repo root' },
      { id: 'c2', label: '.github/workflows/ci.yml runs lint, tests & build cleanly' },
    ],
    hints: [
      'Copy `package*.json` before source code to maximize Docker layer cache hits.',
      'Run containers as a non-root user (`USER node`).',
      'Pin Node/PostgreSQL image versions cleanly instead of `:latest`.',
    ],
    grill_questions: [
      'How do multi-stage Dockerfiles cut image sizes by 60-80%?',
      'Why put `COPY package*.json` + `npm ci` before `COPY . .`?',
      'Difference between `npm install` and `npm ci` inside CI?',
      'Why run containers as non-root users?',
      'How do Docker Compose healthchecks prevent premature app boot?',
    ],
    company_tags: ['Atlassian', 'Infosys SP', 'Amazon'],
  },
  {
    milestone_id: '05a-w8',
    track_id: 'track-05a-fullstack-ai',
    week_number: 8,
    title: 'Cloud Deployment, README & Capstone Repo Audit',
    milestone_type: 'capstone_audit',
    interview_pitch: 'Live HTTPS URL + architecture README + passing Repo Auditor prove production engineering.',
    architecture_mermaid: 'Vercel Edge UI -> Managed Backend/DB -> /api/health -> Repo Auditor',
    api_or_schema_spec: {
      endpoints: [{ method: 'GET', path: '/api/health', auth: 'Public', summary: 'Readiness probe HTTP 200' }],
    },
    walkthrough_diff: {
      tutorial_clone: '# My App\nRun npm start',
      production_ready: '# Architecture + Mermaid + ER Diagram + Setup + Live Demo + Screenshots + Trade-offs',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'README > 800 chars with architecture & setup' },
      { id: 'c2', label: 'Live URL responds HTTP 200 cleanly' },
    ],
    hints: [
      'Verify `.env` is ignored and `.env.example` lists every required variable.',
      'Confirm `>= 8` non-trivial incremental commits on GitHub.',
      'Test your live URL in an incognito tab before running the Auditor.',
    ],
    grill_questions: [
      'How did you monitor errors and latency in production?',
      'What happens if your Postgres DB hits connection pool limits?',
      'Walk through one bug you caught in staging before shipping.',
      'How would you scale this app 10x from here?',
      'Which single architectural trade-off are you proudest of?',
    ],
    company_tags: ['Razorpay', 'Cred', 'Product SDE-1'],
  },

  // ===================== TRACK 05B: Enterprise Java + Spring Boot (Weeks 1-8) =====================
  ...[
    { w: 1, title: 'Java 21 Records, Streams & Spring Boot Layered Skeleton', type: 'micro_lab' as const, pitch: 'Immutable Java 21 Records + @RestControllerAdvice enforce clean API contracts.' },
    { w: 2, title: 'Spring Data JPA, Flyway & N+1 Prevention', type: 'micro_lab' as const, pitch: 'Flyway versioned schemas + JOIN FETCH eliminate silent N+1 queries.' },
    { w: 3, title: 'Spring Security FilterChain, JWT & Method RBAC', type: 'micro_lab' as const, pitch: 'Stateless JwtAuthFilter + @PreAuthorize isolate student vs admin endpoints.' },
    { w: 4, title: 'Redis Caching (@Cacheable), Async & OpenAPI UI', type: 'micro_lab' as const, pitch: 'Springdoc Swagger UI removes the invisible-backend problem for recruiters.' },
    { w: 5, title: 'JUnit 5, Testcontainers & Spring AI RestClient', type: 'feature_build' as const, pitch: 'Testcontainers tests against real PostgreSQL instead of brittle H2 mocks.' },
    { w: 6, title: 'React Starter Shell / Public Swagger Portal Integration', type: 'feature_build' as const, pitch: 'Configured CORS & Bearer interceptors connect UI directly to Spring APIs.' },
    { w: 7, title: 'Maven Multi-Stage Dockerfile & GitHub Actions CI', type: 'capstone_audit' as const, pitch: 'docker-compose up boots Spring Boot + Postgres + Redis reproducibly.' },
    { w: 8, title: 'Actuator Probes, Cloud Hosting & Capstone Audit', type: 'capstone_audit' as const, pitch: '/actuator/health + verified Swagger/UI URL clears 5-point Repo Auditor.' },
  ].map((m) => ({
    milestone_id: `05b-w${m.w}`,
    track_id: 'track-05b-java-springboot',
    week_number: m.w,
    title: m.title,
    milestone_type: m.type,
    interview_pitch: m.pitch,
    architecture_mermaid: 'Client / Swagger -> SecurityFilterChain -> Controller -> Service -> JPA/Redis -> Postgres',
    api_or_schema_spec: {
      tables: ['ledger_accounts', 'transactions', 'audit_log'],
      endpoints: [
        { method: 'GET', path: '/swagger-ui.html', auth: 'Public', summary: 'Interactive OpenAPI portal' },
        { method: 'GET', path: '/actuator/health', auth: 'Public', summary: 'Spring health readiness' },
      ],
    },
    walkthrough_diff: {
      tutorial_clone: '@Autowired private UserRepo repo; // Field injection + returning Entity directly',
      production_ready: 'private final UserService service; // Constructor injection + immutable Java Record DTO',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'Constructor dependency injection + DTO isolation' },
      { id: 'c2', label: 'Swagger UI / Actuator health verified' },
    ],
    hints: [
      'Prefer constructor injection over `@Autowired` field injection for unit testability.',
      'Use `JOIN FETCH` or `@EntityGraph` on lazy collections to kill N+1 queries.',
      'Expose `/swagger-ui.html` and `/v3/api-docs` cleanly for recruiter inspection.',
    ] as [string, string, string],
    grill_questions: [
      'Why does constructor injection beat `@Autowired` field injection?',
      'How do `@Transactional` rollback rules behave for checked vs runtime exceptions?',
      'How do you prevent N+1 selects in Spring Data JPA?',
      'How does Spring Security `OncePerRequestFilter` validate JWTs?',
      'Why test against PostgreSQL Testcontainers rather than H2?',
    ],
    company_tags: ['TCS Prime', 'Infosys SP', 'JPMorgan GCC'],
  })),

  // ===================== TRACK 05C: Python Backend & Applied GenAI (Weeks 1-8) =====================
  ...[
    { w: 1, title: 'Async FastAPI & Pydantic v2 Contracts', type: 'micro_lab' as const, pitch: 'Pydantic v2 + FastAPI auto-validates I/O and publishes live OpenAPI /docs.' },
    { w: 2, title: 'Async SQLAlchemy 2.0 & Alembic Migrations', type: 'micro_lab' as const, pitch: 'Async connection pooling + Alembic keeps schema evolutions reproducible.' },
    { w: 3, title: 'OAuth2 JWT, BackgroundTasks & pytest Suite', type: 'micro_lab' as const, pitch: 'Async httpx + pytest fixture overrides reach >=80% core coverage.' },
    { w: 4, title: 'Structured LLM Outputs & Exponential Backoff', type: 'micro_lab' as const, pitch: 'Typed Pydantic extraction eliminates brittle regex parsing on LLM replies.' },
    { w: 5, title: 'Hybrid Search RAG with pgvector HNSW', type: 'feature_build' as const, pitch: 'Hybrid semantic + keyword retrieval surfaces exact policy clauses.' },
    { w: 6, title: 'LangGraph Agentic Router & Eval Dataset', type: 'feature_build' as const, pitch: 'Deterministic eval harness measures retrieval hit-rate before shipping.' },
    { w: 7, title: 'Streamlit / Gradio Interactive UI & Docker', type: 'capstone_audit' as const, pitch: 'Lightweight 60-line Streamlit UI lets recruiters test the AI pipeline live.' },
    { w: 8, title: 'Cloud Deployment & Applied AI Capstone Audit', type: 'capstone_audit' as const, pitch: 'Live Streamlit + /docs URL + clean pytest CI passes Repo Auditor.' },
  ].map((m) => ({
    milestone_id: `05c-w${m.w}`,
    track_id: 'track-05c-python-genai',
    week_number: m.w,
    title: m.title,
    milestone_type: m.type,
    interview_pitch: m.pitch,
    architecture_mermaid: 'Streamlit UI -> FastAPI Async -> LangGraph/RAG -> pgvector + Postgres',
    api_or_schema_spec: {
      tables: ['policy_docs', 'policy_chunks', 'eval_runs'],
      endpoints: [
        { method: 'GET', path: '/docs', auth: 'Public', summary: 'FastAPI interactive OpenAPI UI' },
        { method: 'POST', path: '/api/v1/rag/query', auth: 'Bearer', summary: 'Grounded cited response' },
      ],
    },
    walkthrough_diff: {
      tutorial_clone: 'resp = requests.post(llm_url, json=data) # Blocking sync I/O inside async route!',
      production_ready: 'async with httpx.AsyncClient(timeout=10.0) as client: ... # Non-blocking async + Pydantic validation',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'Async endpoints avoid blocking `requests` or `time.sleep`' },
      { id: 'c2', label: 'requirements.txt/pyproject.toml + Streamlit UI + pytest passing' },
    ],
    hints: [
      'Never call synchronous `requests.post` inside `async def` FastAPI routes; use `httpx.AsyncClient`.',
      'Pin dependencies cleanly in `requirements.txt` or `pyproject.toml`.',
      'Mount Streamlit/Gradio calling your deployed FastAPI `/api/v1/...` base URL.',
    ] as [string, string, string],
    grill_questions: [
      'What happens to FastAPI throughput if you use sync blocking I/O inside `async def`?',
      'How does HNSW indexing speed up pgvector nearest-neighbor queries?',
      'How do you prevent LLM hallucination when chunks contain zero relevant answer?',
      'How do you mock LLM calls cleanly inside pytest?',
      'When do you need LangGraph stateful loops vs a single prompt?',
    ],
    company_tags: ['Applied AI Startups', 'Deloitte', 'Cognizant'],
  })),

  // ===================== TRACK 05D: Cloud & DevOps Engineering (Weeks 1-8) =====================
  ...[
    { w: 1, title: 'Hardened Linux, Nginx TLS Reverse Proxy & systemd', type: 'micro_lab' as const, pitch: 'Least-privilege SSH keys + ufw + Nginx HTTPS harden single-node Linux hosts.' },
    { w: 2, title: 'Non-Root Multi-Stage Docker (<150MB) & Compose', type: 'micro_lab' as const, pitch: 'Alpine multi-stage builds + healthchecks slash attack surface and image bloat.' },
    { w: 3, title: 'GitHub Actions Matrix CI/CD & GHCR Push', type: 'micro_lab' as const, pitch: 'Automated build-test-push pipelines make every main commit deployable.' },
    { w: 4, title: 'AWS VPC, IAM Least Privilege, EC2 & RDS Isolation', type: 'micro_lab' as const, pitch: 'Private DB subnets block direct internet access to RDS Postgres.' },
    { w: 5, title: 'Infrastructure as Code with Terraform & Remote State', type: 'feature_build' as const, pitch: 'Declarative `.tf` modules + S3 locking eliminate click-ops drift.' },
    { w: 6, title: 'Kubernetes Deployments, Probes & Rolling Updates', type: 'feature_build' as const, pitch: 'Readiness probes drain old pods cleanly before routing live traffic.' },
    { w: 7, title: 'Prometheus Metrics & Public Grafana Dashboards', type: 'capstone_audit' as const, pitch: 'Live Grafana dashboard tracking p95 latency, 5xx errors & CPU saturation.' },
    { w: 8, title: 'Zero-Downtime Cutover & Cloud Capstone Audit', type: 'capstone_audit' as const, pitch: 'Public Grafana + CI badge + Terraform/Docker repo passes Repo Auditor.' },
  ].map((m) => ({
    milestone_id: `05d-w${m.w}`,
    track_id: 'track-05d-cloud-devops',
    week_number: m.w,
    title: m.title,
    milestone_type: m.type,
    interview_pitch: m.pitch,
    architecture_mermaid: 'GitHub Actions -> GHCR -> Terraform AWS VPC (Nginx/App + Private RDS) -> Prometheus/Grafana',
    api_or_schema_spec: {},
    walkthrough_diff: {
      tutorial_clone: 'Provisioned EC2 + 0.0.0.0/0 SSH + DB port 5432 open via AWS Console clicks',
      production_ready: 'resource "aws_security_group" ... # Private RDS ingress strictly from app SG + Terraform remote state',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'Dockerfile + .github/workflows/*.yml + .tf/k8s manifests present' },
      { id: 'c2', label: 'Live Grafana dashboard or HTTPS health URL verified' },
    ],
    hints: [
      'Never commit `.tfstate` or AWS credentials to Git; use remote S3 state & IAM roles.',
      'Ensure Security Groups restrict port 5432 strictly to the compute subnet/SG.',
      'Add liveness & readiness probes in Kubernetes YAML manifests.',
    ] as [string, string, string],
    grill_questions: [
      'Liveness probe vs Readiness probe difference in Kubernetes?',
      'How do you isolate an RDS database inside an AWS VPC?',
      'What happens if two engineers run `terraform apply` concurrently without state locking?',
      'How do you troubleshoot a CrashLoopBackOff pod?',
      'Blue-green vs rolling deployment trade-offs?',
    ],
    company_tags: ['SRE / DevOps GCCs', 'Accenture', 'Infosys'],
  })),

  // ===================== TRACK 05E: Data Analytics & Python BI (Weeks 1-8) =====================
  ...[
    { w: 1, title: 'Executive KPI Trees & Cohort SQL Queries', type: 'micro_lab' as const, pitch: 'LAG/LEAD & cohort SQL measure retention accurately beyond vanity totals.' },
    { w: 2, title: 'Vectorized Pandas Cleaning & Reproducible ETL', type: 'micro_lab' as const, pitch: 'Vectorized Pandas transforms run 50x faster than row-by-row iterrows().' },
    { w: 3, title: 'Exploratory Data Analysis & Pareto Insights', type: 'micro_lab' as const, pitch: 'Pareto 80/20 & correlation checks isolate real revenue drivers.' },
    { w: 4, title: 'Customer Funnel, Retention & RFM Segmentation', type: 'micro_lab' as const, pitch: 'RFM scoring identifies high-value churn-risk cohorts automatically.' },
    { w: 5, title: 'Statistical A/B Testing & Sample Size Power', type: 'feature_build' as const, pitch: 'Fixed-horizon power + two-proportion z/t-test prevent false-positive peeking.' },
    { w: 6, title: 'Star Schema Modeling & Power BI / Tableau Setup', type: 'feature_build' as const, pitch: 'Clean Fact/Dimension star schemas eliminate ambiguous BI join loops.' },
    { w: 7, title: 'DAX Time-Intelligence & Executive Dashboard UX', type: 'capstone_audit' as const, pitch: 'YTD/MoM% DAX measures + clean drill-down slicers empower leadership decisions.' },
    { w: 8, title: 'Quantified Case-Study Deck & Analytics Audit', type: 'capstone_audit' as const, pitch: 'Published Power BI/Tableau link + SQL/Python repo passes Repo Auditor.' },
  ].map((m) => ({
    milestone_id: `05e-w${m.w}`,
    track_id: 'track-05e-data-analytics',
    week_number: m.w,
    title: m.title,
    milestone_type: m.type,
    interview_pitch: m.pitch,
    architecture_mermaid: 'Raw CSV/DB -> SQL Cohort Queries + Pandas ETL -> Star Schema -> Power BI / Tableau',
    api_or_schema_spec: { tables: ['fact_orders', 'dim_customers', 'dim_date', 'ab_test_assignments'] },
    walkthrough_diff: {
      tutorial_clone: 'for idx, row in df.iterrows(): df.loc[idx, "ltv"] = row["rev"] * 1.18',
      production_ready: 'df["ltv"] = df["rev"].mul(1.18) # Vectorized C-speed Pandas operation',
    },
    acceptance_checklist: [
      { id: 'c1', label: 'SQL + Python/Notebook analytics scripts committed cleanly' },
      { id: 'c2', label: 'Public Power BI / Tableau embed or PDF case study linked' },
    ],
    hints: [
      'Avoid peeking at p-values mid-experiment before hitting calculated sample size.',
      'Separate Fact transaction tables from Dimension lookup tables in Power BI.',
      'Include quantified business recommendations (₹/%) right at the top of README.md.',
    ] as [string, string, string],
    grill_questions: [
      'Why is peeking early at A/B test p-values dangerous?',
      'Star schema vs Snowflake schema in Power BI?',
      'Mean vs Median when reporting order values or salaries?',
      'How do `CALCULATE` filter contexts work in DAX?',
      'Explain one concrete business decision your dashboard enables.',
    ],
    company_tags: ['Deloitte', 'Flipkart Analytics', 'Cognizant'],
  })),
];

export const ROLE_MILESTONE_MAP = new Map(
  ROLE_MILESTONES.map((m) => [m.milestone_id, m])
);
