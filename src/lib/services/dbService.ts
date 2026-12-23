import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import type {
  UserProfile,
  Conversation,
  ChatMessage,
  MemoryItem,
  MemoryCategory,
  CustomAssistant,
  SavedItem,
  SavedItemType,
  UsageLog,
  UsageFeature,
  ModelId,
  VoiceId,
  ThemeMode,
  CitationSource,
} from '../../types/devour';

function safeId(): string {
  const rand = crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '');
  return rand.slice(0, 32);
}

function clamp(str: string, max: number): string {
  return str.slice(0, max);
}

function currentUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('User must be signed in.');
  return uid;
}

// ---------- User Profile ----------
export async function ensureUserProfile(): Promise<UserProfile> {
  const user = auth.currentUser;
  if (!user) throw new Error('User must be signed in.');
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const profile: UserProfile = {
      uid: user.uid,
      email: clamp(user.email || 'user@devour.ai', 254),
      displayName: clamp(user.displayName || user.email?.split('@')[0] || 'Explorer', 100),
      photoURL: clamp(user.photoURL || '', 500),
      role: 'user',
      theme: 'dark',
      language: 'en-US',
      defaultModel: 'gemini-helium',
      defaultVoice: 'Kore',
      personalization: '',
      memoryEnabled: true,
      notificationsEnabled: true,
    };
    await setDoc(ref, {
      ...profile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return profile;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateUserSettings(
  updates: Partial<{
    displayName: string;
    theme: ThemeMode;
    language: string;
    defaultModel: ModelId;
    defaultVoice: VoiceId;
    personalization: string;
    memoryEnabled: boolean;
    notificationsEnabled: boolean;
  }>
): Promise<void> {
  const uid = currentUid();
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.displayName !== undefined) payload.displayName = clamp(updates.displayName.trim() || 'User', 100);
    if (updates.theme !== undefined) payload.theme = updates.theme;
    if (updates.language !== undefined) payload.language = clamp(updates.language, 16);
    if (updates.defaultModel !== undefined) payload.defaultModel = updates.defaultModel;
    if (updates.defaultVoice !== undefined) payload.defaultVoice = updates.defaultVoice;
    if (updates.personalization !== undefined) payload.personalization = clamp(updates.personalization, 2000);
    if (updates.memoryEnabled !== undefined) payload.memoryEnabled = updates.memoryEnabled;
    if (updates.notificationsEnabled !== undefined) payload.notificationsEnabled = updates.notificationsEnabled;
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ---------- Conversations ----------
export async function listConversations(): Promise<Conversation[]> {
  const uid = currentUid();
  const path = 'conversations';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Conversation, 'id'>) }));
  } catch (err) {
    // Fallback without composite index requirement if index is still building
    try {
      const q2 = query(collection(db, path), where('ownerId', '==', uid), limit(60));
      const snap = await getDocs(q2);
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Conversation, 'id'>) }));
      return rows.sort((a, b) => {
        const ta = (a.updatedAt as { seconds?: number } | undefined)?.seconds ?? 0;
        const tb = (b.updatedAt as { seconds?: number } | undefined)?.seconds ?? 0;
        return tb - ta;
      });
    } catch (inner) {
      handleFirestoreError(inner, OperationType.LIST, path);
    }
  }
}

