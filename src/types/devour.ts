export type ModelId = string;
export type ProviderKey = 'gemini' | 'openai';
export type VoiceId = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
export type ThemeMode = 'dark' | 'light';

export type WorkspaceView =
  | 'chat'
  | 'explore'
  | 'assistants'
  | 'memory'
  | 'data'
  | 'library'
  | 'settings'
  | 'analytics';

export interface ProviderStatus {
  id: ProviderKey;
  name: string;
  configured: boolean;
  note: string;
}

export interface ModelSpec {
  id: ModelId;
  name: string;
  provider: string;
  providerKey: ProviderKey;
  tier: 'Balanced' | 'Fast' | 'Deep';
  description: string;
  capabilities: string[];
  contextLabel: string;
  defaultThinkingLevel: string;
  available: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'user';
  theme: ThemeMode;
  language: string;
  defaultModel: ModelId;
  defaultVoice: VoiceId;
  personalization: string;
  memoryEnabled: boolean;
  notificationsEnabled: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Conversation {
  id: string;
  ownerId: string;
  title: string;
  model: ModelId;
  assistantId: string;
  assistantName: string;
  archived: boolean;
  pinned: boolean;
  messageCount: number;
  preview: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CitationSource {
  url: string;
  title: string;
}

export interface ChatMessage {
  id: string;
  ownerId: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  model: string;
  sources: CitationSource[];
  attachmentNames: string[];
  feedback: 'none' | 'up' | 'down';
  tokenEstimate: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MemoryCategory = 'preference' | 'fact' | 'workflow' | 'context';

export interface MemoryItem {
  id: string;
  ownerId: string;
  title: string;
  content: string;
  category: MemoryCategory;
  enabled: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomAssistant {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  instructions: string;
  model: ModelId;
  webSearchEnabled: boolean;
  memoryEnabled: boolean;
  knowledgeNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SavedItemType = 'response' | 'research' | 'document' | 'code' | 'data';

export interface SavedItem {
  id: string;
  ownerId: string;
  itemType: SavedItemType;
  title: string;
  content: string;
  sourceConversationId: string;
  tags: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type UsageFeature = 'chat' | 'search' | 'vision' | 'voice' | 'tts' | 'data' | 'embedding';

export interface UsageLog {
  id: string;
  ownerId: string;
  model: string;
  feature: UsageFeature;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  createdAt?: unknown;
}

export interface LocalAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  data?: string; // base64 for image / pdf
  textContent?: string; // extracted text for txt/csv/json/md
  previewUrl?: string; // local objectURL for image preview
}

export const ADMIN_EMAIL = 'tamilarasuvelu44@gmail.com';

export const DEFAULT_MODELS: ModelSpec[] = [
  {
    id: 'gemini-helium',
    name: 'Gemini Helium',
    provider: 'Google Gemini',
    providerKey: 'gemini',
    tier: 'Balanced',
    description:
      'Flagship conversational model for reasoning, coding, multimodal vision, PDF analysis, and live Google Search grounding.',
    capabilities: ['Streaming', 'Web Search', 'Vision', 'Documents', 'Code', 'Reasoning'],
    contextLabel: 'Long context',
    defaultThinkingLevel: 'minimal',
    available: true,
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash Lite',
    provider: 'Google Gemini',
    providerKey: 'gemini',
    tier: 'Fast',
    description:
      'Ultra-low-latency model tuned for instant drafting, quick Q&A, summarization, and high-throughput workflows.',
    capabilities: ['Streaming', 'Web Search', 'Vision', 'Fast Drafting'],
    contextLabel: 'Long context',
    defaultThinkingLevel: 'minimal',
    available: true,
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    provider: 'Google Gemini',
    providerKey: 'gemini',
    tier: 'Deep',
    description:
      'High-depth analytical model for complex software architecture, multi-document synthesis, and rigorous technical reviews.',
    capabilities: ['Streaming', 'Web Search', 'Vision', 'Documents', 'Deep Reasoning', 'Architecture'],
    contextLabel: 'Long context',
    defaultThinkingLevel: 'high',
    available: true,
  },
];

export const VOICE_OPTIONS: Array<{ id: VoiceId; label: string; tone: string }> = [
  { id: 'Kore', label: 'Kore', tone: 'Balanced, composed' },
  { id: 'Puck', label: 'Puck', tone: 'Crisp, conversational' },
  { id: 'Charon', label: 'Charon', tone: 'Deep, measured' },
  { id: 'Fenrir', label: 'Fenrir', tone: 'Focused, direct' },
  { id: 'Zephyr', label: 'Zephyr', tone: 'Light, clear' },
];
