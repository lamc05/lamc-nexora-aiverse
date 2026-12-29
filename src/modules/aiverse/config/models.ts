import type { AIModelConfig } from '../types';

/**
 * Modular AI model registry.
 * No API calls occur in Phase 1. Entries declare which provider adapter,
 * environment key, and integration phase each slot belongs to.
 */
export const AI_MODELS: AIModelConfig[] = [
  {
    id: 'gemini-2.5-flash',
    providerId: 'google-gemini',
    providerName: 'Google Gemini',
    displayName: 'Gemini Flash Slot',
    summary: 'Fast everyday reasoning for interactive workspace chat, summarization, and structured brainstorming.',
    contextLabel: 'Server proxy ready',
    capabilities: ['General chat', 'Markdown output', 'Drafting', 'Brainstorming'],
    tierNote: 'Free-tier compatible via AI Studio API key',
    availability: 'planned_phase_2',
    requiresEnvKey: 'GEMINI_API_KEY',
    plannedPhase: 'Phase 2',
    recommendedFor: ['chat', 'brainstorm'],
  },
  {
    id: 'gemini-2.5-pro',
    providerId: 'google-gemini',
    providerName: 'Google Gemini',
    displayName: 'Gemini Pro Slot',
    summary: 'Deep analytical reasoning slot designated for multi-file code explanation, refactoring, and root-cause debugging.',
    contextLabel: 'Server proxy ready',
    capabilities: ['Code generation', 'Debugging', 'Architecture review', 'File context'],
    tierNote: 'Requires API key configured on server',
    availability: 'planned_phase_2',
    requiresEnvKey: 'GEMINI_API_KEY',
    plannedPhase: 'Phase 2',
    recommendedFor: ['code', 'debug'],
  },
  {
    id: 'custom-provider-slot',
    providerId: 'nexora-extensible',
    providerName: 'Extensible Provider',
    displayName: 'Custom Adapter Slot',
    summary: 'Interface-compatible adapter slot for connecting additional open-weight or self-hosted providers through the same server boundary.',
    contextLabel: 'Adapter interface only',
    capabilities: ['Open provider contract', 'Zero client secrets', 'Centralized routing'],
    tierNote: 'Optional future extension',
    availability: 'extensible_slot',
    requiresEnvKey: 'PROVIDER_API_KEY',
    plannedPhase: 'Phase 4+',
    recommendedFor: ['chat', 'code'],
  },
];

export function getModelById(modelId: string): AIModelConfig {
  return AI_MODELS.find((m) => m.id === modelId) ?? AI_MODELS[0];
}
