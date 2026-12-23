import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Square,
  Paperclip,
  Globe,
  Mic,
  MicOff,
  Copy,
  Check,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  VolumeX,
  Bookmark,
  Pencil,
  X,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  PanelLeftOpen,
  Share2,
  ChevronDown,
  Bot,
  Loader2,
  Zap,
  Sparkles,
  Search,
  Bell,
  Moon,
  Sun,
  MessageCircle,
  Code2,
  BarChart3,
  Feather,
  ArrowRight,
  ArrowRightCircle,
  Wrench,
  Rocket,
  Shield,
  Crown,
  Brain,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { MarkdownRenderer } from '../MarkdownRenderer';
import { BrandLogo } from '../BrandLogo';
import {
  CosmicWaveBackdrop,
  NeuralBrainMark,
  WorkspaceCrownGraphic,
} from '../NeuralBrainHero';
import { formatBytes } from '../../lib/utils/csvAnalyzer';
import type {
  ChatMessage,
  Conversation,
  CustomAssistant,
  LocalAttachment,
  ModelId,
  ModelSpec,
  ProviderStatus,
  ThemeMode,
  UsageLog,
  VoiceId,
  WorkspaceView,
} from '../../types/devour';

interface ChatViewProps {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  activeConversation: Conversation | null;
  conversations: Conversation[];
  onSelectConversation: (id: string) => void;
  onSelectView: (view: WorkspaceView) => void;
  messages: ChatMessage[];
  loadingMessages: boolean;
  streaming: boolean;
  streamingText: string;
  selectedModel: ModelId;
  onChangeModel: (model: ModelId) => void;
  models: ModelSpec[];
  providers: ProviderStatus[];
  usageLogs: UsageLog[];
  assistants: CustomAssistant[];
  activeAssistant: CustomAssistant | null;
  onLaunchAssistant: (assistant: CustomAssistant) => void;
  onClearAssistant: () => void;
  webSearch: boolean;
  onToggleWebSearch: () => void;
  speedMode: 'instant' | 'balanced' | 'deep';
  onChangeSpeedMode: (mode: 'instant' | 'balanced' | 'deep') => void;
  promptDraft: string;
  onChangePromptDraft: (val: string) => void;
  attachments: LocalAttachment[];
  onAddFiles: (files: FileList) => Promise<void>;
  onRemoveAttachment: (id: string) => void;
  onSend: (overridePrompt?: string) => Promise<void>;
  onStop: () => void;
  onRegenerate: (assistantMessageIndex: number) => Promise<void>;
  onEditMessage: (message: ChatMessage, newContent: string) => Promise<void>;
  onFeedback: (message: ChatMessage, feedback: 'up' | 'down') => Promise<void>;
  onSaveToLibrary: (message: ChatMessage) => Promise<void>;
  onShareConversation: () => Promise<void>;
  onTranscribeAudio: (blob: Blob) => Promise<string>;
  onSpeakText: (text: string, voice: VoiceId) => Promise<string>;
  defaultVoice: VoiceId;
  theme: ThemeMode;
  onToggleTheme: () => void;
  errorBanner: string;
  onDismissError: () => void;
}

const POPULAR_PROMPTS = [
  {
    title: 'Explain artificial intelligence in simple terms',
    prompt: 'Explain artificial intelligence in simple terms with clear real-world examples.',
    icon: Rocket,
    tint: 'text-[#A855F7]',
    useWeb: false,
  },
  {
    title: 'How to stay safe online?',
    prompt: 'Give me a practical checklist to stay safe online covering passwords, phishing, and privacy.',
    icon: Shield,
    tint: 'text-[#38BDF8]',
    useWeb: true,
  },
  {
    title: 'Create a Python learning roadmap',
    prompt: 'Create a practical 8-week Python learning roadmap for beginners with weekly mini-projects.',
    icon: BarChart3,
    tint: 'text-[#818CF8]',
    useWeb: false,
  },
  {
    title: 'Review React streaming chat performance',
    prompt: 'Explain the top causes of React re-render bottlenecks in streaming chat UIs and show concrete TypeScript fixes.',
    icon: Code2,
    tint: 'text-[#22D3EE]',
    useWeb: false,
  },
];

