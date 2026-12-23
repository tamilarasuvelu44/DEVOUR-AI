import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import {
  ensureUserProfile,
  updateUserSettings,
  listConversations,
  createConversation,
  updateConversation,
  deleteConversation,
  listMessages,
  createMessage,
  updateMessageFeedback,
  updateMessageContent,
  listMemories,
  createMemory,
  updateMemory,
  deleteMemory,
  listAssistants,
  createAssistant,
  deleteAssistant,
  listSavedItems,
  createSavedItem,
  deleteSavedItem,
  recordUsageLog,
  listUsageLogs,
  exportAllUserData,
} from './lib/services/dbService';
import {
  fetchModelRegistry,
  streamChatCompletion,
  transcribeAudioBlob,
  synthesizeSpeech,
} from './lib/services/aiClient';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { Sidebar } from './components/workspace/Sidebar';
import { ChatView } from './components/workspace/ChatView';
import {
  ExploreView,
  AssistantsView,
  MemoryView,
  DataAnalysisView,
  LibraryView,
  AnalyticsView,
  SettingsView,
} from './components/workspace/SecondaryViews';
import {
  ADMIN_EMAIL,
  DEFAULT_MODELS,
  type ChatMessage,
  type Conversation,
  type CustomAssistant,
  type LocalAttachment,
  type MemoryCategory,
  type MemoryItem,
  type ModelId,
  type ModelSpec,
  type ProviderStatus,
  type SavedItem,
  type ThemeMode,
  type UsageLog,
  type UserProfile,
  type VoiceId,
  type WorkspaceView,
} from './types/devour';

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const TEXT_EXTENSIONS = new Set(['.txt', '.csv', '.json', '.md', '.ts', '.tsx', '.js', '.py', '.sql', '.html', '.css']);

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function inferMimeType(file: File): string {
  if (file.type) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv')) return 'text/csv';
  if (lower.endsWith('.json')) return 'application/json';
  if (lower.endsWith('.md')) return 'text/markdown';
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'text/plain';
}

