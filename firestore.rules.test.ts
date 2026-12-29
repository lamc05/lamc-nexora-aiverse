/**
 * Security Rules Verification Spec — Dirty Dozen Test Matrix
 * Matches invariants documented in security_spec.md.
 *
 * Run against Firebase Emulator Suite when configured locally:
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  guard: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow field (isAdmin: true) on UserProfile create',
    path: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    guard: 'incoming().keys().hasOnly(...)',
  },
  {
    id: 2,
    name: 'Cross-user PII read on UserProfile',
    path: '/users/userB',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    guard: 'isOwner(userId)',
  },
  {
    id: 3,
    name: 'Unverified email token write attempt',
    path: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    guard: 'isVerifiedUser()',
  },
  {
    id: 4,
    name: 'Owner UID spoofing on Conversation create',
    path: '/users/userA/conversations/c1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    guard: 'data.ownerId == expectedOwnerId && data.ownerId == request.auth.uid',
  },
  {
    id: 5,
    name: 'Path ID poisoning (>128 chars or illegal chars)',
    path: '/users/userA/conversations/$invalid!id',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    guard: 'isValidId(conversationId)',
  },
  {
    id: 6,
    name: 'Orphaned Conversation create without UserProfile parent',
    path: '/users/userA/conversations/c1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    guard: 'exists(/databases/$(database)/documents/users/$(userId))',
  },
  {
    id: 7,
    name: 'Forged client timestamp on Conversation create',
    path: '/users/userA/conversations/c1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    guard: 'incoming().createdAt == request.time',
  },
  {
    id: 8,
    name: 'Immutable field mutation (ownerId / createdAt) on update',
    path: '/users/userA/conversations/c1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    guard: 'incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt',
  },
  {
    id: 9,
    name: 'Value poisoning on whitelisted Conversation title update',
    path: '/users/userA/conversations/c1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    guard: 'isValidConversation(incoming(), userId)',
  },
  {
    id: 10,
    name: 'Oversized Message content (>20,000 chars)',
    path: '/users/userA/conversations/c1/messages/m1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    guard: 'data.content.size() <= 20000',
  },
  {
    id: 11,
    name: 'Unbounded attachmentNames array (>5 entries or non-string element)',
    path: '/users/userA/conversations/c1/messages/m1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    guard: 'isValidAttachmentNames(data.attachmentNames)',
  },
  {
    id: 12,
    name: 'Orphaned Message create or cross-user list query',
    path: '/users/userB/conversations',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    guard: 'existsAfter(...) && isOwner(userId) && existing().ownerId == request.auth.uid',
  },
];
