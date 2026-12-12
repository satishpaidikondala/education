import type { CommPrompt } from '../types.js';

export const COMM_PROMPTS: CommPrompt[] = [
  // Week 1
  {
    id: 'comm-p1-01',
    prompt_code: 'comm-w1-intro-01',
    week_number: 1,
    mode: 'unstop',
    framework: 'PREP',
    title: '60-Second Corporate Self-Introduction',
    prompt_text:
      'Introduce yourself for an SDE-1 / Associate Software Engineer interview in 60 seconds: highlight your education, strongest technical stack, one quantified project impact, and target role fit.',
    prep_time_sec: 15,
    min_speak_sec: 45,
    max_speak_sec: 90,
    allow_rerecord: true,
    weak_transcript:
      'Uh myself Aarav, actually I am completing my B.Tech in CSE from XYZ college. Basically I am having good knowledge in Java and React, and I made a food delivery app. Thank you.',
    model_transcript:
      'I am Aarav Sharma, a final-year Computer Science undergraduate specializing in TypeScript, Node.js, and PostgreSQL. Recently, I built a role-based placement tracker that reduced API latency by 40% through indexed queries. I am excited to bring strong backend fundamentals and reliable shipping discipline to your engineering team.',
    key_phrases: ['specializing in', 'reduced', 'fundamentals', 'engineering team'],
    company_tags: ['Accenture', 'Cognizant GenC', 'TCS Digital'],
  },
  {
    id: 'comm-p1-02',
    prompt_code: 'comm-w1-why-tech-02',
    week_number: 1,
    mode: 'unstop',
    framework: 'PREP',
    title: 'Why Software Engineering & Why This Role?',
    prompt_text:
      'Explain in 45-75 seconds what excites you about software engineering and why you chose backend or full-stack development over purely non-technical tracks.',
    prep_time_sec: 15,
    min_speak_sec: 45,
    max_speak_sec: 75,
    allow_rerecord: true,
    weak_transcript:
      'Actually I like coding because software has good scope and high salary package. Like I enjoy solving puzzles so I want to join IT company.',
    model_transcript:
      'What draws me to software engineering is turning ambiguous operational bottlenecks into measurable systems. For instance, automating our college lab attendance workflow eliminated two hours of manual spreadsheet checks weekly. I want to grow in an environment where clean architecture directly improves user reliability.',
    key_phrases: ['turns', 'measurable', 'automated', 'reliability'],
    company_tags: ['Deloitte', 'Capgemini', 'Infosys'],
  },

  // Week 2
  {
    id: 'comm-p2-01',
    prompt_code: 'comm-w2-client-01',
    week_number: 2,
    mode: 'unstop',
    framework: 'DIRECT',
    title: 'Client Deadline Clarification Call',
    prompt_text:
      'Your sprint team discovered a blocking API schema mismatch 48 hours before demo day. Record a concise verbal update proposing two options to your project manager without sounding defensive.',
    prep_time_sec: 15,
    min_speak_sec: 45,
    max_speak_sec: 90,
    allow_rerecord: true,
    weak_transcript:
      'Sir actually we didn\'t knew the backend changed the JSON fields, so please revert back to us and discuss about extending the deadline.',
    model_transcript:
      'Quick status update on Friday\'s demo: we identified a payload mismatch on the analytics endpoint. Option A ships a typed adapter layer tonight to keep Friday\'s demo on track; Option B updates the upstream contract by Monday. Please let me know which trade-off works best for stakeholders.',
    key_phrases: ['identified', 'Option A', 'trade-off', 'stakeholders'],
    company_tags: ['Deloitte', 'Accenture', 'HCLTech'],
  },
  {
    id: 'comm-p2-02',
    prompt_code: 'comm-w2-shadow-02',
    week_number: 2,
    mode: 'unstop',
    framework: 'DIRECT',
    title: 'Production Incident Handoff Brief',
    prompt_text:
      'Summarize a staging outage caused by a missing environment variable, how you verified the fix, and what guardrail prevents recurrence.',
    prep_time_sec: 15,
    min_speak_sec: 45,
    max_speak_sec: 90,
    allow_rerecord: true,
    weak_transcript:
      'Basically the server crashed because someone forgot the env key and like we restarted it and now it is working fine.',
    model_transcript:
      'At 10:15 AM, staging health checks failed due to an omitted OAuth redirect variable in the deployment manifest. I restored the configuration, verified end-to-end login within eight minutes, and added a startup schema check so missing keys fail CI builds rather than runtime containers.',
    key_phrases: ['root cause', 'verified', 'minutes', 'CI'],
    company_tags: ['Cognizant GenC', 'Capgemini', 'TCS Prime'],
  },

  // Week 3
  {
    id: 'comm-p3-01',
    prompt_code: 'comm-w3-proj-01',
    week_number: 3,
    mode: 'unstop',
    framework: 'PREP',
    title: 'Walk Me Through Your Flagship Capstone Project',
    prompt_text:
      'Pitch your strongest engineering project in 60-90 seconds: state the problem, your architectural choice, one hard technical hurdle you overcame, and a measurable outcome.',
    prep_time_sec: 15,
    min_speak_sec: 50,
    max_speak_sec: 100,
    allow_rerecord: true,
    weak_transcript:
      'My project is a placement web app made using React, Node, and database. Users can login and check problems. It is very fast and responsive.',
    model_transcript:
      'I engineered an assessment platform serving timed coding and aptitude evaluations. To prevent client threads from freezing on untrusted code, I isolated execution inside sandboxed workers and added Redis rate limiting. That kept p95 evaluation latency under 900 milliseconds while passing 100% of hidden edge-case checks.',
    key_phrases: ['engineered', 'isolated', 'latency', 'trade-off'],
    company_tags: ['Infosys SP', 'TCS Digital', 'Accenture'],
  },
  {
    id: 'comm-p3-02',
    prompt_code: 'comm-w3-db-02',
    week_number: 3,
    mode: 'unstop',
    framework: 'PREP',
    title: 'Explain a Technical Trade-Off (SQL vs NoSQL or Monolith vs Microservices)',
    prompt_text:
      'Defend why you chose a Modular Monolith with PostgreSQL (or another architecture choice in your resume) over microservices for an early-stage product.',
    prep_time_sec: 15,
    min_speak_sec: 45,
    max_speak_sec: 90,
    allow_rerecord: true,
    weak_transcript:
      'We used SQL because SQL is more better than MongoDB and microservices is very hard to deploy for students.',
    model_transcript:
      'We selected a Modular Monolith backed by PostgreSQL because our user profiles, submissions, and analytics required strict relational consistency. Splitting services early would have introduced distributed debugging overhead without scale benefits, whereas clean internal module boundaries let us extract compute workers independently.',
    key_phrases: ['consistency', 'overhead', 'boundaries', 'scale'],
    company_tags: ['Deloitte', 'HCLTech', 'Infosys DSE'],
  },

  // Week 4
  {
    id: 'comm-p4-01',
    prompt_code: 'comm-w4-star-01',
    week_number: 4,
    mode: 'unstop',
    framework: 'STAR',
    title: 'STAR: Tell Me About a Time You Resolved a Team Conflict',
    prompt_text:
      'Use STAR (Situation 15%, Task 10%, Action 55%, Result 20%) to describe a disagreement with a teammate over design or task ownership and how you aligned constructively.',
    prep_time_sec: 15,
    min_speak_sec: 55,
    max_speak_sec: 110,
    allow_rerecord: true,
    weak_transcript:
      'During hackathon my teammate wanted to use Firebase and I wanted Postgres. We argued a lot and finally teacher told us to use Postgres and we finished.',
    model_transcript:
      'During our final-year capstone, a teammate favored NoSQL while I proposed PostgreSQL for reporting queries. Rather than debating opinions, I set up a quick 20-minute benchmark comparing aggregate join queries across 10,000 rows. Seeing the 4x simpler query plan convinced the team, and we shipped our analytics dashboard two days ahead of review.',
    key_phrases: ['benchmark', 'agreed', 'shipped', 'ahead'],
    company_tags: ['Accenture', 'Deloitte', 'Capgemini'],
  },
  {
    id: 'comm-p4-02',
    prompt_code: 'comm-w4-star-02',
    week_number: 4,
    mode: 'unstop',
    framework: 'STAR',
    title: 'STAR: Tell Me About a Failure or Missed Deadline',
    prompt_text:
      'Describe a genuine mistake you made in a project or contest, how you took ownership, and the concrete process change you adopted afterwards.',
    prep_time_sec: 15,
    min_speak_sec: 50,
    max_speak_sec: 100,
    allow_rerecord: true,
    weak_transcript:
      'Actually once I broke the main branch before submission because I pushed without testing. My team got angry so I reverted it.',
    model_transcript:
      'Two days before a hackathon pitch, I merged an unvalidated auth refactor directly into main, breaking our signup flow. I immediately reverted the commit within five minutes, wrote automated route-guard tests covering every redirect edge case, and added a pre-merge check rule. We delivered an error-free live demo.',
    key_phrases: ['took ownership', 'reverted', 'automated', 'prevented'],
    company_tags: ['Cognizant GenC', 'TCS Digital', 'Infosys'],
  },

  // Week 5
  {
    id: 'comm-p5-01',
    prompt_code: 'comm-w5-gd-01',
    week_number: 5,
    mode: 'unstop',
    framework: 'PREP',
    title: 'Extempore: Will AI Code Assistants Lower Fresher Hiring Bars?',
    prompt_text:
      'Speak for 60 seconds using Point -> Reason -> Example -> Point (PREP) taking a nuanced corporate stance on AI coding tools in entry-level software engineering.',
    prep_time_sec: 15,
    min_speak_sec: 45,
    max_speak_sec: 90,
    allow_rerecord: true,
    weak_transcript:
      'AI is very dangerous for freshers because ChatGPT can write code so companies won\'t hire juniors unless we learn AI.',
    model_transcript:
      'Generative AI raises, rather than removes, expectations for entry-level engineers. While assistants accelerate boilerplate, debugging subtle race conditions or verifying edge-case security still demands strong fundamentals. In my own projects, using typed contracts caught generated payload mismatches early. Ultimately, AI rewards engineers who understand systems deeply.',
    key_phrases: ['Rather than', 'fundamentals', 'Ultimately', 'verify'],
    company_tags: ['Accenture', 'Deloitte', 'HCLTech'],
  },
  {
    id: 'comm-p5-02',
    prompt_code: 'comm-w5-gd-02',
    week_number: 5,
    mode: 'unstop',
    framework: 'PREP',
    title: 'GD Turn-Taking: Remote vs Hybrid Onboarding for Freshers',
    prompt_text:
      'Deliver a constructive 45-60s Group Discussion entry acknowledging a peer\'s point about remote flexibility while arguing for structured hybrid mentorship during the first 6 months.',
    prep_time_sec: 15,
    min_speak_sec: 45,
    max_speak_sec: 75,
    allow_rerecord: true,
    weak_transcript:
      'I disagree with remote work because freshers just sleep at home and cannot learn anything from senior developers.',
    model_transcript:
      'Building on the point about commute savings in remote setups, I believe a hybrid model serves new graduates best during their first six months. Co-located code reviews accelerate domain context and troubleshooting confidence, after which asynchronous flexibility preserves deep focus time.',
    key_phrases: ['Building on', 'serves', 'confidence', 'flexibility'],
    company_tags: ['Capgemini', 'Cognizant GenC', 'TCS NQT'],
  },

  // Week 6
  {
    id: 'comm-p6-01',
    prompt_code: 'comm-w6-versant-read-01',
    week_number: 6,
    mode: 'versant_part_a',
    framework: 'DIRECT',
    title: 'Versant-Style Read Aloud Precision Drill',
    prompt_text:
      'Read this exact sentence smoothly with clear word endings and steady intonation (no pauses > 1.5s, 0 re-records): "Automated schema migrations prevent deployment drift across distributed staging environments."',
    prep_time_sec: 5,
    min_speak_sec: 6,
    max_speak_sec: 20,
    allow_rerecord: false,
    weak_transcript:
      'Automated schema... uh... migration prevent deploy drift across distribute stage environment.',
    model_transcript:
      'Automated schema migrations prevent deployment drift across distributed staging environments.',
    key_phrases: ['Automated', 'migrations', 'deployment', 'environments'],
    company_tags: ['Accenture', 'Deloitte', 'Capgemini'],
  },
  {
    id: 'comm-p6-02',
    prompt_code: 'comm-w6-versant-open-02',
    week_number: 6,
    mode: 'versant_part_f',
    framework: 'PREP',
    title: 'No-Rerecord Corporate Readiness Summary',
    prompt_text:
      'Respond in one continuous take without restarting: "Describe a technical skill you learned independently outside college lectures and how you validated your mastery."',
    prep_time_sec: 10,
    min_speak_sec: 35,
    max_speak_sec: 60,
    allow_rerecord: false,
    weak_transcript:
      'Uh I learned Docker from YouTube and basically I put one app inside container and it ran on my laptop.',
    model_transcript:
      'Outside coursework, I taught myself containerization and automated integration testing. I verified my understanding by packaging a multi-service backend locally and adding automated verification checks that run on every commit, cutting manual setup bugs to zero.',
    key_phrases: ['verified', 'packaging', 'automated', 'commit'],
    company_tags: ['Accenture', 'Cognizant GenC', 'HCLTech'],
  },
];

export const COMM_PROMPT_MAP = new Map(COMM_PROMPTS.map((p) => [p.id, p]));
