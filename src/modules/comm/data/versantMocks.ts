import type { VersantMockSet } from '../types.js';

export const VERSANT_MOCK_SETS: VersantMockSet[] = [
  {
    id: 'versant-mock-1',
    title: 'Versant & CEFR Corporate Placement Mock #1',
    subtitle: 'Full 6-Part assessment (Parts A-F) calibrated to Accenture, Deloitte & Cognizant GenC cutoffs (GSE >= 59).',
    estimatedMinutes: 25,
    items: [
      {
        id: 'vm1-a',
        partId: 'part_a_reading',
        promptTitle: 'Part A: Read Aloud (Accuracy & Enunciation)',
        promptText:
          'Automated integration suites verify database constraints before staging containers accept live user traffic.',
        referenceText:
          'Automated integration suites verify database constraints before staging containers accept live user traffic.',
        sampleAnswer:
          'Automated integration suites verify database constraints before staging containers accept live user traffic.',
      },
      {
        id: 'vm1-b',
        partId: 'part_b_repeat',
        promptTitle: 'Part B: Sentence Repetition (Audio Prompt)',
        promptText: 'Listen to the audio sentence and repeat it verbatim without restarting.',
        spokenAudioText:
          'Please confirm the deployment window before Friday afternoon so support engineers can update monitoring alerts.',
        referenceText:
          'Please confirm the deployment window before Friday afternoon so support engineers can update monitoring alerts.',
        sampleAnswer:
          'Please confirm the deployment window before Friday afternoon so support engineers can update monitoring alerts.',
      },
      {
        id: 'vm1-c',
        partId: 'part_c_short_q',
        promptTitle: 'Part C: Short Question',
        promptText: 'Listen carefully and answer concisely in one phrase.',
        spokenAudioText:
          'If a sprint ends on Thursday and QA needs two full days beforehand, on which day does QA begin?',
        referenceText: 'Tuesday',
        sampleAnswer: 'Tuesday',
      },
      {
        id: 'vm1-d',
        partId: 'part_d_builds',
        promptTitle: 'Part D: Sentence Builds',
        promptText:
          'Reorder these spoken fragments into one grammatical sentence: "before merging code" / "automated checks" / "engineers must run".',
        referenceText: 'Engineers must run automated checks before merging code.',
        sampleAnswer: 'Engineers must run automated checks before merging code.',
      },
      {
        id: 'vm1-e',
        partId: 'part_e_retell',
        promptTitle: 'Part E: Story Retelling',
        promptText: 'Listen to the workplace scenario and summarize the key points in 3-4 clear sentences.',
        spokenAudioText:
          'Riya noticed that login requests timed out every morning at nine when batch reports ran. She moved analytics queries to a read replica and added connection pooling. Average login latency dropped from four seconds to two hundred milliseconds.',
        referenceText:
          'Riya resolved morning login timeouts caused by batch reports by shifting analytics to a read replica and adding pooling, reducing latency to 200ms.',
        sampleAnswer:
          'Riya saw login timeouts at 9 AM during batch reporting. She offloaded analytics queries onto a read replica and introduced connection pooling, cutting login latency from four seconds to two hundred milliseconds.',
      },
      {
        id: 'vm1-f',
        partId: 'part_f_writing',
        promptTitle: 'Part F: Timed Corporate Email & Typing Check',
        promptText:
          'Write a crisp 40-80 word workplace email to your team lead explaining why you deferred a UI polish ticket to fix an auth redirect security bug first.',
        sampleAnswer:
          'Hi Team,\n\nI prioritized patching an open-redirect validation gap on the login route ahead of today\'s dashboard spacing update. Route-guard tests now pass with 100% coverage, and the UI polish ticket will be completed by tomorrow noon.\n\nPlease let me know if you need any details before standup.\n\nRegards,\nAarav',
      },
    ],
  },
  {
    id: 'versant-mock-2',
    title: 'Versant & CEFR Fast-Track Check #2',
    subtitle: 'High-signal 6-Part diagnostic focused on crisp pacing (125-150 WPM) and error-free client updates.',
    estimatedMinutes: 20,
    items: [
      {
        id: 'vm2-a',
        partId: 'part_a_reading',
        promptTitle: 'Part A: Read Aloud',
        promptText:
          'Consistent indexing and concise error telemetry simplify root-cause analysis during high-traffic campus drives.',
        referenceText:
          'Consistent indexing and concise error telemetry simplify root-cause analysis during high-traffic campus drives.',
        sampleAnswer:
          'Consistent indexing and concise error telemetry simplify root-cause analysis during high-traffic campus drives.',
      },
      {
        id: 'vm2-b',
        partId: 'part_b_repeat',
        promptTitle: 'Part B: Sentence Repetition',
        promptText: 'Listen once and repeat verbatim.',
        spokenAudioText:
          'Neither the backend service nor the gateway logs reported dropped packets after the configuration update.',
        referenceText:
          'Neither the backend service nor the gateway logs reported dropped packets after the configuration update.',
        sampleAnswer:
          'Neither the backend service nor the gateway logs reported dropped packets after the configuration update.',
      },
      {
        id: 'vm2-c',
        partId: 'part_c_short_q',
        promptTitle: 'Part C: Short Question',
        promptText: 'Answer in 1-3 words.',
        spokenAudioText:
          'Which HTTP status code indicates an authenticated user lacks permission to access an admin route?',
        referenceText: '403 Forbidden',
        sampleAnswer: '403 Forbidden',
      },
      {
        id: 'vm2-d',
        partId: 'part_d_builds',
        promptTitle: 'Part D: Sentence Builds',
        promptText:
          'Reorder these phrases accurately: "despite the tight timeline" / "zero regressions" / "the squad delivered".',
        referenceText: 'The squad delivered zero regressions despite the tight timeline.',
        sampleAnswer: 'The squad delivered zero regressions despite the tight timeline.',
      },
      {
        id: 'vm2-e',
        partId: 'part_e_retell',
        promptTitle: 'Part E: Story Retelling',
        promptText: 'Listen and retell the scenario clearly.',
        spokenAudioText:
          'During a client demo, Kabir discovered that PDF exports failed for names containing special characters. He applied UTF-8 filename sanitization and verified international test cases before the afternoon review.',
        referenceText:
          'Kabir fixed PDF export failures caused by special characters using UTF-8 sanitization and verified edge cases before the review.',
        sampleAnswer:
          'When PDF exports broke on special characters during a demo, Kabir added UTF-8 sanitization and tested edge cases ahead of the afternoon review.',
      },
      {
        id: 'vm2-f',
        partId: 'part_f_writing',
        promptTitle: 'Part F: Timed Stakeholder Email Check',
        promptText:
          'Write a crisp 40-80 word update confirming that database backups are verified and proposing a 30-minute walkthrough at 4 PM.',
        sampleAnswer:
          'Hi Priya,\n\nI have verified our automated PostgreSQL backup snapshots and confirmed restore integrity in staging. Let us schedule a quick 30-minute walkthrough at 4 PM today to finalize production rollout approval.\n\nPlease confirm your availability.\n\nBest regards,\nKiran',
      },
    ],
  },
];

export const VERSANT_MOCK_MAP = new Map(VERSANT_MOCK_SETS.map((m) => [m.id, m]));