function DevourApp() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem('devour-theme');
    return stored === 'light' ? 'light' : 'dark';
  });
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showWorkspace, setShowWorkspace] = useState(false);

  const [models, setModels] = useState<ModelSpec[]>(DEFAULT_MODELS);
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [assistants, setAssistants] = useState<CustomAssistant[]>([]);
  const [activeAssistant, setActiveAssistant] = useState<CustomAssistant | null>(null);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [usageLogs, setUsageLogs] = useState<UsageLog[]>([]);

  const [activeView, setActiveView] = useState<WorkspaceView>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedModel, setSelectedModel] = useState<ModelId>('gemini-helium');
  const [webSearch, setWebSearch] = useState(false);
  const [speedMode, setSpeedMode] = useState<'instant' | 'balanced' | 'deep'>('instant');
  const [promptDraft, setPromptDraft] = useState('');
  const [attachments, setAttachments] = useState<LocalAttachment[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [toast, setToast] = useState('');

  const abortRef = useRef<AbortController | null>(null);
  const isAdmin = Boolean(user?.emailVerified && user?.email === ADMIN_EMAIL);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2600);
  }, []);

  // Sync Tailwind dark class and local preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('devour-theme', theme);
  }, [theme]);

  // Load model registry from server
  useEffect(() => {
    fetchModelRegistry()
      .then(({ models: list, providers: provs }) => {
        if (list.length > 0) setModels(list);
        if (provs.length > 0) setProviders(provs);
      })
      .catch(() => {
        // fallback defaults already present
      });
  }, []);

  // Auth listener & initial cloud hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfile(null);
        setConversations([]);
        setMessages([]);
        setMemories([]);
        setAssistants([]);
        setSavedItems([]);
        setUsageLogs([]);
        setActiveConversationId(null);
        setShowWorkspace(false);
        return;
      }

      setShowWorkspace(true);
      try {
        const userProf = await ensureUserProfile();
        setProfile(userProf);
        setSelectedModel(userProf.defaultModel);
        if (userProf.theme) setTheme(userProf.theme);

        const adminCheck = Boolean(nextUser.emailVerified && nextUser.email === ADMIN_EMAIL);
        const [convs, mems, assts, saved, logs] = await Promise.all([
          listConversations(),
          listMemories(),
          listAssistants(),
          listSavedItems(),
          listUsageLogs(adminCheck).catch(() => [] as UsageLog[]),
        ]);
        setConversations(convs);
        setMemories(mems);
        setAssistants(assts);
        setSavedItems(saved);
        setUsageLogs(logs);
      } catch (err) {
        setErrorBanner(err instanceof Error ? err.message : 'Unable to load workspace data.');
      }
    });
    return unsub;
  }, []);

  const handleToggleTheme = async () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (user) {
      await updateUserSettings({ theme: next }).catch(() => {});
      setProfile((prev) => (prev ? { ...prev, theme: next } : prev));
    }
  };

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
      setShowWorkspace(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in was canceled or blocked.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    abortRef.current?.abort();
    await signOut(auth);
    setShowWorkspace(false);
  };

  const handleSelectConversation = async (id: string) => {
    setActiveConversationId(id);
    setErrorBanner('');
    setLoadingMessages(true);
    try {
      const conv = conversations.find((c) => c.id === id);
      if (conv) setSelectedModel(conv.model);
      const msgs = await listMessages(id);
      setMessages(msgs);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to load conversation messages.');
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleNewChat = () => {
    abortRef.current?.abort();
    setStreaming(false);
    setStreamingText('');
    setActiveConversationId(null);
    setMessages([]);
    setAttachments([]);
    setErrorBanner('');
    setActiveView('chat');
  };

  const handleAddFiles = async (fileList: FileList) => {
    const added: LocalAttachment[] = [];
    for (const file of Array.from(fileList)) {
      if (attachments.length + added.length >= 5) {
        notify('Maximum 5 attachments per message.');
        break;
      }
      if (file.size > MAX_ATTACHMENT_BYTES) {
        notify(`${file.name} exceeds the 5 MB limit.`);
        continue;
      }
      const mimeType = inferMimeType(file);
      const dotIdx = file.name.lastIndexOf('.');
      const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : '';
      const id = crypto.randomUUID();

      if (mimeType.startsWith('image/') || mimeType === 'application/pdf') {
        const data = await readFileAsBase64(file);
        added.push({
          id,
          name: file.name,
          mimeType,
          size: file.size,
          data,
          previewUrl: mimeType.startsWith('image/') ? URL.createObjectURL(file) : undefined,
        });
      } else if (TEXT_EXTENSIONS.has(ext) || mimeType.startsWith('text/') || mimeType === 'application/json') {
        const textContent = (await file.text()).slice(0, 60_000);
        added.push({
          id,
          name: file.name,
          mimeType: mimeType === 'application/json' ? 'application/json' : mimeType === 'text/csv' ? 'text/csv' : 'text/plain',
          size: file.size,
          textContent,
        });
      } else {
        notify(`Unsupported file format: ${file.name}`);
      }
    }
    if (added.length > 0) setAttachments((prev) => [...prev, ...added]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
  };

  const selectRelevantMemoriesFast = (prompt: string): Array<{ title: string; content: string }> => {
    const memoryAllowed =
      (profile?.memoryEnabled ?? true) && (activeAssistant ? activeAssistant.memoryEnabled : true);
    if (!memoryAllowed) return [];
    const enabled = memories.filter((m) => m.enabled);
    if (enabled.length === 0) return [];
    if (enabled.length <= 6) {
      return enabled.map((m) => ({ title: m.title, content: m.content }));
    }
    const queryWords = new Set(
      prompt
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length > 2)
    );
    const ranked = enabled
      .map((m) => {
        const hay = `${m.title} ${m.content}`.toLowerCase();
        let score = 0;
        queryWords.forEach((w) => {
          if (hay.includes(w)) score += 1;
        });
        return { m, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(({ m }) => ({ title: m.title, content: m.content }));
    return ranked;
  };

  const runCompletion = async (params: {
    convIdPromise: Promise<string>;
    prompt: string;
    history: Array<{ role: 'user' | 'assistant'; content: string }>;
    currentAttachments: LocalAttachment[];
    model: ModelId;
    useWeb: boolean;
    messageCountSoFar: number;
  }) => {
    setStreaming(true);
    setStreamingText('');
    setErrorBanner('');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      // Zero-latency local memory selection (never blocks first token on an extra API call)
      const relevantMemories = selectRelevantMemoriesFast(params.prompt);

      const instructionParts: string[] = [];
      if (profile?.personalization?.trim()) instructionParts.push(profile.personalization.trim());
      if (activeAssistant) {
        instructionParts.push(activeAssistant.instructions);
        if (activeAssistant.knowledgeNote.trim()) {
          instructionParts.push(`Reference knowledge:\n${activeAssistant.knowledgeNote.trim()}`);
        }
      }

      const result = await streamChatCompletion({
        model: params.model,
        prompt: params.prompt,
        history: params.history,
        systemInstruction: instructionParts.join('\n\n') || undefined,
        memories: relevantMemories,
        webSearch: params.useWeb,
        speedMode,
        attachments: params.currentAttachments,
        signal: controller.signal,
        onDelta: (chunk) => {
          setStreamingText((prev) => prev + chunk);
        },
      });

      const assistantText = result.text.trim() || 'No response text was returned.';
      const optimisticAssistant: ChatMessage = {
        id: `temp-${crypto.randomUUID()}`,
        ownerId: user?.uid || '',
        conversationId: activeConversationId || 'pending',
        role: 'assistant',
        content: assistantText,
        model: result.model,
        sources: result.sources,
        attachmentNames: [],
        feedback: 'none',
        tokenEstimate: result.outputTokens,
      };
      setMessages((prev) => [...prev, optimisticAssistant]);
      setStreaming(false);
      setStreamingText('');

      // Persist asynchronously in background after UI displays complete answer
      const convId = await params.convIdPromise;
      const savedMsg = await createMessage({
        conversationId: convId,
        role: 'assistant',
        content: assistantText,
        model: result.model,
        sources: result.sources,
        tokenEstimate: result.outputTokens,
      });

      setMessages((prev) =>
        prev.map((m) => (m.id === optimisticAssistant.id ? savedMsg : m))
      );
      void updateConversation(convId, {
        messageCount: params.messageCountSoFar + 1,
        preview: assistantText.replace(/[#*`]/g, '').slice(0, 140),
        model: params.model,
      });
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                messageCount: params.messageCountSoFar + 1,
                preview: assistantText.replace(/[#*`]/g, '').slice(0, 140),
                model: params.model,
              }
            : c
        )
      );

      const feature = params.currentAttachments.some((a) => a.mimeType.startsWith('image/'))
        ? 'vision'
        : params.useWeb
        ? 'search'
        : 'chat';

      void recordUsageLog({
        model: result.model,
        feature,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        latencyMs: result.latencyMs,
      });
      setUsageLogs((prev) => [
        {
          id: crypto.randomUUID(),
          ownerId: user?.uid || '',
          model: result.model,
          feature,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          latencyMs: result.latencyMs,
        },
        ...prev,
      ]);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        notify('Generation stopped.');
      } else {
        setErrorBanner(err instanceof Error ? err.message : 'Unable to complete response.');
      }
    } finally {
      setStreaming(false);
      setStreamingText('');
      abortRef.current = null;
    }
  };

  const handleSend = async (overridePrompt?: string) => {
    if (!user || streaming) return;
    const text = (overridePrompt ?? promptDraft).trim();
    const currentAttachments = overridePrompt ? [] : [...attachments];
    if (!text && currentAttachments.length === 0) return;

    const effectivePrompt = text || 'Please analyze the attached file(s).';
    if (!overridePrompt) {
      setPromptDraft('');
      setAttachments([]);
    }

    const historySnapshot = messages.slice(-14).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // Render user message immediately — zero Firestore wait before calling AI!
    const optimisticUser: ChatMessage = {
      id: `temp-u-${crypto.randomUUID()}`,
      ownerId: user.uid,
      conversationId: activeConversationId || 'pending',
      role: 'user',
      content: effectivePrompt,
      model: selectedModel,
      sources: [],
      attachmentNames: currentAttachments.map((a) => a.name),
      feedback: 'none',
      tokenEstimate: Math.max(1, Math.ceil(effectivePrompt.length / 4)),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    // Kick off conversation & user message persistence in parallel with /api/chat
    const baseCount = messages.length;
    const existingConvId = activeConversationId;
    const convIdPromise = (async () => {
      let convId = existingConvId;
      if (!convId) {
        const title = effectivePrompt.replace(/\s+/g, ' ').slice(0, 64);
        const created = await createConversation({
          title,
          model: selectedModel,
          assistantId: activeAssistant?.id,
          assistantName: activeAssistant?.name,
          preview: effectivePrompt.slice(0, 140),
        });
        convId = created.id;
        setActiveConversationId(created.id);
        setConversations((prev) => [created, ...prev]);
      }
      const savedUser = await createMessage({
        conversationId: convId,
        role: 'user',
        content: effectivePrompt,
        model: selectedModel,
        attachmentNames: currentAttachments.map((a) => a.name),
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === optimisticUser.id ? savedUser : m))
      );
      return convId;
    })();

    try {
      await runCompletion({
        convIdPromise,
        prompt: effectivePrompt,
        history: historySnapshot,
        currentAttachments,
        model: selectedModel,
        useWeb: webSearch || Boolean(activeAssistant?.webSearchEnabled),
        messageCountSoFar: baseCount + 1,
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to send message.');
    }
  };

  const handleRegenerate = async (assistantIndex: number) => {
    if (!activeConversationId || streaming) return;
    const prior = messages.slice(0, assistantIndex);
    const lastUserIdx = [...prior].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx < 0) return;
    const actualUserIdx = prior.length - 1 - lastUserIdx;
    const userPrompt = prior[actualUserIdx].content;
    const history = prior.slice(0, actualUserIdx).map((m) => ({ role: m.role, content: m.content }));
    await runCompletion({
      convIdPromise: Promise.resolve(activeConversationId),
      prompt: userPrompt,
      history,
      currentAttachments: [],
      model: selectedModel,
      useWeb: webSearch,
      messageCountSoFar: messages.length,
    });
  };

  const handleEditMessage = async (msg: ChatMessage, newContent: string) => {
    if (!activeConversationId) return;
    await updateMessageContent(activeConversationId, msg.id, newContent);
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, content: newContent } : m)));
    notify('Message updated.');
  };

  const handleFeedback = async (msg: ChatMessage, fb: 'up' | 'down') => {
    if (!activeConversationId) return;
    const next = msg.feedback === fb ? 'none' : fb;
    await updateMessageFeedback(activeConversationId, msg.id, next);
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, feedback: next } : m)));
  };

  const handleSaveToLibrary = async (msg: ChatMessage) => {
    const title = msg.content.replace(/[#*`\n]+/g, ' ').trim().slice(0, 80) || 'Saved response';
    const itemType = msg.sources.length > 0 ? 'research' : msg.content.includes('```') ? 'code' : 'response';
    const saved = await createSavedItem({
      itemType,
      title,
      content: msg.content,
      sourceConversationId: activeConversationId || '',
      tags: [msg.model],
    });
    setSavedItems((prev) => [saved, ...prev]);
    notify('Saved to Library.');
  };

  const handleShareConversation = async () => {
    if (messages.length === 0) return;
    const conv = conversations.find((c) => c.id === activeConversationId);
    const md = [
      `# ${conv?.title || 'DEVOUR AI Conversation'}`,
      '',
      ...messages.map((m) => `### ${m.role === 'user' ? 'User' : 'DEVOUR AI'}\n\n${m.content}\n`),
    ].join('\n');
    await navigator.clipboard.writeText(md);
    notify('Conversation Markdown copied.');
  };

  const handleTranscribe = async (blob: Blob): Promise<string> => {
    const res = await transcribeAudioBlob(blob);
    void recordUsageLog({
      model: 'gemini-3.5-transcribe',
      feature: 'voice',
      inputTokens: 0,
      outputTokens: Math.ceil(res.text.length / 4),
      latencyMs: res.latencyMs,
    });
    return res.text;
  };

  const handleSpeak = async (text: string, voice: VoiceId): Promise<string> => {
    const clean = text.replace(/[#*`>]/g, '').slice(0, 2800);
    const res = await synthesizeSpeech(clean, voice);
    void recordUsageLog({
      model: 'gemini-3.8-flash-lite-tts',
      feature: 'tts',
      inputTokens: Math.ceil(clean.length / 4),
      outputTokens: 0,
      latencyMs: res.latencyMs,
    });
    return res.audioUrl;
  };

  const handleExportAllData = async () => {
    const payload = await exportAllUserData();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devour-ai-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Export downloaded.');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] dark:bg-[#0E0F12] text-[#6B7280] dark:text-[#8E96A6] text-sm">
        Loading DEVOUR AI…
      </div>
    );
  }

  if (!showWorkspace || !user) {
    return (
      <LandingPage
        theme={theme}
        onToggleTheme={() => void handleToggleTheme()}
        models={models}
        onSignIn={handleSignIn}
        authBusy={authBusy}
        authError={authError}
        isAuthenticated={Boolean(user)}
        onOpenWorkspace={() => setShowWorkspace(true)}
      />
    );
  }

  const activeConversation = conversations.find((c) => c.id === activeConversationId) || null;

  return (
    <div className="flex h-screen overflow-hidden bg-[#F6F7FB] dark:bg-[#070812] text-[#11131C] dark:text-[#EEF0FA]">
      <Sidebar
        open={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        activeView={activeView}
        onSelectView={setActiveView}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={(id) => void handleSelectConversation(id)}
        onNewChat={handleNewChat}
        onRenameConversation={async (id, title) => {
          await updateConversation(id, { title });
          setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
        }}
        onToggleArchiveConversation={async (id, archived) => {
          await updateConversation(id, { archived });
          setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, archived } : c)));
          if (archived && activeConversationId === id) handleNewChat();
          notify(archived ? 'Conversation archived.' : 'Conversation restored.');
        }}
        onTogglePinConversation={async (id, pinned) => {
          await updateConversation(id, { pinned });
          setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, pinned } : c)));
        }}
        onDeleteConversation={async (id) => {
          await deleteConversation(id);
          setConversations((prev) => prev.filter((c) => c.id !== id));
          if (activeConversationId === id) handleNewChat();
          notify('Conversation deleted.');
        }}
        theme={theme}
        onToggleTheme={() => void handleToggleTheme()}
        profile={profile}
        isAdmin={isAdmin}
        onSignOut={handleSignOut}
      />

      {activeView === 'chat' && (
        <ChatView
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          activeConversation={activeConversation}
          conversations={conversations}
          onSelectConversation={(id) => void handleSelectConversation(id)}
          onSelectView={setActiveView}
          messages={messages}
          loadingMessages={loadingMessages}
          streaming={streaming}
          streamingText={streamingText}
          selectedModel={selectedModel}
          onChangeModel={setSelectedModel}
          models={models}
          providers={providers}
          usageLogs={usageLogs}
          assistants={assistants}
          activeAssistant={activeAssistant}
          onLaunchAssistant={(assistant) => {
            setActiveAssistant(assistant);
            setSelectedModel(assistant.model);
            setWebSearch(assistant.webSearchEnabled);
          }}
          onClearAssistant={() => setActiveAssistant(null)}
          webSearch={webSearch}
          onToggleWebSearch={() => setWebSearch((v) => !v)}
          speedMode={speedMode}
          onChangeSpeedMode={setSpeedMode}
          promptDraft={promptDraft}
          onChangePromptDraft={setPromptDraft}
          attachments={attachments}
          onAddFiles={handleAddFiles}
          onRemoveAttachment={handleRemoveAttachment}
          onSend={handleSend}
          onStop={() => abortRef.current?.abort()}
          onRegenerate={handleRegenerate}
          onEditMessage={handleEditMessage}
          onFeedback={handleFeedback}
          onSaveToLibrary={handleSaveToLibrary}
          onShareConversation={handleShareConversation}
          onTranscribeAudio={handleTranscribe}
          onSpeakText={handleSpeak}
          defaultVoice={profile?.defaultVoice || 'Kore'}
          theme={theme}
          onToggleTheme={() => void handleToggleTheme()}
          errorBanner={errorBanner}
          onDismissError={() => setErrorBanner('')}
        />
      )}

      {activeView === 'explore' && (
        <ExploreView
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          models={models}
          providers={providers}
          onUsePrompt={(prompt, model, useWeb) => {
            handleNewChat();
            setSelectedModel(model);
            setWebSearch(useWeb);
            setPromptDraft(prompt);
          }}
        />
      )}

      {activeView === 'assistants' && (
        <AssistantsView
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          assistants={assistants}
          models={models}
          onCreate={async (input) => {
            const created = await createAssistant(input);
            setAssistants((prev) => [created, ...prev]);
            notify(`Assistant "${created.name}" created.`);
          }}
          onDelete={async (id) => {
            await deleteAssistant(id);
            setAssistants((prev) => prev.filter((a) => a.id !== id));
            if (activeAssistant?.id === id) setActiveAssistant(null);
            notify('Assistant deleted.');
          }}
          onLaunch={(assistant) => {
            handleNewChat();
            setActiveAssistant(assistant);
            setSelectedModel(assistant.model);
            setWebSearch(assistant.webSearchEnabled);
          }}
        />
      )}

      {activeView === 'memory' && (
        <MemoryView
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          memories={memories}
          onCreate={async (input: { title: string; content: string; category: MemoryCategory }) => {
            const created = await createMemory(input);
            setMemories((prev) => [created, ...prev]);
            notify('Memory saved.');
          }}
          onToggle={async (id, enabled) => {
            await updateMemory(id, { enabled });
            setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, enabled } : m)));
          }}
          onDelete={async (id) => {
            await deleteMemory(id);
            setMemories((prev) => prev.filter((m) => m.id !== id));
            notify('Memory deleted.');
          }}
        />
      )}

      {activeView === 'data' && (
        <DataAnalysisView
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          onAnalyzeInChat={(prompt) => {
            handleNewChat();
            setPromptDraft(prompt);
          }}
        />
      )}

      {activeView === 'library' && (
        <LibraryView
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          items={savedItems}
          onDelete={async (id) => {
            await deleteSavedItem(id);
            setSavedItems((prev) => prev.filter((i) => i.id !== id));
            notify('Removed from Library.');
          }}
          onOpenConversation={(convId) => {
            void handleSelectConversation(convId);
            setActiveView('chat');
          }}
        />
      )}

      {activeView === 'analytics' && (
        <AnalyticsView
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          usageLogs={usageLogs}
          isAdmin={isAdmin}
          models={models}
          providers={providers}
          conversationCount={conversations.length}
          memoryCount={memories.length}
        />
      )}

      {activeView === 'settings' && (
        <SettingsView
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          profile={profile}
          models={models}
          theme={theme}
          onToggleTheme={() => void handleToggleTheme()}
          onSaveSettings={async (updates) => {
            await updateUserSettings(updates);
            setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
            if (updates.defaultModel) setSelectedModel(updates.defaultModel);
            notify('Settings updated.');
          }}
          onExportData={handleExportAllData}
          onSignOut={handleSignOut}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2 rounded-lg bg-[#15171C] dark:bg-white text-white dark:text-[#0E0F12] text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DevourApp />
    </ErrorBoundary>
  );
}
