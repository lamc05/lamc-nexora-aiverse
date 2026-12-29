import type { RoadmapPhase } from '../types';

export const AIVERSE_ROADMAP: RoadmapPhase[] = [
  {
    number: 1,
    title: 'Interface, navigation, and chat layout',
    state: 'active',
    stateLabel: 'Current phase',
    summary: 'Modular AIVERSE UI shell, midnight navy design system, dashboard overview, responsive mobile navigation, Markdown/code renderer, and local file attachment tray.',
    deliverables: [
      'Modular src/modules/aiverse directory structure',
      'Collapsible desktop sidebar and mobile slide-over drawer',
      'Workspace chat layout with mode switching and composer',
      'Markdown and fenced code-block renderer with copy controls',
      'Local file metadata attachment preview (client memory only)',
    ],
  },
  {
    number: 2,
    title: 'Secure server-side Gemini integration',
    state: 'next',
    stateLabel: 'Next phase',
    summary: 'Connect the modular provider adapter to an Express server proxy so API keys remain strictly server-side.',
    deliverables: [
      'Express backend route at /api/aiverse/generate',
      'GEMINI_API_KEY loaded from server environment secrets only',
      'Streaming responses with cancellation and error handling',
      'Live Gemini Flash and Pro model selection',
    ],
  },
  {
    number: 3,
    title: 'Conversation management and persistence',
    state: 'planned',
    stateLabel: 'Planned',
    summary: 'Replace session-only memory with persistent conversation history, renaming, search, and safe deletion.',
    deliverables: [
      'Persistent conversation storage and retrieval',
      'History search, pinning, and rename workflows',
      'Draft recovery and file attachment storage strategy',
    ],
  },
  {
    number: 4,
    title: 'LAMC NEXORA auth and profile integration',
    state: 'planned',
    stateLabel: 'Planned',
    summary: 'Bind AIVERSE routes and records to the central LAMC NEXORA authentication and user profile context.',
    deliverables: [
      'Shared NexoraUserContext integration',
      'Access control rules and per-user data isolation',
      'Unified platform navigation hooks',
    ],
  },
  {
    number: 5,
    title: 'Testing, optimization, and GitHub sync',
    state: 'planned',
    stateLabel: 'Planned',
    summary: 'Verify responsiveness, harden security checks, and synchronize reviewed changes into the central LAMC NEXORA repository.',
    deliverables: [
      'End-to-end functional and mobile viewport audit',
      'Secret scan ensuring no .env files are committed',
      'Feature-branch synchronization with LAMC NEXORA repo',
    ],
  },
];

export const EXTERNAL_REQUIREMENTS = [
  {
    item: 'GEMINI_API_KEY',
    scope: 'Server environment secret',
    neededIn: 'Phase 2',
    detail: 'Required for live Gemini text, code, and reasoning requests through the backend proxy.',
  },
  {
    item: 'GitHub Repository Connection',
    scope: 'AI Studio project settings',
    neededIn: 'Phase 5 (or earlier)',
    detail: 'Not connected in this session. Connect the central LAMC NEXORA repository via project settings when ready to sync.',
  },
  {
    item: 'Firebase Firestore & Auth',
    scope: 'Connected (europe-west2)',
    neededIn: 'Active',
    detail: 'Provisioned for Google Sign-In and owner-isolated cloud conversation persistence with hardened security rules.',
  },
];
