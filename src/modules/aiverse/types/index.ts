export type AiverseView =
  | 'workspace'
  | 'dashboard'
  | 'models'
  | 'templates'
  | 'integration';

export type WorkspaceModeId = 'chat' | 'code' | 'debug' | 'brainstorm';

export type ProviderAvailability = 'planned_phase_2' | 'extensible_slot';

export interface WorkspaceMode {
  id: WorkspaceModeId;
  label: string;
  shortLabel: string;
  description: string;
  placeholder: string;
  suggestedModelId: string;
}

export interface AIModelConfig {
  id: string;
  providerId: string;
  providerName: string;
  displayName: string;
  summary: string;
  contextLabel: string;
  capabilities: string[];
  tierNote: string;
  availability: ProviderAvailability;
  requiresEnvKey: string;
  plannedPhase: string;
  recommendedFor: WorkspaceModeId[];
}

export interface FileAttachment {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  extension: string;
  previewText?: string;
}

export type MessageRole = 'user' | 'system_notice';

export interface AiverseMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  mode: WorkspaceModeId;
  modelId: string;
  attachments?: FileAttachment[];
}

export interface ConversationThread {
  id: string;
  title: string;
  mode: WorkspaceModeId;
  modelId: string;
  createdAt: string;
  updatedAt: string;
  messages: AiverseMessage[];
  storageScope: 'session_only' | 'cloud';
  messageCount?: number;
}

export interface PromptTemplate {
  id: string;
  title: string;
  mode: WorkspaceModeId;
  summary: string;
  prompt: string;
  useCase: string;
}

export interface RoadmapPhase {
  number: number;
  title: string;
  state: 'active' | 'next' | 'planned';
  stateLabel: string;
  summary: string;
  deliverables: string[];
}

/**
 * Shared profile contract reserved for Phase 4 integration with LAMC NEXORA auth.
 * Values remain null until central authentication is connected.
 */
export interface NexoraUserContext {
  authenticated: boolean;
  userId: string | null;
  displayName: string | null;
  email: string | null;
  role: string | null;
}
