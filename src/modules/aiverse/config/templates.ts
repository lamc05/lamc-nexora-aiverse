import type { PromptTemplate } from '../types';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'tpl-architecture-brief',
    title: 'System architecture outline',
    mode: 'chat',
    useCase: 'Planning',
    summary: 'Break down a new LAMC NEXORA module into folders, data boundaries, and responsibilities.',
    prompt: `Outline a modular TypeScript architecture for a new feature inside LAMC NEXORA.\n\nInclude:\n- Folder layout that stays isolated from unrelated modules\n- Shared type contracts\n- Client vs. server security boundary\n\n\`\`\`ts\nexport interface ModuleContract {\n  id: string;\n  routePrefix: string;\n}\n\`\`\``,
  },
  {
    id: 'tpl-react-component',
    title: 'Reusable component scaffold',
    mode: 'code',
    useCase: 'Code generation',
    summary: 'Draft an accessible React + Tailwind component with explicit TypeScript props and keyboard handling.',
    prompt: `Design a reusable React 19 + TypeScript component with:\n- Strict prop typing\n- Accessible keyboard navigation and focus-visible styling\n- Responsive layout for both mobile Android viewports and desktop screens\n\nKeep dependencies minimal and avoid unnecessary wrappers.`,
  },
  {
    id: 'tpl-api-explanation',
    title: 'Walk through an async handler',
    mode: 'code',
    useCase: 'Code explanation',
    summary: 'Request a line-by-line review of error handling, edge cases, and readability.',
    prompt: `Explain how this handler behaves under network timeout and malformed JSON input, and point out any security risks:\n\n\`\`\`ts\nasync function fetchResource(url: string) {\n  const res = await fetch(url);\n  return res.json();\n}\n\`\`\``,
  },
  {
    id: 'tpl-stack-trace',
    title: 'Isolate a runtime error',
    mode: 'debug',
    useCase: 'Debugging',
    summary: 'Structure a bug report with expected behavior, actual output, and relevant code context.',
    prompt: `Help trace this error without guessing unrelated changes:\n\n- Expected behavior:\n- Actual behavior:\n- Environment: Vite + React + TypeScript\n\n\`\`\`text\nPaste stack trace or compiler error here\n\`\`\``,
  },
  {
    id: 'tpl-state-race',
    title: 'Diagnose async state race',
    mode: 'debug',
    useCase: 'Debugging',
    summary: 'Audit rapid user actions, stale closures, or uncancelled fetch requests.',
    prompt: `Review the following React effect for stale state, race conditions, or missing cleanup:\n\n\`\`\`tsx\nuseEffect(() => {\n  loadConversation(activeId).then(setMessages);\n}, [activeId]);\n\`\`\``,
  },
  {
    id: 'tpl-feature-tradeoffs',
    title: 'Compare implementation options',
    mode: 'brainstorm',
    useCase: 'Brainstorming',
    summary: 'Evaluate two or three technical approaches against free-tier limits, security, and maintainability.',
    prompt: `Compare three practical approaches for persisting AIVERSE conversation history in Phase 3.\n\nEvaluate each option on:\n1. Free-tier sustainability\n2. Multi-device sync readiness for LAMC NEXORA\n3. Implementation complexity and migration safety`,
  },
];