export async function createConversation(input: {
  title: string;
  model: ModelId;
  assistantId?: string;
  assistantName?: string;
  preview?: string;
}): Promise<Conversation> {
  const uid = currentUid();
  const id = safeId();
  const path = `conversations/${id}`;
  const data = {
    ownerId: uid,
    title: clamp(input.title.trim() || 'New conversation', 160),
    model: input.model,
    assistantId: clamp(input.assistantId || '', 128),
    assistantName: clamp(input.assistantName || '', 80),
    archived: false,
    pinned: false,
    messageCount: 0,
    preview: clamp(input.preview || '', 240),
  };
  try {
    await setDoc(doc(db, 'conversations', id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...data };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateConversation(
  id: string,
  updates: Partial<{
    title: string;
    model: ModelId;
    archived: boolean;
    pinned: boolean;
    messageCount: number;
    preview: string;
  }>
): Promise<void> {
  const path = `conversations/${id}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.title !== undefined) payload.title = clamp(updates.title.trim() || 'Untitled', 160);
    if (updates.model !== undefined) payload.model = updates.model;
    if (updates.archived !== undefined) payload.archived = updates.archived;
    if (updates.pinned !== undefined) payload.pinned = updates.pinned;
    if (updates.messageCount !== undefined) payload.messageCount = Math.max(0, Math.min(10000, Math.floor(updates.messageCount)));
    if (updates.preview !== undefined) payload.preview = clamp(updates.preview, 240);
    await updateDoc(doc(db, 'conversations', id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteConversation(id: string): Promise<void> {
  const uid = currentUid();
  const path = `conversations/${id}`;
  try {
    // Delete bounded messages in subcollection first
    const msgQ = query(
      collection(db, 'conversations', id, 'messages'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(msgQ);
    const batch = writeBatch(db);
    for (const d of snap.docs) {
      batch.delete(d.ref);
    }
    batch.delete(doc(db, 'conversations', id));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Messages ----------
export async function listMessages(conversationId: string): Promise<ChatMessage[]> {
  const uid = currentUid();
  const path = `conversations/${conversationId}/messages`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ChatMessage, 'id'>) }));
  } catch (err) {
    try {
      const q2 = query(collection(db, path), where('ownerId', '==', uid), limit(100));
      const snap = await getDocs(q2);
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ChatMessage, 'id'>) }));
      return rows.sort((a, b) => {
        const ta = (a.createdAt as { seconds?: number; nanoseconds?: number } | undefined);
        const tb = (b.createdAt as { seconds?: number; nanoseconds?: number } | undefined);
        const sa = (ta?.seconds ?? 0) * 1e9 + (ta?.nanoseconds ?? 0);
        const sb = (tb?.seconds ?? 0) * 1e9 + (tb?.nanoseconds ?? 0);
        return sa - sb;
      });
    } catch (inner) {
      handleFirestoreError(inner, OperationType.LIST, path);
    }
  }
}

export async function createMessage(input: {
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  model: string;
  sources?: CitationSource[];
  attachmentNames?: string[];
  tokenEstimate?: number;
}): Promise<ChatMessage> {
  const uid = currentUid();
  const id = safeId();
  const path = `conversations/${input.conversationId}/messages/${id}`;
  const cleanSources = (input.sources ?? []).slice(0, 12).map((s) => ({
    url: clamp(s.url, 500),
    title: clamp(s.title || s.url, 140),
  }));
  const cleanAttachments = (input.attachmentNames ?? []).slice(0, 8).map((n) => clamp(n, 160));
  const data = {
    ownerId: uid,
    conversationId: input.conversationId,
    role: input.role,
    content: clamp(input.content, 40000),
    model: clamp(input.model, 80),
    sources: cleanSources,
    attachmentNames: cleanAttachments,
    feedback: 'none' as const,
    tokenEstimate: Math.max(0, Math.min(200000, Math.floor(input.tokenEstimate ?? Math.ceil(input.content.length / 4)))),
  };
  try {
    await setDoc(doc(db, 'conversations', input.conversationId, 'messages', id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...data };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateMessageFeedback(
  conversationId: string,
  messageId: string,
  feedback: 'none' | 'up' | 'down'
): Promise<void> {
  const path = `conversations/${conversationId}/messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'conversations', conversationId, 'messages', messageId), {
      feedback,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateMessageContent(
  conversationId: string,
  messageId: string,
  content: string
): Promise<void> {
  const path = `conversations/${conversationId}/messages/${messageId}`;
  const trimmed = clamp(content, 40000);
  try {
    await updateDoc(doc(db, 'conversations', conversationId, 'messages', messageId), {
      content: trimmed,
      tokenEstimate: Math.max(1, Math.ceil(trimmed.length / 4)),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ---------- Memories ----------
export async function listMemories(): Promise<MemoryItem[]> {
  const uid = currentUid();
  const path = 'memories';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MemoryItem, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createMemory(input: {
  title: string;
  content: string;
  category: MemoryCategory;
}): Promise<MemoryItem> {
  const uid = currentUid();
  const id = safeId();
  const path = `memories/${id}`;
  const data = {
    ownerId: uid,
    title: clamp(input.title.trim(), 120),
    content: clamp(input.content.trim(), 2000),
    category: input.category,
    enabled: true,
  };
  try {
    await setDoc(doc(db, 'memories', id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...data };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateMemory(
  id: string,
  updates: Partial<{ title: string; content: string; category: MemoryCategory; enabled: boolean }>
): Promise<void> {
  const path = `memories/${id}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.title !== undefined) payload.title = clamp(updates.title.trim(), 120);
    if (updates.content !== undefined) payload.content = clamp(updates.content.trim(), 2000);
    if (updates.category !== undefined) payload.category = updates.category;
    if (updates.enabled !== undefined) payload.enabled = updates.enabled;
    await updateDoc(doc(db, 'memories', id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteMemory(id: string): Promise<void> {
  const path = `memories/${id}`;
  try {
    await deleteDoc(doc(db, 'memories', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Custom Assistants ----------
export async function listAssistants(): Promise<CustomAssistant[]> {
  const uid = currentUid();
  const path = 'assistants';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomAssistant, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createAssistant(input: {
  name: string;
  description: string;
  instructions: string;
  model: ModelId;
  webSearchEnabled: boolean;
  memoryEnabled: boolean;
  knowledgeNote: string;
}): Promise<CustomAssistant> {
  const uid = currentUid();
  const id = safeId();
  const path = `assistants/${id}`;
  const data = {
    ownerId: uid,
    name: clamp(input.name.trim(), 80),
    description: clamp(input.description.trim(), 300),
    instructions: clamp(input.instructions.trim(), 8000),
    model: input.model,
    webSearchEnabled: input.webSearchEnabled,
    memoryEnabled: input.memoryEnabled,
    knowledgeNote: clamp(input.knowledgeNote.trim(), 8000),
  };
  try {
    await setDoc(doc(db, 'assistants', id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...data };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateAssistant(
  id: string,
  updates: Partial<{
    name: string;
    description: string;
    instructions: string;
    model: ModelId;
    webSearchEnabled: boolean;
    memoryEnabled: boolean;
    knowledgeNote: string;
  }>
): Promise<void> {
  const path = `assistants/${id}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.name !== undefined) payload.name = clamp(updates.name.trim(), 80);
    if (updates.description !== undefined) payload.description = clamp(updates.description.trim(), 300);
    if (updates.instructions !== undefined) payload.instructions = clamp(updates.instructions.trim(), 8000);
    if (updates.model !== undefined) payload.model = updates.model;
    if (updates.webSearchEnabled !== undefined) payload.webSearchEnabled = updates.webSearchEnabled;
    if (updates.memoryEnabled !== undefined) payload.memoryEnabled = updates.memoryEnabled;
    if (updates.knowledgeNote !== undefined) payload.knowledgeNote = clamp(updates.knowledgeNote.trim(), 8000);
    await updateDoc(doc(db, 'assistants', id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteAssistant(id: string): Promise<void> {
  const path = `assistants/${id}`;
  try {
    await deleteDoc(doc(db, 'assistants', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Saved Library Items ----------
export async function listSavedItems(): Promise<SavedItem[]> {
  const uid = currentUid();
  const path = 'savedItems';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedItem, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createSavedItem(input: {
  itemType: SavedItemType;
  title: string;
  content: string;
  sourceConversationId?: string;
  tags?: string[];
}): Promise<SavedItem> {
  const uid = currentUid();
  const id = safeId();
  const path = `savedItems/${id}`;
  const cleanTags = (input.tags ?? []).slice(0, 8).map((t) => clamp(t.trim(), 32)).filter(Boolean);
  const data = {
    ownerId: uid,
    itemType: input.itemType,
    title: clamp(input.title.trim() || 'Saved note', 160),
    content: clamp(input.content.trim(), 20000),
    sourceConversationId: clamp(input.sourceConversationId || '', 128),
    tags: cleanTags,
  };
  try {
    await setDoc(doc(db, 'savedItems', id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...data };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteSavedItem(id: string): Promise<void> {
  const path = `savedItems/${id}`;
  try {
    await deleteDoc(doc(db, 'savedItems', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Usage Logs ----------
export async function recordUsageLog(input: {
  model: string;
  feature: UsageFeature;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}): Promise<void> {
  const uid = currentUid();
  const id = safeId();
  const path = `usageLogs/${id}`;
  try {
    await setDoc(doc(db, 'usageLogs', id), {
      ownerId: uid,
      model: clamp(input.model, 80),
      feature: input.feature,
      inputTokens: Math.max(0, Math.min(500000, Math.floor(input.inputTokens))),
      outputTokens: Math.max(0, Math.min(500000, Math.floor(input.outputTokens))),
      latencyMs: Math.max(0, Math.min(300000, Math.floor(input.latencyMs))),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    // Non-fatal telemetry log error; preserve structured log
    console.warn('Usage log write skipped:', err instanceof Error ? err.message : err);
  }
}

export async function listUsageLogs(isAdminView = false): Promise<UsageLog[]> {
  const uid = currentUid();
  const path = 'usageLogs';
  try {
    const q = isAdminView
      ? query(collection(db, path), limit(200))
      : query(collection(db, path), where('ownerId', '==', uid), limit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UsageLog, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function exportAllUserData(): Promise<Record<string, unknown>> {
  const uid = currentUid();
  const [conversations, memories, assistants, savedItems, usageLogs] = await Promise.all([
    listConversations(),
    listMemories(),
    listAssistants(),
    listSavedItems(),
    listUsageLogs(false),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    uid,
    conversations,
    memories,
    assistants,
    savedItems,
    usageLogs,
  };
}