function buildQuickAssistantPresets(defaultModel: ModelId): Array<{
  assistant: CustomAssistant;
  icon: React.ComponentType<{ className?: string }>;
  boxStyle: string;
}> {
  return [
    {
      assistant: {
        id: 'preset-code-master',
        ownerId: 'preset',
        name: 'Code Master',
        description: 'Your coding buddy',
        instructions:
          'You are Code Master, a senior full-stack software engineer. Write clean, well-typed code with concise explanations, edge-case checks, and practical debugging advice.',
        model: defaultModel,
        webSearchEnabled: false,
        memoryEnabled: true,
        knowledgeNote: '',
      },
      icon: Code2,
      boxStyle: 'bg-[#172554]/80 text-[#38BDF8] border-[#1D4ED8]/35',
    },
    {
      assistant: {
        id: 'preset-data-analyst',
        ownerId: 'preset',
        name: 'Data Analyst',
        description: 'Turn data into insights',
        instructions:
          'You are Data Analyst, an expert in statistics, CSV/spreadsheet analysis, SQL, and visualization strategy. Present findings clearly using structured tables and actionable takeaways.',
        model: defaultModel,
        webSearchEnabled: false,
        memoryEnabled: true,
        knowledgeNote: '',
      },
      icon: BarChart3,
      boxStyle: 'bg-[#2E1065]/80 text-[#A855F7] border-[#7C3AED]/35',
    },
    {
      assistant: {
        id: 'preset-research-expert',
        ownerId: 'preset',
        name: 'Research Expert',
        description: 'Get reliable information',
        instructions:
          'You are Research Expert. Synthesize current, verifiable facts from web search, compare multiple perspectives, and cite actual sources concisely.',
        model: defaultModel,
        webSearchEnabled: true,
        memoryEnabled: true,
        knowledgeNote: '',
      },
      icon: Globe,
      boxStyle: 'bg-[#083344]/80 text-[#22D3EE] border-[#06B6D4]/35',
    },
    {
      assistant: {
        id: 'preset-creative-writer',
        ownerId: 'preset',
        name: 'Creative Writer',
        description: 'Bring ideas to life',
        instructions:
          'You are Creative Writer, skilled in storytelling, crisp copywriting, editing, and ideation. Match the user’s desired tone and deliver vivid, original prose.',
        model: defaultModel,
        webSearchEnabled: false,
        memoryEnabled: true,
        knowledgeNote: '',
      },
      icon: Feather,
      boxStyle: 'bg-[#3B0764]/80 text-[#C084FC] border-[#9333EA]/35',
    },
  ];
}

