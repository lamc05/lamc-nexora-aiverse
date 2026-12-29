import type { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type {
  AiverseMessage,
  ConversationThread,
  FileAttachment,
  MessageRole,
  WorkspaceModeId,
} from '../types';
import { OperationType, db, handleFirestoreError } from './client';
import {
  BLUEPRINT_LIMITS,
  sanitizeAttachmentNames,
  sanitizeConversationTitle,
  sanitizeDisplayName,
  sanitizeId,
  sanitizeMessageContent,
  sanitizeMode,
  sanitizeModelId,
} from './validation';

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export async function ensureUserProfile(
  user: User,
  defaultModelId: string
): Promise<{ preferredModelId: string }> {
  const uid = sanitizeId(user.uid);
  const email = (user.email ?? '').trim().slice(0, BLUEPRINT_LIMITS.email.maxLength);
  const userPath = `users/${uid}`;

  if (!email || !BLUEPRINT_LIMITS.email.pattern.test(email)) {
    throw new Error('Verified email address is required for AIVERSE profile storage.');
  }

  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        preferredModelId: sanitizeModelId(
          typeof data.preferredModelId === 'string' ? data.preferredModelId : defaultModelId
        ),
      };
    }

    const payload: Record<string, unknown> = {
      uid,
      displayName: sanitizeDisplayName(user.displayName, email),
      email,
      preferredModelId: sanitizeModelId(defaultModelId),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (user.photoURL && user.photoURL.length <= BLUEPRINT_LIMITS.photoURL.maxLength) {
      payload.photoURL = user.photoURL;
    }

    await setDoc(ref, payload);
    return { preferredModelId: sanitizeModelId(defaultModelId) };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updatePreferredModel(userId: string, modelId: string): Promise<void> {
  const uid = sanitizeId(userId);
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      preferredModelId: sanitizeModelId(modelId),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function listUserConversations(userId: string): Promise<ConversationThread[]> {
  const uid = sanitizeId(userId);
  const convPath = `users/${uid}/conversations`;
  try {
    const q = query(
      collection(db, 'users', uid, 'conversations'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        title: typeof data.title === 'string' ? data.title : 'Untitled draft',
        mode: sanitizeMode(data.mode as WorkspaceModeId),
        modelId: sanitizeModelId(typeof data.modelId === 'string' ? data.modelId : ''),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
        messages: [],
        storageScope: 'cloud',
        messageCount: typeof data.messageCount === 'number' ? data.messageCount : 0,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, convPath);
  }
}

export async function listConversationMessages(
  userId: string,
  conversationId: string
): Promise<AiverseMessage[]> {
  const uid = sanitizeId(userId);
  const cid = sanitizeId(conversationId);
  const msgPath = `users/${uid}/conversations/${cid}/messages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'conversations', cid, 'messages'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(200)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      const attachmentNames = Array.isArray(data.attachmentNames)
        ? data.attachmentNames.filter((n): n is string => typeof n === 'string')
        : [];
      const attachments: FileAttachment[] | undefined =
        attachmentNames.length > 0
          ? attachmentNames.map((name, idx) => ({
              id: `${docSnap.id}-att-${idx}`,
              name,
              sizeBytes: 0,
              mimeType: 'application/octet-stream',
              extension: name.includes('.') ? name.split('.').pop() || 'file' : 'file',
            }))
          : undefined;

      return {
        id: docSnap.id,
        role: (data.role === 'system_notice' ? 'system_notice' : 'user') as MessageRole,
        content: typeof data.content === 'string' ? data.content : '',
        createdAt: toIsoString(data.createdAt),
        mode: sanitizeMode(data.mode as WorkspaceModeId),
        modelId: sanitizeModelId(typeof data.modelId === 'string' ? data.modelId : ''),
        attachments,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, msgPath);
  }
}

export async function createConversationWithMessages(
  userId: string,
  thread: ConversationThread
): Promise<void> {
  const uid = sanitizeId(userId);
  const cid = sanitizeId(thread.id);
  const convRef = doc(db, 'users', uid, 'conversations', cid);

  try {
    const batch = writeBatch(db);
    batch.set(convRef, {
      ownerId: uid,
      title: sanitizeConversationTitle(thread.title),
      mode: sanitizeMode(thread.mode),
      modelId: sanitizeModelId(thread.modelId),
      messageCount: Math.min(thread.messages.length, BLUEPRINT_LIMITS.messageCount.max),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const msg of thread.messages) {
      const mid = sanitizeId(msg.id);
      const attachmentNames = sanitizeAttachmentNames(
        (msg.attachments ?? []).map((file) => file.name)
      );
      batch.set(doc(db, 'users', uid, 'conversations', cid, 'messages', mid), {
        ownerId: uid,
        conversationId: cid,
        role: msg.role,
        content: sanitizeMessageContent(msg.content),
        mode: sanitizeMode(msg.mode),
        modelId: sanitizeModelId(msg.modelId),
        attachmentCount: attachmentNames.length,
        attachmentNames,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/conversations/${cid}`);
  }
}

export async function appendMessagesToConversation(
  userId: string,
  conversationId: string,
  mode: WorkspaceModeId,
  modelId: string,
  newTotalCount: number,
  newMessages: AiverseMessage[]
): Promise<void> {
  const uid = sanitizeId(userId);
  const cid = sanitizeId(conversationId);
  const convRef = doc(db, 'users', uid, 'conversations', cid);

  try {
    const batch = writeBatch(db);
    batch.update(convRef, {
      mode: sanitizeMode(mode),
      modelId: sanitizeModelId(modelId),
      messageCount: Math.min(newTotalCount, BLUEPRINT_LIMITS.messageCount.max),
      updatedAt: serverTimestamp(),
    });

    for (const msg of newMessages) {
      const mid = sanitizeId(msg.id);
      const attachmentNames = sanitizeAttachmentNames(
        (msg.attachments ?? []).map((file) => file.name)
      );
      batch.set(doc(db, 'users', uid, 'conversations', cid, 'messages', mid), {
        ownerId: uid,
        conversationId: cid,
        role: msg.role,
        content: sanitizeMessageContent(msg.content),
        mode: sanitizeMode(msg.mode),
        modelId: sanitizeModelId(msg.modelId),
        attachmentCount: attachmentNames.length,
        attachmentNames,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/conversations/${cid}`);
  }
}

export async function deleteConversationWithMessages(
  userId: string,
  conversationId: string
): Promise<void> {
  const uid = sanitizeId(userId);
  const cid = sanitizeId(conversationId);
  const convPath = `users/${uid}/conversations/${cid}`;

  try {
    const msgQuery = query(
      collection(db, 'users', uid, 'conversations', cid, 'messages'),
      where('ownerId', '==', uid),
      limit(200)
    );
    const msgSnap = await getDocs(msgQuery);
    const batch = writeBatch(db);
    msgSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid, 'conversations', cid));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, convPath);
  }
}
