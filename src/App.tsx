/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ChatWorkspace } from './modules/aiverse/components/ChatWorkspace';
import { DashboardView } from './modules/aiverse/components/DashboardView';
import { IntegrationView } from './modules/aiverse/components/IntegrationView';
import { ModelHubView } from './modules/aiverse/components/ModelHubView';
import { PromptLibraryView } from './modules/aiverse/components/PromptLibraryView';
import { Sidebar } from './modules/aiverse/components/Sidebar';
import { TopBar } from './modules/aiverse/components/TopBar';
import { AI_MODELS, getModelById } from './modules/aiverse/config/models';
import { getWorkspaceMode } from './modules/aiverse/config/navigation';
import { ErrorBoundary } from './modules/aiverse/firebase/ErrorBoundary';
import {
  FirebaseProvider,
  useFirebaseAuth,
} from './modules/aiverse/firebase/FirebaseProvider';
import {
  appendMessagesToConversation,
  createConversationWithMessages,
  deleteConversationWithMessages,
  ensureUserProfile,
  listConversationMessages,
  listUserConversations,
  updatePreferredModel,
} from './modules/aiverse/firebase/repository';
import type {
  AiverseMessage,
  AiverseView,
  ConversationThread,
  FileAttachment,
  PromptTemplate,
  WorkspaceModeId,
} from './modules/aiverse/types';
import { deriveThreadTitle } from './modules/aiverse/utils/format';

