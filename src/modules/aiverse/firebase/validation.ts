import type { WorkspaceModeId } from '../types';

/**
 * Validation constants mirrored verbatim from firebase-blueprint.json
 * to keep client sanitization synchronized with firestore.rules.
 */
export const BLUEPRINT_LIMITS = {
  id: {
    minLength: 1,
    maxLength: 128,
    pattern: /^[a-zA-Z0-9_\-]+$/,
  },
  displayName: {
    minLength: 1,
    maxLength: 100,
  },
  email: {
    minLength: 3,
    maxLength: 200,
    pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  },
  photoURL: {
    maxLength: 500,
  },
  conversationTitle: {
    minLength: 1,
    maxLength: 120,
  },
  messageContent: {
    minLength: 0,
    maxLength: 20000,
  },
  messageCount: {
    min: 0,
    max: 10000,
  },
  attachments: {
    maxCount: 5,
    maxNameLength: 255,
  },
} as const;

export const ALLOWED_MODES: readonly WorkspaceModeId[] = [
  'chat',
  'code',
  'debug',
  'brainstorm',
] as const;

export const ALLOWED_MODEL_IDS: readonly string[] = [
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'custom-provider-slot',
] as const;

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, BLUEPRINT_LIMITS.id.maxLength);
  return cleaned || `id-${Date.now()}`;
}

export function sanitizeDisplayName(name: string | null | undefined, email: string): string {
  const fallback = email.split('@')[0] || 'NEXORA User';
  const trimmed = (name ?? '').trim();
  const base = trimmed.length >= BLUEPRINT_LIMITS.displayName.minLength ? trimmed : fallback;
  return base.slice(0, BLUEPRINT_LIMITS.displayName.maxLength);
}

export function sanitizeConversationTitle(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'Untitled draft';
  return trimmed.slice(0, BLUEPRINT_LIMITS.conversationTitle.maxLength);
}

export function sanitizeMessageContent(raw: string): string {
  return raw.slice(0, BLUEPRINT_LIMITS.messageContent.maxLength);
}

export function sanitizeModelId(modelId: string): string {
  return ALLOWED_MODEL_IDS.includes(modelId) ? modelId : ALLOWED_MODEL_IDS[0];
}

export function sanitizeMode(mode: WorkspaceModeId): WorkspaceModeId {
  return ALLOWED_MODES.includes(mode) ? mode : 'chat';
}

export function sanitizeAttachmentNames(names: string[]): string[] {
  return names
    .map((name) => name.trim().slice(0, BLUEPRINT_LIMITS.attachments.maxNameLength))
    .filter((name) => name.length > 0)
    .slice(0, BLUEPRINT_LIMITS.attachments.maxCount);
}