export function ChatView({
  sidebarOpen,
  onOpenSidebar,
  activeConversation,
  conversations,
  onSelectConversation,
  onSelectView,
  messages,
  loadingMessages,
  streaming,
  streamingText,
  selectedModel,
  onChangeModel,
  models,
  providers,
  usageLogs,
  assistants,
  activeAssistant,
  onLaunchAssistant,
  onClearAssistant,
  webSearch,
  onToggleWebSearch,
  speedMode,
  onChangeSpeedMode,
  promptDraft,
  onChangePromptDraft,
  attachments,
  onAddFiles,
  onRemoveAttachment,
  onSend,
  onStop,
  onRegenerate,
  onEditMessage,
  onFeedback,
  onSaveToLibrary,
  onShareConversation,
  onTranscribeAudio,
  onSpeakText,
  defaultVoice,
  theme,
  onToggleTheme,
  errorBanner,
  onDismissError,
}: ChatViewProps) {
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [quickSearchQuery, setQuickSearchQuery] = useState('');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loadingTtsId, setLoadingTtsId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeModel = models.find((m) => m.id === selectedModel) || models[0];
  const hasContent = messages.length > 0 || streaming;

  const connectedProviders = useMemo(
    () => providers.filter((p) => p.configured),
    [providers]
  );

  const quickSearchMatches = useMemo(() => {
    const q = quickSearchQuery.trim().toLowerCase();
    return conversations
      .filter((c) => !c.archived)
      .filter((c) => (!q ? true : c.title.toLowerCase().includes(q) || c.preview.toLowerCase().includes(q)))
      .slice(0, 8);
  }, [conversations, quickSearchQuery]);

  const presetItems = useMemo(
    () => buildQuickAssistantPresets(models[0]?.id || 'gemini-helium'),
    [models]
  );

  // Build calm sparkline path from real latency logs (or smooth baseline if no logs yet)
  const sparklinePath = useMemo(() => {
    const sample = usageLogs
      .slice(0, 12)
      .reverse()
      .map((l) => l.latencyMs);
    if (sample.length < 2) {
      return 'M2 19 C 12 9, 20 26, 32 16 S 50 8, 60 18 S 74 22, 86 14';
    }
    const min = Math.min(...sample);
    const max = Math.max(...sample);
    const range = Math.max(1, max - min);
    return sample
      .map((val, idx) => {
        const x = 2 + (idx / (sample.length - 1)) * 84;
        const y = 24 - ((val - min) / range) * 18;
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [usageLogs]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: streaming ? 'auto' : 'smooth' });
  }, [messages.length, streamingText, streaming]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [promptDraft]);

  useEffect(() => {
    return () => {
      audioElRef.current?.pause();
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleToggleRecord = async () => {
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) return;
        setTranscribing(true);
        try {
          const text = await onTranscribeAudio(blob);
          if (text) {
            onChangePromptDraft(promptDraft ? `${promptDraft} ${text}` : text);
            textareaRef.current?.focus();
          }
        } finally {
          setTranscribing(false);
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      alert('Microphone permission is unavailable in this browser context.');
    }
  };

  const handleSpeak = async (msg: ChatMessage) => {
    if (speakingMsgId === msg.id) {
      audioElRef.current?.pause();
      setSpeakingMsgId(null);
      return;
    }
    audioElRef.current?.pause();
    setLoadingTtsId(msg.id);
    try {
      const audioUrl = await onSpeakText(msg.content, defaultVoice);
      const audio = new Audio(audioUrl);
      audioElRef.current = audio;
      audio.onended = () => setSpeakingMsgId(null);
      audio.onerror = () => setSpeakingMsgId(null);
      setSpeakingMsgId(msg.id);
      await audio.play();
    } finally {
      setLoadingTtsId(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!streaming && (promptDraft.trim() || attachments.length > 0)) {
        void onSend();
      }
    }
  };

  const quickActions: Array<{
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconBox: string;
    onClick: () => void;
  }> = [
    {
      label: 'Start a Chat',
      icon: MessageCircle,
      iconBox: 'bg-[#7C3AED]/15 text-[#A855F7] dark:bg-[#6D28D9]/30 dark:text-[#C084FC]',
      onClick: () => textareaRef.current?.focus(),
    },
    {
      label: 'Analyze Documents',
      icon: FileText,
      iconBox: 'bg-[#0EA5E9]/15 text-[#0284C7] dark:bg-[#0C4A6E]/55 dark:text-[#38BDF8]',
      onClick: () => fileInputRef.current?.click(),
    },
    {
      label: 'Data Analysis',
      icon: BarChart3,
      iconBox: 'bg-[#6366F1]/15 text-[#4F46E5] dark:bg-[#312E81]/60 dark:text-[#818CF8]',
      onClick: () => onSelectView('data'),
    },
    {
      label: 'Search the Web',
      icon: Search,
      iconBox: 'bg-[#06B6D4]/15 text-[#0891B2] dark:bg-[#164E63]/55 dark:text-[#22D3EE]',
      onClick: () => {
        if (!webSearch) onToggleWebSearch();
        textareaRef.current?.focus();
      },
    },
    {
      label: 'Code Assistant',
      icon: Code2,
      iconBox: 'bg-[#3B82F6]/15 text-[#2563EB] dark:bg-[#1E3A8A]/55 dark:text-[#60A5FA]',
      onClick: () => {
        onLaunchAssistant(presetItems[0].assistant);
        textareaRef.current?.focus();
      },
    },
    {
      label: 'Voice Mode',
      icon: Mic,
      iconBox: 'bg-[#14B8A6]/15 text-[#0D9488] dark:bg-[#134E4A]/55 dark:text-[#2DD4BF]',
      onClick: () => void handleToggleRecord(),
    },
  ];

  // Combine user saved assistants with built-in quick presets (max 4 visible in rail)
  const railAssistants = useMemo(() => {
    const customRows = assistants.slice(0, 4).map((a, idx) => {
      const styleCycle = [
        presetItems[0].boxStyle,
        presetItems[1].boxStyle,
        presetItems[2].boxStyle,
        presetItems[3].boxStyle,
      ];
      const iconCycle = [Bot, BarChart3, Globe, Feather];
      return {
        assistant: a,
        icon: iconCycle[idx % iconCycle.length],
        boxStyle: styleCycle[idx % styleCycle.length],
      };
    });
    if (customRows.length >= 4) return customRows;
    const needed = 4 - customRows.length;
    return [...customRows, ...presetItems.slice(0, needed)];
  }, [assistants, presetItems]);

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen relative overflow-hidden bg-[#F6F7FB] dark:bg-[#070812]">
      {/* Cosmic Aurora Hero Backdrop (shown prominently on home dashboard) */}
      {!hasContent && !loadingMessages && <CosmicWaveBackdrop />}

      {/* Top Workspace Header */}
      <header className="relative z-20 h-16 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {!sidebarOpen && (
            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label="Open sidebar"
              className="h-9 w-9 rounded-xl border border-[#DCE0EE] dark:border-[#222748] bg-white/80 dark:bg-[#101324]/80 inline-flex items-center justify-center text-[#525866] dark:text-[#9CA4C8] hover:text-[#11131C] dark:hover:text-white transition-colors shrink-0"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          {/* Model Selector Pill Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setModelMenuOpen((v) => !v)}
              className="h-9 px-3.5 rounded-xl border border-[#DCE0EE] dark:border-[#262B4E] bg-white/90 dark:bg-[#111427]/90 backdrop-blur-md text-xs font-semibold text-[#11131C] dark:text-[#EEF0FA] inline-flex items-center gap-2 hover:border-[#7C3AED]/55 transition-colors whitespace-nowrap shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A855F7]" />
              <span>{activeModel?.name || selectedModel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#64708A] dark:text-[#8E96B8]" />
            </button>

            {modelMenuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setModelMenuOpen(false)} />
                <div className="absolute left-0 mt-2 w-80 z-30 rounded-xl border border-[#DCE0EE] dark:border-[#262B4E] bg-white dark:bg-[#101326] shadow-2xl p-1.5 space-y-0.5">
                  {models.map((m) => {
                    const active = m.id === selectedModel;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          onChangeModel(m.id);
                          setModelMenuOpen(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-lg transition-colors ${
                          active
                            ? 'bg-[#7C3AED]/12 dark:bg-[#6D28D9]/28'
                            : 'hover:bg-[#F2F4FA] dark:hover:bg-[#181C36]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#11131C] dark:text-white">
                            {m.name}
                          </span>
                          <span className="text-[11px] text-[#64708A] dark:text-[#8E96B8] shrink-0">
                            {m.provider} · {m.tier}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#525866] dark:text-[#9CA4C8] mt-0.5 leading-snug">
                          {m.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {activeAssistant && (
            <div className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/10 dark:bg-[#6D28D9]/20 text-xs text-[#6D28D9] dark:text-[#C4B5FD] shrink-0">
              <Bot className="w-3.5 h-3.5" />
              <span className="truncate max-w-[140px]">{activeAssistant.name}</span>
              <button
                type="button"
                onClick={onClearAssistant}
                className="p-0.5 hover:opacity-70"
                title="Clear active assistant"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {hasContent && activeConversation && (
            <span className="hidden md:inline text-xs text-[#64708A] dark:text-[#8E96B8] truncate max-w-[260px]">
              {activeConversation.title}
            </span>
          )}
        </div>

        {/* Right Header Actions (all wired to real features) */}
        <div className="flex items-center gap-2 shrink-0">
          {hasContent && activeConversation && (
            <button
              type="button"
              onClick={() => void onShareConversation()}
              title="Copy conversation markdown"
              className="h-9 px-3 rounded-xl border border-[#DCE0EE] dark:border-[#242848] bg-white/80 dark:bg-[#111427]/80 text-xs text-[#525866] dark:text-[#9CA4C8] hover:text-[#11131C] dark:hover:text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setQuickSearchQuery('');
              setQuickSearchOpen(true);
            }}
            aria-label="Search conversations"
            title="Search conversations"
            className="h-9 w-9 rounded-full border border-[#DCE0EE] dark:border-[#242848] bg-white/85 dark:bg-[#111427]/85 text-[#525866] dark:text-[#B4BCE0] hover:text-[#11131C] dark:hover:text-white hover:border-[#7C3AED]/50 inline-flex items-center justify-center transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setBellOpen((v) => !v)}
              aria-label="Workspace status"
              title="Provider status"
              className="h-9 w-9 rounded-full border border-[#DCE0EE] dark:border-[#242848] bg-white/85 dark:bg-[#111427]/85 text-[#525866] dark:text-[#B4BCE0] hover:text-[#11131C] dark:hover:text-white hover:border-[#7C3AED]/50 inline-flex items-center justify-center transition-colors"
            >
              <Bell className="w-4 h-4" />
            </button>
            {bellOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setBellOpen(false)} />
                <div className="absolute right-0 mt-2 w-72 z-30 rounded-xl border border-[#DCE0EE] dark:border-[#262B4E] bg-white dark:bg-[#101326] shadow-2xl p-3 space-y-2.5">
                  <div className="text-xs font-semibold text-[#11131C] dark:text-white">
                    Provider Status
                  </div>
                  <div className="space-y-2">
                    {providers.length === 0 ? (
                      <div className="text-xs text-[#64708A] dark:text-[#8E96B8]">
                        {models.length} models active in workspace.
                      </div>
                    ) : (
                      providers.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-start gap-2 text-xs"
                        >
                          {p.configured ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="font-medium text-[#11131C] dark:text-white">
                              {p.name} · {p.configured ? 'Connected' : 'Not configured'}
                            </div>
                            <div className="text-[11px] text-[#64708A] dark:text-[#8E96B8]">
                              {p.note}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="h-9 w-9 rounded-full border border-[#DCE0EE] dark:border-[#242848] bg-white/85 dark:bg-[#111427]/85 text-[#7C3AED] dark:text-[#C4B5FD] hover:border-[#7C3AED]/50 inline-flex items-center justify-center transition-colors"
          >
            {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content Split: Center Stage + Right Rail (on home screen) */}
      <div className="relative z-10 flex-1 min-h-0 flex gap-5 px-4 sm:px-6 pb-4 overflow-hidden">
        {/* Center Column */}
        <div className="flex-1 min-w-0 flex flex-col min-h-0">
          {/* Error Notice */}
          {errorBanner && (
            <div className="mb-3 px-4 py-2.5 rounded-xl border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/35 flex items-center justify-between gap-3 text-xs text-red-700 dark:text-red-300 shrink-0">
              <span className="break-words">{errorBanner}</span>
              <button type="button" onClick={onDismissError} className="shrink-0 hover:opacity-70">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto min-h-0 pr-0.5">
            {loadingMessages ? (
              <div className="max-w-3xl mx-auto py-16 space-y-4">
                <div className="h-5 w-40 rounded bg-[#E5E7F2] dark:bg-[#171B33] animate-pulse" />
                <div className="h-16 w-full rounded-xl bg-[#ECEEF7] dark:bg-[#12152A] animate-pulse" />
                <div className="h-24 w-4/5 rounded-xl bg-[#ECEEF7] dark:bg-[#12152A] animate-pulse" />
              </div>
            ) : !hasContent ? (
              <div className="max-w-[920px] mx-auto flex flex-col justify-between min-h-full py-2 sm:py-4 gap-6">
                {/* Hero Emblem & Wordmark */}
                <div className="text-center pt-1 sm:pt-3 space-y-2.5">
                  <div className="inline-flex justify-center">
                    <NeuralBrainMark size={108} glow />
                  </div>
                  <h1 className="font-display text-4xl sm:text-[52px] font-bold tracking-[-0.03em] leading-none text-[#11131C] dark:text-white">
                    DEVOUR{' '}
                    <span className="bg-gradient-to-r from-[#A855F7] via-[#7C3AED] to-[#38BDF8] bg-clip-text text-transparent">
                      AI
                    </span>
                  </h1>
                  <p className="text-sm sm:text-base text-[#525B72] dark:text-[#C4CBE6]">
                    Think Beyond. Create Without Limits.
                  </p>
                </div>

                {/* 6 Quick-Action Tile Strip */}
                <div className="rounded-2xl border border-[#E2E6F0] dark:border-[#1E2342] bg-white/80 dark:bg-[#0D1022]/85 backdrop-blur-md p-2.5 sm:p-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    {quickActions.map((tile) => {
                      const Icon = tile.icon;
                      return (
                        <button
                          key={tile.label}
                          type="button"
                          onClick={tile.onClick}
                          className="group rounded-xl border border-[#E4E8F2] dark:border-[#22274A] bg-[#F8F9FD] dark:bg-[#11152B] hover:border-[#7C3AED]/60 hover:bg-white dark:hover:bg-[#161B38] p-3.5 flex flex-col items-center justify-between text-center gap-2.5 transition-all min-h-[126px]"
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center ${tile.iconBox} transition-transform duration-150 group-hover:scale-105`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold leading-tight text-[#1A1F30] dark:text-[#E5E9FA]">
                            {tile.label}
                          </span>
                          <ArrowRightCircle className="w-4 h-4 text-[#7A82A0] dark:text-[#6E77A0] group-hover:text-[#7C3AED] dark:group-hover:text-[#A855F7] transition-colors" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Popular Prompts 2x2 Grid */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <h2 className="font-display text-sm sm:text-base font-semibold flex items-center gap-2 text-[#11131C] dark:text-white">
                      <Sparkles className="w-4 h-4 text-[#7C3AED] dark:text-[#A855F7]" />
                      Popular Prompts
                    </h2>
                    <button
                      type="button"
                      onClick={() => onSelectView('explore')}
                      className="text-xs text-[#64708A] dark:text-[#9CA4C8] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                    >
                      View all
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {POPULAR_PROMPTS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => {
                            if (item.useWeb && !webSearch) onToggleWebSearch();
                            void onSend(item.prompt);
                          }}
                          className="text-left p-3.5 rounded-xl border border-[#E2E6F0] dark:border-[#1E2342] bg-white/85 dark:bg-[#0F1226]/90 hover:border-[#7C3AED]/55 hover:bg-white dark:hover:bg-[#141833] transition-all flex items-center gap-3"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#F1F3FA] dark:bg-[#181D3B] flex items-center justify-center shrink-0">
                            <Icon className={`w-4 h-4 ${item.tint}`} />
                          </div>
                          <span className="text-xs sm:text-[13px] font-medium text-[#1A1F30] dark:text-[#E5E9FA] leading-snug">
                            {item.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            ) : (
              /* Active Conversation Stream */
              <div className="max-w-3xl mx-auto py-4 space-y-7">
                {messages.map((msg, idx) => {
                  const isUser = msg.role === 'user';
                  const isEditing = editingMsgId === msg.id;

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <div className="mt-0.5 shrink-0">
                          <BrandLogo size={26} />
                        </div>
                      )}

                      <div className={`min-w-0 ${isUser ? 'max-w-[82%]' : 'flex-1'}`}>
                        {isUser ? (
                          isEditing ? (
                            <div className="rounded-xl border border-[#7C3AED] bg-white dark:bg-[#101326] p-3 space-y-2 w-full sm:w-[460px]">
                              <textarea
                                value={editingText}
                                onChange={(e) => setEditingText(e.target.value)}
                                rows={3}
                                className="w-full bg-transparent text-sm focus:outline-none resize-none"
                              />
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditingMsgId(null)}
                                  className="px-3 py-1 text-xs rounded-md border border-[#DCE0EE] dark:border-[#2A3054]"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (editingText.trim()) {
                                      await onEditMessage(msg, editingText.trim());
                                    }
                                    setEditingMsgId(null);
                                  }}
                                  className="px-3 py-1 text-xs rounded-md bg-[#7C3AED] text-white"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="group space-y-1.5">
                              <div className="rounded-2xl rounded-tr-sm px-4 py-3 bg-[#E7EAF5] dark:bg-[#191E3B] text-[#11131C] dark:text-[#EEF0FA] text-[0.95rem] leading-relaxed whitespace-pre-wrap break-words">
                                {msg.attachmentNames.length > 0 && (
                                  <div className="mb-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#525866] dark:text-[#9CA4C8]">
                                    {msg.attachmentNames.map((n) => (
                                      <span key={n} className="inline-flex items-center gap-1">
                                        <FileText className="w-3 h-3" />
                                        {n}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {msg.content}
                              </div>
                              <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  type="button"
                                  onClick={() => void handleCopy(msg.id, msg.content)}
                                  className="p-1 text-[#64708A] hover:text-[#11131C] dark:hover:text-white"
                                  title="Copy prompt"
                                >
                                  {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMsgId(msg.id);
                                    setEditingText(msg.content);
                                  }}
                                  className="p-1 text-[#64708A] hover:text-[#11131C] dark:hover:text-white"
                                  title="Edit message"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )
                        ) : (
                          <div className="space-y-2.5">
                            <MarkdownRenderer content={msg.content} />

                            {msg.sources.length > 0 && (
                              <div className="pt-2 border-t border-[#E2E6F0] dark:border-[#1E2340] space-y-1.5">
                                <div className="text-[11px] font-medium text-[#64708A] dark:text-[#8E96B8]">
                                  Sources
                                </div>
                                <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                                  {msg.sources.map((src, sIdx) => (
                                    <a
                                      key={`${src.url}-${sIdx}`}
                                      href={src.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-xs text-[#6D28D9] dark:text-[#22D3EE] hover:underline max-w-[260px] truncate"
                                    >
                                      <span className="font-mono text-[11px] opacity-75">{sIdx + 1}.</span>
                                      <span className="truncate">{src.title || src.url}</span>
                                      <ExternalLink className="w-3 h-3 shrink-0" />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-1 pt-0.5 text-[#64708A] dark:text-[#8E96B8]">
                              <button
                                type="button"
                                onClick={() => void handleCopy(msg.id, msg.content)}
                                className="p-1.5 rounded-md hover:bg-[#E7EAF5] dark:hover:bg-[#171B36] hover:text-[#11131C] dark:hover:text-white transition-colors"
                                title="Copy response"
                              >
                                {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleSpeak(msg)}
                                disabled={loadingTtsId === msg.id}
                                className="p-1.5 rounded-md hover:bg-[#E7EAF5] dark:hover:bg-[#171B36] hover:text-[#11131C] dark:hover:text-white transition-colors"
                                title={speakingMsgId === msg.id ? 'Stop audio' : 'Read aloud'}
                              >
                                {loadingTtsId === msg.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : speakingMsgId === msg.id ? (
                                  <VolumeX className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#22D3EE]" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => void onRegenerate(idx)}
                                disabled={streaming}
                                className="p-1.5 rounded-md hover:bg-[#E7EAF5] dark:hover:bg-[#171B36] hover:text-[#11131C] dark:hover:text-white transition-colors disabled:opacity-40"
                                title="Regenerate response"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void onSaveToLibrary(msg)}
                                className="p-1.5 rounded-md hover:bg-[#E7EAF5] dark:hover:bg-[#171B36] hover:text-[#11131C] dark:hover:text-white transition-colors"
                                title="Save to Library"
                              >
                                <Bookmark className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void onFeedback(msg, 'up')}
                                className={`p-1.5 rounded-md hover:bg-[#E7EAF5] dark:hover:bg-[#171B36] transition-colors ${
                                  msg.feedback === 'up' ? 'text-emerald-500' : ''
                                }`}
                                title="Helpful"
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void onFeedback(msg, 'down')}
                                className={`p-1.5 rounded-md hover:bg-[#E7EAF5] dark:hover:bg-[#171B36] transition-colors ${
                                  msg.feedback === 'down' ? 'text-red-500' : ''
                                }`}
                                title="Needs improvement"
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>
                              <span className="ml-2 text-[11px] text-[#7A82A0] dark:text-[#6E769A] font-mono tabular-nums">
                                {msg.model} · ~{msg.tokenEstimate} tok
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {streaming && (
                  <div className="flex gap-3.5">
                    <div className="mt-0.5 shrink-0">
                      <BrandLogo size={26} />
                    </div>
                    <div className="flex-1 min-w-0">
                      {streamingText ? (
                        <MarkdownRenderer content={streamingText} />
                      ) : (
                        <div className="flex items-center gap-2 text-xs text-[#64708A] dark:text-[#8E96B8] py-1">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{webSearch ? 'Searching the web and drafting…' : 'Thinking…'}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div ref={scrollEndRef} />
              </div>
            )}
          </div>

          {/* Composer Dock */}
          <div className="pt-3 shrink-0">
            <div className="max-w-[920px] mx-auto rounded-2xl border border-[#DCE0EE] dark:border-[#24294A] bg-white dark:bg-[#0F1224] shadow-lg shadow-black/5 dark:shadow-black/30 focus-within:border-[#7C3AED]/70 transition-colors">
              {/* Hidden file & image inputs */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,application/pdf,.txt,.csv,.json,.md"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    void onAddFiles(e.target.files);
                    e.target.value = '';
                  }
                }}
                className="hidden"
              />
              <input
                ref={imageInputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    void onAddFiles(e.target.files);
                    e.target.value = '';
                  }
                }}
                className="hidden"
              />

              {/* Attachment previews */}
              {attachments.length > 0 && (
                <div className="px-4 pt-3 flex flex-wrap gap-2">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#E2E6F0] dark:border-[#282E52] bg-[#F5F7FC] dark:bg-[#171B36] text-xs"
                    >
                      {att.previewUrl ? (
                        <img src={att.previewUrl} alt={att.name} className="w-6 h-6 rounded object-cover" />
                      ) : att.mimeType.startsWith('image/') ? (
                        <ImageIcon className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#22D3EE]" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#22D3EE]" />
                      )}
                      <span className="max-w-[140px] truncate">{att.name}</span>
                      <span className="text-[11px] text-[#7A82A0] font-mono tabular-nums">{formatBytes(att.size)}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveAttachment(att.id)}
                        className="text-[#64708A] hover:text-red-500"
                        aria-label={`Remove ${att.name}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-start gap-2.5 px-4 pt-3 pb-1.5">
                <Sparkles className="w-4 h-4 text-[#7C3AED] dark:text-[#A855F7] mt-1 shrink-0" />
                <textarea
                  ref={textareaRef}
                  value={promptDraft}
                  onChange={(e) => onChangePromptDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  placeholder={activeAssistant ? `Message ${activeAssistant.name}...` : 'Message DEVOUR AI...'}
                  className="flex-1 bg-transparent text-sm text-[#11131C] dark:text-[#EEF0FA] placeholder:text-[#7A82A0] dark:placeholder:text-[#757DA3] focus:outline-none resize-none max-h-40"
                />
              </div>

              <div className="px-3 pb-2.5 pt-1 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Attach file or PDF"
                    className="h-8 w-8 rounded-lg text-[#5B647A] dark:text-[#9CA4C8] hover:bg-[#F0F2FA] dark:hover:bg-[#191E3A] hover:text-[#11131C] dark:hover:text-white inline-flex items-center justify-center transition-colors"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    title="Analyze image or screenshot"
                    className="h-8 w-8 rounded-lg text-[#5B647A] dark:text-[#9CA4C8] hover:bg-[#F0F2FA] dark:hover:bg-[#191E3A] hover:text-[#11131C] dark:hover:text-white inline-flex items-center justify-center transition-colors"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onToggleWebSearch}
                    title="Toggle live web search grounding"
                    className={`h-8 w-8 rounded-lg inline-flex items-center justify-center transition-colors ${
                      webSearch
                        ? 'bg-[#06B6D4]/15 text-[#0891B2] dark:text-[#22D3EE]'
                        : 'text-[#5B647A] dark:text-[#9CA4C8] hover:bg-[#F0F2FA] dark:hover:bg-[#191E3A] hover:text-[#11131C] dark:hover:text-white'
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                  </button>

                  <div className="h-4 w-px bg-[#DCE0EE] dark:bg-[#232848] mx-1" />

                  {/* Tools dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setToolsMenuOpen((v) => !v)}
                      className="h-8 px-2.5 rounded-lg border border-[#DCE0EE] dark:border-[#242A4C] bg-[#F5F7FC] dark:bg-[#151933] text-xs font-medium text-[#374151] dark:text-[#D9DFFA] hover:border-[#7C3AED]/50 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Wrench className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A855F7]" />
                      <span>Tools</span>
                      <ChevronDown className="w-3 h-3 opacity-70" />
                    </button>

                    {toolsMenuOpen && (
                      <>
                        <div className="fixed inset-0 z-20" onClick={() => setToolsMenuOpen(false)} />
                        <div className="absolute left-0 bottom-10 w-60 z-30 rounded-xl border border-[#DCE0EE] dark:border-[#262C52] bg-white dark:bg-[#101326] shadow-2xl p-2 space-y-2">
                          <div className="px-2 pt-1 text-[11px] font-medium text-[#64708A] dark:text-[#8E96B8]">
                            Response Speed
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {(['instant', 'balanced', 'deep'] as const).map((mode) => (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => {
                                  onChangeSpeedMode(mode);
                                  setToolsMenuOpen(false);
                                }}
                                className={`h-7 rounded-lg text-[11px] font-medium capitalize transition-colors ${
                                  speedMode === mode
                                    ? 'bg-[#7C3AED] text-white'
                                    : 'bg-[#F2F4FA] dark:bg-[#181D3A] text-[#4B5568] dark:text-[#A6AED2] hover:text-[#11131C] dark:hover:text-white'
                                }`}
                              >
                                {mode}
                              </button>
                            ))}
                          </div>
                          <div className="border-t border-[#E2E6F0] dark:border-[#1E2340] pt-1.5 space-y-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                onToggleWebSearch();
                                setToolsMenuOpen(false);
                              }}
                              className="w-full px-2 py-1.5 rounded-lg text-xs text-left flex items-center justify-between hover:bg-[#F2F4FA] dark:hover:bg-[#181D3A]"
                            >
                              <span className="inline-flex items-center gap-2">
                                <Globe className="w-3.5 h-3.5 text-[#22D3EE]" />
                                Web Search
                              </span>
                              <span className="text-[11px] text-[#64708A]">{webSearch ? 'On' : 'Off'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setToolsMenuOpen(false);
                                onSelectView('memory');
                              }}
                              className="w-full px-2 py-1.5 rounded-lg text-xs text-left flex items-center gap-2 hover:bg-[#F2F4FA] dark:hover:bg-[#181D3A]"
                            >
                              <Brain className="w-3.5 h-3.5 text-[#A855F7]" />
                              Manage Memory
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setToolsMenuOpen(false);
                                onSelectView('data');
                              }}
                              className="w-full px-2 py-1.5 rounded-lg text-xs text-left flex items-center gap-2 hover:bg-[#F2F4FA] dark:hover:bg-[#181D3A]"
                            >
                              <BarChart3 className="w-3.5 h-3.5 text-[#818CF8]" />
                              Data Analysis
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {speedMode !== 'instant' && (
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#7C3AED] dark:text-[#C4B5FD] ml-1 capitalize">
                      <Zap className="w-3 h-3" />
                      {speedMode}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleToggleRecord()}
                    disabled={transcribing}
                    title={recording ? 'Stop recording' : 'Voice dictation'}
                    className={`h-9 w-9 rounded-xl inline-flex items-center justify-center transition-colors ${
                      recording
                        ? 'bg-red-500/15 text-red-500'
                        : 'text-[#5B647A] dark:text-[#9CA4C8] hover:bg-[#F0F2FA] dark:hover:bg-[#191E3A] hover:text-[#11131C] dark:hover:text-white'
                    }`}
                  >
                    {transcribing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : recording ? (
                      <MicOff className="w-4 h-4" />
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                  </button>

                  {streaming ? (
                    <button
                      type="button"
                      onClick={onStop}
                      className="h-9 px-3 rounded-xl bg-[#1E2235] dark:bg-white text-white dark:text-[#0B0D18] text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      Stop
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void onSend()}
                      disabled={!promptDraft.trim() && attachments.length === 0}
                      className="h-9 w-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] hover:brightness-110 disabled:opacity-35 text-white inline-flex items-center justify-center shadow-md shadow-[#7C3AED]/30 transition-all shrink-0"
                      aria-label="Send message"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Rail Panel (shown on Home dashboard screen on desktop) */}
        {!hasContent && !loadingMessages && (
          <aside className="hidden xl:flex flex-col gap-3.5 w-[292px] shrink-0 overflow-y-auto pb-0.5">
            {/* Top-Right Violet-Bordered Model Center Card */}
            <div className="relative overflow-hidden rounded-2xl border border-[#7C3AED]/35 dark:border-[#7C3AED]/45 bg-gradient-to-br from-white via-[#F5F2FF] to-[#EEF4FF] dark:from-[#171133] dark:via-[#111329] dark:to-[#0C142B] p-4 shadow-lg shadow-[#7C3AED]/10">
              <WorkspaceCrownGraphic className="pointer-events-none absolute -right-1 top-6 opacity-80" />
              <div className="relative z-10 space-y-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#7C3AED]/15 dark:bg-[#7C3AED]/25 flex items-center justify-center text-[#D97706] dark:text-[#FBBF24]">
                  <Crown className="w-4 h-4" />
                </div>
                <div className="space-y-1 max-w-[185px]">
                  <h2 className="font-display text-sm font-semibold text-[#11131C] dark:text-white">
                    Model Center
                  </h2>
                  <p className="text-[11.5px] leading-relaxed text-[#525B72] dark:text-[#A4ADD0]">
                    {connectedProviders.length > 0
                      ? `${models.length} active models across ${connectedProviders.length} connected provider${connectedProviders.length === 1 ? '' : 's'}.`
                      : `${models.length} active models ready in your workspace.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectView('explore')}
                  className="w-full h-9 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#4F46E5] hover:brightness-110 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-md shadow-[#7C3AED]/25 transition-all"
                >
                  Explore Models
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* AI Assistants Card */}
            <div className="rounded-2xl border border-[#E2E6F0] dark:border-[#1E2342] bg-white/85 dark:bg-[#0D1022]/90 backdrop-blur-md p-3.5 space-y-2.5 flex-1 min-h-0 flex flex-col">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="font-display text-sm font-semibold text-[#11131C] dark:text-white">
                  AI Assistants
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectView('assistants')}
                  className="text-[11px] text-[#64708A] dark:text-[#9CA4C8] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                >
                  See all
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="space-y-2">
                {railAssistants.map(({ assistant, icon: Icon, boxStyle }) => (
                  <button
                    key={assistant.id}
                    type="button"
                    onClick={() => {
                      onLaunchAssistant(assistant);
                      textareaRef.current?.focus();
                    }}
                    className="w-full p-2.5 rounded-xl border border-[#E4E8F2] dark:border-[#202648] bg-[#F8F9FD] dark:bg-[#12162E] hover:border-[#7C3AED]/55 hover:bg-white dark:hover:bg-[#171C3A] transition-all flex items-center gap-2.5 text-left group"
                  >
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${boxStyle}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate text-[#11131C] dark:text-white">
                        {assistant.name}
                      </div>
                      <div className="text-[11px] truncate text-[#64708A] dark:text-[#8E96B8]">
                        {assistant.description || 'Custom AI assistant'}
                      </div>
                    </div>
                    <ArrowRightCircle className="w-4 h-4 text-[#7A82A0] dark:text-[#6E77A0] group-hover:text-[#7C3AED] dark:group-hover:text-[#A855F7] shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            {/* Provider Status Card with live latency sparkline */}
            <button
              type="button"
              onClick={() => onSelectView('analytics')}
              className="rounded-2xl border border-[#D4EFE5] dark:border-[#1B3A35] bg-gradient-to-br from-[#F4FCF8] to-white dark:from-[#0C1D1B] dark:to-[#0B1020] hover:border-emerald-400/50 transition-colors p-3.5 flex items-center justify-between gap-3 text-left"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-xs font-semibold text-[#11131C] dark:text-white">
                  Provider Status
                </div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 truncate">
                  {connectedProviders.length > 0
                    ? `${connectedProviders.map((p) => p.name.replace('Google ', '')).join(', ')} ready`
                    : `${models.length} models available`}
                </div>
              </div>
              <svg width="88" height="30" viewBox="0 0 88 30" fill="none" className="shrink-0" aria-hidden="true">
                <path
                  d={sparklinePath}
                  stroke="#10B981"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </aside>
        )}
      </div>

      {/* Quick Conversation Search Modal */}
      {quickSearchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
          onClick={() => setQuickSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#DCE0EE] dark:border-[#262C52] bg-white dark:bg-[#0F1224] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[#E2E6F0] dark:border-[#1E2340] flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[#64708A] dark:text-[#8E96B8]" />
              <input
                autoFocus
                type="text"
                value={quickSearchQuery}
                onChange={(e) => setQuickSearchQuery(e.target.value)}
                placeholder="Jump to a conversation..."
                className="flex-1 bg-transparent text-sm text-[#11131C] dark:text-white placeholder:text-[#7A82A0] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuickSearchOpen(false)}
                className="p-1 rounded text-[#64708A] hover:text-[#11131C] dark:hover:text-white"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {quickSearchMatches.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#64708A] dark:text-[#8E96B8]">
                  No conversations match your search.
                </div>
              ) : (
                quickSearchMatches.map((conv) => (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      onSelectConversation(conv.id);
                      onSelectView('chat');
                      setQuickSearchOpen(false);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-[#F2F4FA] dark:hover:bg-[#171B36] flex items-center gap-2.5 text-left transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#7C3AED] dark:text-[#A855F7] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate text-[#11131C] dark:text-white">
                        {conv.title}
                      </div>
                      <div className="text-[11px] truncate text-[#64708A] dark:text-[#8E96B8]">
                        {conv.preview || conv.model}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
