import type { RoleTrackDefinition } from '../types';

export const ROLE_TRACKS: RoleTrackDefinition[] = [
  {
    track_id: 'track-05a-fullstack-ai',
    role_slug: 'fullstack-ai',
    badge: 'Track 05A • Wave 1',
    title: 'Full-Stack Web + Applied AI',
    target_roles: ['Full-Stack SDE-1', 'Product Software Engineer'],
    salary_band: '4-14 LPA',
    core_stack: ['Next.js 16', 'TypeScript', 'Node.js', 'PostgreSQL', 'pgvector', 'Docker'],
    demo_layer_requirement: 'Custom production React / Next.js frontend deployed on Vercel',
    duration_weeks: 8,
    rollout_wave: 1,
    capstone_briefs: [
      {
        brief_id: '05a-rag-kb',
        title: 'Multi-Tenant AI Knowledge Base & SOP Assistant',
        summary:
          'Workspace RBAC with PDF/Markdown ingestion into pgvector, streaming SSE Q&A with source citations, and token telemetry.',
        key_requirements: [
          'JWT/session auth + workspace tenant isolation',
          'pgvector cosine similarity search with chunk metadata',
          'SSE streaming responses citing exact source snippets',
        ],
        demo_expectation: 'Live Vercel Next.js UI + /api/health endpoint',
      },
      {
        brief_id: '05a-sprint-tracker',
        title: 'Smart Placement & Engineering Sprint Tracker',
        summary:
          'Kanban & milestone planner backed by indexed PostgreSQL transactions and AI-generated PR/release summaries.',
        key_requirements: [
          'Zod-validated REST/Route Handler endpoints',
          'Cursor-paginated task filters & role permissions',
          'Docker Compose + GitHub Actions lint/test/build workflow',
        ],
        demo_expectation: 'Live Vercel web app + public GitHub repo',
      },
    ],
  },
  {
    track_id: 'track-05b-java-springboot',
    role_slug: 'java-springboot',
    badge: 'Track 05B • Wave 1',
    title: 'Enterprise Java + Spring Boot',
    target_roles: ['Java Backend Engineer', 'TCS Prime / Infosys SP', 'BFSI GCC SDE'],
    salary_band: '4-12 LPA',
    core_stack: ['Java 21', 'Spring Boot 3', 'Spring Security', 'PostgreSQL', 'Redis', 'Docker'],
    demo_layer_requirement:
      'React starter shell or live interactive Swagger/OpenAPI portal + Postman collection',
    duration_weeks: 8,
    rollout_wave: 1,
    capstone_briefs: [
      {
        brief_id: '05b-wallet-ledger',
        title: 'Double-Entry Digital Wallet & Ledger API',
        summary:
          'ACID wallet transfers using @Transactional, idempotency keys, Redis sliding-window rate limits, and JWT RBAC.',
        key_requirements: [
          'Flyway migrations + optimistic locking on balances',
          'Redis @Cacheable + idempotency key deduplication',
          'Springdoc OpenAPI /swagger-ui.html enabled on public URL',
        ],
        demo_expectation: 'Live Swagger UI portal or connected React starter UI',
      },
      {
        brief_id: '05b-hospital-triage',
        title: 'Hospital Appointment & AI Symptom Triage Engine',
        summary:
          'Doctor/patient RBAC booking engine with Flyway migrations, JUnit/Testcontainers suite, and Spring AI triage endpoint.',
        key_requirements: [
          'Spring Security SecurityFilterChain with JWT',
          'N+1 prevention via JOIN FETCH repository queries',
          'Spring Boot Actuator /actuator/health endpoint',
        ],
        demo_expectation: 'Live OpenAPI docs + React starter shell',
      },
    ],
  },
  {
    track_id: 'track-05c-python-genai',
    role_slug: 'python-genai',
    badge: 'Track 05C • Wave 1',
    title: 'Python Backend & Applied GenAI',
    target_roles: ['Python Backend Engineer', 'Applied AI Engineer'],
    salary_band: '4.5-12+ LPA',
    core_stack: ['Python 3', 'FastAPI', 'SQLAlchemy', 'pgvector', 'LangGraph', 'pytest'],
    demo_layer_requirement: 'Streamlit / Gradio interactive Python UI + FastAPI Swagger /docs',
    duration_weeks: 8,
    rollout_wave: 1,
    capstone_briefs: [
      {
        brief_id: '05c-contract-rag',
        title: 'Enterprise Policy & Contract RAG Auditor',
        summary:
          'Async FastAPI + pgvector hybrid search with Pydantic risk extraction and an interactive Streamlit review workbench.',
        key_requirements: [
          'Async SQLAlchemy + Alembic migrations',
          'HNSW pgvector retrieval with inline clause citations',
          'pytest integration suite + Streamlit web UI',
        ],
        demo_expectation: 'Live Streamlit/Gradio UI + FastAPI /docs',
      },
      {
        brief_id: '05c-ticket-agent',
        title: 'Agentic Support Ticket Triage & Eval Workbench',
        summary:
          'LangGraph multi-step tool-calling router backed by Postgres state and automated retrieval evaluation benchmarks.',
        key_requirements: [
          'Pydantic v2 structured extraction & fallback retries',
          'Background task worker + pytest eval script',
          'Live Gradio/Streamlit workflow UI',
        ],
        demo_expectation: 'Public Gradio/Streamlit URL + GitHub repo',
      },
    ],
  },
  {
    track_id: 'track-05d-cloud-devops',
    role_slug: 'cloud-devops',
    badge: 'Track 05D • Wave 2',
    title: 'Cloud & DevOps Engineering',
    target_roles: ['Cloud Associate', 'DevOps / SRE Engineer'],
    salary_band: '5-12+ LPA',
    core_stack: ['Linux', 'Docker', 'AWS', 'Terraform', 'Kubernetes', 'Prometheus/Grafana'],
    demo_layer_requirement: 'Live Grafana observability dashboard + CI/CD pipeline badge',
    duration_weeks: 8,
    rollout_wave: 2,
    capstone_briefs: [
      {
        brief_id: '05d-zero-downtime',
        title: 'Zero-Downtime 3-Tier SaaS Cloud & Observability Stack',
        summary:
          'Terraform-provisioned AWS VPC/EC2/RDS infrastructure, hardened <150MB Docker containers, GitHub Actions CD, and Grafana alerts.',
        key_requirements: [
          'Multi-stage non-root Dockerfile + healthcheck',
          'Terraform modules with remote state & least-privilege IAM',
          'Public Grafana snapshot/dashboard + green CI/CD workflow',
        ],
        demo_expectation: 'Live Grafana dashboard URL + HTTPS app endpoint',
      },
    ],
  },
  {
    track_id: 'track-05e-data-analytics',
    role_slug: 'data-analytics',
    badge: 'Track 05E • Wave 2',
    title: 'Data Analytics & Python BI',
    target_roles: ['Data Analyst', 'Business / Product Analyst'],
    salary_band: '3.5-9 LPA',
    core_stack: ['Advanced SQL', 'Pandas', 'NumPy', 'SciPy A/B Testing', 'Power BI / Tableau'],
    demo_layer_requirement: 'Interactive Power BI / Tableau dashboard link + PDF case study',
    duration_weeks: 8,
    rollout_wave: 2,
    capstone_briefs: [
      {
        brief_id: '05e-ecommerce-bi',
        title: 'E-Commerce Retention, Funnel & Pricing A/B Suite',
        summary:
          'PostgreSQL cohort queries, automated Pandas RFM cleaning ETL, SciPy A/B ship memo, and executive Power BI dashboard.',
        key_requirements: [
          'Window-function cohort retention & LTV/CAC SQL repo',
          'Reproducible Python ETL + statistical p-value notebook',
          'Interactive Power BI/Tableau executive embed link',
        ],
        demo_expectation: 'Published Power BI/Tableau dashboard link + GitHub repo',
      },
    ],
  },
];

export const ROLE_TRACK_BY_SLUG = new Map(
  ROLE_TRACKS.map((t) => [t.role_slug, t])
);

export const ROLE_TRACK_BY_ID = new Map(
  ROLE_TRACKS.map((t) => [t.track_id, t])
);
