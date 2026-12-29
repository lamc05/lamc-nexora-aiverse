# AIVERSE Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: All paths outside explicit user-scoped rules are denied read and write access.
2. **Verified Identity Gate**: Every read and write operation requires an authenticated user with `request.auth.token.email_verified == true`.
3. **PII Isolation**: User profile documents (`users/{userId}`) contain `email` and may only be read, created, or updated by `request.auth.uid == userId`. No blanket `isSignedIn()` reads exist.
4. **Master Source of Truth**: Every `Conversation` (`users/{userId}/conversations/{conversationId}`) requires an existing `users/{userId}` document on create, and `ownerId` must match both `{userId}` and `request.auth.uid`.
5. **Subcollection Atomicity**: Every `Message` (`users/{userId}/conversations/{conversationId}/messages/{messageId}`) requires `existsAfter()` on its parent conversation document during `create` and matches `ownerId` and `conversationId` path wildcards.
6. **Immutability & Temporal Integrity**: `uid`, `ownerId`, `conversationId`, and `createdAt` are immutable after creation. `createdAt` and `updatedAt` must equal `request.time`.
7. **Strict Keys & Bounded Sizes**: Every `create` verifies `hasAll` + `hasOnly`. Every `update` validates the full entity via `isValid[Entity]()` AND restricts changed fields with `affectedKeys().hasOnly(...)`. Every string and list is strictly bounded.
8. **No Self-Assigned Privileges**: Client payloads cannot inject `role`, `isAdmin`, or any shadow field.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on Profile Create**: `{ uid, displayName, email, preferredModelId, createdAt, updatedAt, isAdmin: true }` → **DENY** (`hasOnly`).
2. **Cross-User Profile Read (PII Leak)**: User A requests `GET /users/userB` → **DENY** (`isOwner(userId)`).
3. **Unverified Email Spoofing**: Authenticated user with `email_verified: false` writes `/users/{uid}` → **DENY** (`isVerifiedUser()`).
4. **Owner Spoofing on Conversation Create**: User A writes `/users/userA/conversations/c1` with `ownerId: "userB"` → **DENY** (`ownerId == userId`).
5. **Path ID Poisoning**: Request targets `/users/userA/conversations/` + 200-char ID or invalid characters (`$bad!`) → **DENY** (`isValidId()`).
6. **Orphaned Conversation Create**: User writes conversation before `/users/{uid}` exists → **DENY** (`exists()`).
7. **Client Timestamp Forgery**: Create conversation with `createdAt: Timestamp(2020-01-01)` → **DENY** (`createdAt == request.time`).
8. **Immutable Field Mutation**: Update conversation attempting to modify `ownerId` or `createdAt` → **DENY** (`affectedKeys().hasOnly` + immutability check).
9. **Value Poisoning on Whitelisted Update Field**: Update conversation `title` to 500-char string or boolean `true` → **DENY** (`isValidConversation`).
10. **Oversized Message Content / Denial-of-Wallet**: Create message with `content` length > 20,000 characters → **DENY** (`size() <= 20000`).
11. **Unbounded Attachment Array**: Create message with `attachmentNames` containing 10 entries or non-string first element → **DENY** (`size() <= 5` + type guard).
12. **Orphaned Message / Cross-Conversation List**: Create message without existing parent conversation (`existsAfter`), or User A attempts `LIST /users/userB/conversations` → **DENY**.
