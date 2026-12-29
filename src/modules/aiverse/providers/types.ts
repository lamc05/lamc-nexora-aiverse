import type { AiverseMessage, FileAttachment, WorkspaceModeId } from '../types';

/**
 * Modular AI provider contract.
 * Phase 1 defines the boundary only — no live API calls or keys live in the browser.
 * Phase 2 will implement a server-proxy adapter (e.g. POST /api/aiverse/generate)
 * keeping GEMINI_API_KEY strictly on the server.
 */
export interface ProviderRequestPayload {
  conversationId: string;
  modelId: string;
  mode: WorkspaceModeId;
  messages: Pick<AiverseMessage, 'role' | 'content'>[];
  attachments?: Pick<FileAttachment, 'name' | 'mimeType' | 'sizeBytes'>[];
  signal?: AbortSignal;
}

export interface ProviderResponseChunk {
  text: string;
  done: boolean;
}

export interface AiverseProviderAdapter {
  readonly id: string;
  readonly name: string;
  readonly endpointPath: string;
  readonly isConfigured: boolean;
  send(payload: ProviderRequestPayload): Promise<ProviderResponseChunk>;
}

/**
 * Phase 1 boundary descriptor documenting the planned backend route contract.
 */
export const PLANNED_API_ROUTES = {
  generate: '/api/aiverse/generate',
  models: '/api/aiverse/models',
  health: '/api/aiverse/status',
} as const;