function AiverseShell() {
  const { user, authReady, authError, signingIn, signInWithGoogle, signOutUser, clearAuthError } =
    useFirebaseAuth();

  const [activeView, setActiveView] = useState<AiverseView>('workspace');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [threads, setThreads] = useState<ConversationThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [loadingThreads, setLoadingThreads] = useState(false);
  const [storageBanner, setStorageBanner] = useState<string | null>(null);

  // Composer state
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState<WorkspaceModeId>('chat');
  const [modelId, setModelId] = useState<string>(AI_MODELS[0].id);
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);

  const uid = user?.uid ?? null;
  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;

  // Load user profile and saved conversations once Firebase Auth is ready
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setThreads([]);
      setActiveThreadId(null);
      setLoadingThreads(false);
      return;
    }

    let cancelled = false;
    setLoadingThreads(true);
    setStorageBanner(null);

    (async () => {
      try {
        const profile = await ensureUserProfile(user, AI_MODELS[0].id);
        const saved = await listUserConversations(user.uid);
        if (!cancelled) {
          setModelId(profile.preferredModelId);
          setThreads(saved);
        }
      } catch (error) {
        if (!cancelled) {
          const raw = error instanceof Error ? error.message : String(error);
          setStorageBanner(
            raw.includes('Quota exceeded')
              ? 'Firestore daily free-tier quota exceeded. Quota resets at midnight Pacific.'
              : 'Unable to load saved conversations right now. Check console details.'
          );
        }
      } finally {
        if (!cancelled) setLoadingThreads(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleNewConversation = () => {
    setActiveThreadId(null);
    setDraft('');
    setAttachments([]);
    setActiveView('workspace');
  };

  const handleLaunchMode = (nextMode: WorkspaceModeId) => {
    const modeConfig = getWorkspaceMode(nextMode);
    setMode(nextMode);
    setModelId(modeConfig.suggestedModelId);
    setActiveThreadId(null);
    setActiveView('workspace');
  };

  const handleSelectModel = (nextModelId: string) => {
    setModelId(nextModelId);
    if (uid) {
      void updatePreferredModel(uid, nextModelId).catch(() => {
        setStorageBanner('Could not save your preferred model selection.');
      });
    }
  };

  const handleUseTemplate = (template: PromptTemplate) => {
    const modeConfig = getWorkspaceMode(template.mode);
    setMode(template.mode);
    setModelId(modeConfig.suggestedModelId);
    setDraft(template.prompt);
    setActiveThreadId(null);
    setActiveView('workspace');
  };

  const handleAddAttachments = (files: FileAttachment[]) => {
    setAttachments((prev) => [...prev, ...files].slice(0, 5));
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSelectThread = async (threadId: string) => {
    const target = threads.find((t) => t.id === threadId);
    if (!target) return;
    setActiveThreadId(threadId);
    setMode(target.mode);
    setModelId(target.modelId);
    setActiveView('workspace');

    if (uid && target.storageScope === 'cloud' && target.messages.length === 0) {
      try {
        const messages = await listConversationMessages(uid, threadId);
        setThreads((prev) =>
          prev.map((item) => (item.id === threadId ? { ...item, messages } : item))
        );
      } catch {
        setStorageBanner('Unable to load messages for this conversation.');
      }
    }
  };

  const handleDeleteThread = (threadId: string) => {
    const target = threads.find((t) => t.id === threadId);
    setThreads((prev) => prev.filter((t) => t.id !== threadId));
    if (activeThreadId === threadId) {
      setActiveThreadId(null);
    }

    if (uid && target?.storageScope === 'cloud') {
      void deleteConversationWithMessages(uid, threadId).catch(() => {
        setStorageBanner('Unable to delete conversation from Firestore.');
      });
    }
  };

  const handleSubmitDraft = async () => {
    const content = draft.trim();
    if (!content && attachments.length === 0) return;

    const now = new Date().toISOString();
    const selectedModel = getModelById(modelId);
    const stamp = Date.now();

    const userMessage: AiverseMessage = {
      id: `msg-${stamp}-u`,
      role: 'user',
      content,
      createdAt: now,
      mode,
      modelId,
      attachments: attachments.length > 0 ? [...attachments] : undefined,
    };

    const phaseNotice: AiverseMessage = {
      id: `msg-${stamp}-n`,
      role: 'system_notice',
      content: uid
        ? `Saved securely to Firestore for ${selectedModel.displayName} (${selectedModel.providerName}). Live AI responses connect in Phase 2 through a secure server-side API route using ${selectedModel.requiresEnvKey}.`
        : `Prompt staged locally in this session for ${selectedModel.displayName} (${selectedModel.providerName}). Sign in with Google to persist conversations to Firestore; live AI responses connect in Phase 2.`,
      createdAt: now,
      mode,
      modelId,
    };

    setDraft('');
    setAttachments([]);
    setStorageBanner(null);

    if (activeThreadId) {
      const existingThread = threads.find((t) => t.id === activeThreadId);
      const nextMessages = [...(existingThread?.messages ?? []), userMessage, phaseNotice];
      const nextCount = Math.max(
        (existingThread?.messageCount ?? existingThread?.messages.length ?? 0) + 2,
        nextMessages.length
      );

      setThreads((prev) =>
        prev.map((thread) =>
          thread.id === activeThreadId
            ? {
                ...thread,
                mode,
                modelId,
                updatedAt: now,
                messages: nextMessages,
                messageCount: nextCount,
              }
            : thread
        )
      );

      if (uid && existingThread?.storageScope === 'cloud') {
        try {
          await appendMessagesToConversation(
            uid,
            activeThreadId,
            mode,
            modelId,
            nextCount,
            [userMessage, phaseNotice]
          );
        } catch {
          setStorageBanner('Failed to save latest messages to Firestore.');
        }
      }
    } else {
      const titleSource = content || attachments[0]?.name || 'Attached file draft';
      const newThread: ConversationThread = {
        id: `thread-${stamp}`,
        title: deriveThreadTitle(titleSource),
        mode,
        modelId,
        createdAt: now,
        updatedAt: now,
        messages: [userMessage, phaseNotice],
        storageScope: uid ? 'cloud' : 'session_only',
        messageCount: 2,
      };
      setThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(newThread.id);

      if (uid) {
        try {
          await createConversationWithMessages(uid, newThread);
        } catch {
          setStorageBanner('Failed to save new conversation to Firestore.');
        }
      }
    }
  };

  const activeError = authError || storageBanner;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#060A13] text-[#F8FAFC]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => void handleSelectThread(id)}
        onDeleteThread={handleDeleteThread}
        onNewConversation={handleNewConversation}
        authReady={authReady}
        userDisplayName={user?.displayName ?? null}
        userEmail={user?.email ?? null}
        userPhotoURL={user?.photoURL ?? null}
        signingIn={signingIn}
        onSignIn={() => void signInWithGoogle()}
        onSignOut={() => void signOutUser()}
        loadingThreads={loadingThreads}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNewConversation={handleNewConversation}
        />

        {activeError && (
          <div className="flex items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-950/35 px-4 py-2 text-xs text-amber-200 lg:px-6">
            <span>{activeError}</span>
            <button
              type="button"
              onClick={() => {
                clearAuthError();
                setStorageBanner(null);
              }}
              className="rounded p-1 text-amber-300 hover:bg-amber-900/50 cursor-pointer"
              aria-label="Dismiss message"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <main className="min-w-0 flex-1 overflow-y-auto">
          {activeView === 'workspace' && (
            <ChatWorkspace
              activeThread={activeThread}
              draft={draft}
              onDraftChange={setDraft}
              mode={mode}
              onModeChange={setMode}
              modelId={modelId}
              onModelChange={handleSelectModel}
              attachments={attachments}
              onAddAttachments={handleAddAttachments}
              onRemoveAttachment={handleRemoveAttachment}
              onSubmitDraft={() => void handleSubmitDraft()}
              onSelectTemplate={handleUseTemplate}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              onLaunchMode={handleLaunchMode}
              onUseTemplate={handleUseTemplate}
              onNavigate={setActiveView}
              sessionDraftCount={threads.length}
            />
          )}

          {activeView === 'models' && (
            <ModelHubView
              selectedModelId={modelId}
              onSelectModel={handleSelectModel}
              onOpenWorkspace={() => setActiveView('workspace')}
            />
          )}

          {activeView === 'templates' && (
            <PromptLibraryView onUseTemplate={handleUseTemplate} />
          )}

          {activeView === 'integration' && <IntegrationView />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <AiverseShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
