import type { AiverseView, WorkspaceMode } from '../types';

export interface NavItemConfig {
  id: AiverseView;
  label: string;
  breadcrumb: string;
}

export const AIVERSE_NAV_ITEMS: NavItemConfig[] = [
  { id: 'workspace', label: 'Workspace', breadcrumb: 'Workspace' },
  { id: 'dashboard', label: 'Dashboard', breadcrumb: 'Dashboard' },
  { id: 'models', label: 'Model Hub', breadcrumb: 'Model Hub' },
  { id: 'templates', label: 'Prompt Library', breadcrumb: 'Prompt Library' },
  { id: 'integration', label: 'Module Status', breadcrumb: 'Module Status' },
];

export const WORKSPACE_MODES: WorkspaceMode[] = [
  {
    id: 'chat',
    label: 'General Chat',
    shortLabel: 'Chat',
    description: 'Plan architectures, write technical specs, and explore ideas with structured context.',
    placeholder: 'Ask a technical question, paste Markdown, or describe what you are building...',
    suggestedModelId: 'gemini-2.5-flash',
  },
  {
    id: 'code',
    label: 'Code Generation',
    shortLabel: 'Code',
    description: 'Scaffold TypeScript modules, explain unfamiliar functions, and review implementation trade-offs.',
    placeholder: 'Describe the module, component, or API contract to draft or explain...',
    suggestedModelId: 'gemini-2.5-pro',
  },
  {
    id: 'debug',
    label: 'Debugging Assistant',
    shortLabel: 'Debug',
    description: 'Trace stack errors, isolate state bugs, and inspect code snippets alongside log excerpts.',
    placeholder: 'Paste an error message, stack trace, or problematic code block to inspect...',
    suggestedModelId: 'gemini-2.5-pro',
  },
  {
    id: 'brainstorm',
    label: 'Brainstorming',
    shortLabel: 'Brainstorm',
    description: 'Compare product directions, map user flows, and challenge assumptions before writing code.',
    placeholder: 'Share an idea, constraint, or feature goal to map out options...',
    suggestedModelId: 'gemini-2.5-flash',
  },
];

export function getWorkspaceMode(modeId: string): WorkspaceMode {
  return WORKSPACE_MODES.find((m) => m.id === modeId) ?? WORKSPACE_MODES[0];
}
