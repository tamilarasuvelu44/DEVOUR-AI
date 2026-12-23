import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Play,
  Upload,
  Sparkles,
  Download,
  Search,
  Check,
  Copy,
  PanelLeftOpen,
  ToggleLeft,
  ToggleRight,
  Bot,
  Brain,
  BarChart3,
  BookMarked,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { parseCsvText, toNumericValue } from '../../lib/utils/csvAnalyzer';
import { rankRelevantMemories } from '../../lib/services/aiClient';
import {
  VOICE_OPTIONS,
  type CustomAssistant,
  type MemoryCategory,
  type MemoryItem,
  type ModelId,
  type ModelSpec,
  type ProviderStatus,
  type SavedItem,
  type SavedItemType,
  type ThemeMode,
  type UsageLog,
  type UserProfile,
  type VoiceId,
} from '../../types/devour';

function ViewHeader({
  title,
  subtitle,
  sidebarOpen,
  onOpenSidebar,
  action,
}: {
  title: string;
  subtitle: string;
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  action?: React.ReactNode;
}) {
  return (
    <header className="h-14 px-5 border-b border-[#E4E7EC] dark:border-[#1E2129] flex items-center justify-between gap-4 shrink-0 bg-[#F7F8FA]/90 dark:bg-[#0E0F12]/90">
      <div className="flex items-center gap-3 min-w-0">
        {!sidebarOpen && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open sidebar"
            className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#ECEEF3] dark:hover:bg-[#191C24]"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="font-display text-sm font-semibold truncate">{title}</h1>
          <p className="hidden sm:block text-xs text-[#6B7280] dark:text-[#8E96A6] truncate">{subtitle}</p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

// ---------- Explore AI View ----------
export function ExploreView({
  sidebarOpen,
  onOpenSidebar,
  models,
  providers,
  onUsePrompt,
}: {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  models: ModelSpec[];
  providers: ProviderStatus[];
  onUsePrompt: (prompt: string, model: ModelId, webSearch: boolean) => void;
}) {
  const templates = [
    {
      title: 'Technical Code Review',
      category: 'Engineering',
      model: 'gemini-4-hydrogen' as ModelId,
      web: false,
      prompt: 'Review the following TypeScript module for performance bottlenecks, type safety gaps, and edge cases. Provide refactored code blocks.',
    },
    {
      title: 'Live Market & Research Digest',
      category: 'Research',
      model: 'gemini-helium' as ModelId,
      web: true,
      prompt: 'Summarize the latest developments in open-weights AI reasoning models and cite primary sources.',
    },
    {
      title: 'Executive Memo Draft',
      category: 'Writing',
      model: 'gemini-3.5-flash-lite' as ModelId,
      web: false,
      prompt: 'Draft a crisp 1-page technical proposal outlining project goals, milestones, resource constraints, and measurable success criteria.',
    },
    {
      title: 'SQL & Schema Architecture',
      category: 'Data',
      model: 'gemini-4-hydrogen' as ModelId,
      web: false,
      prompt: 'Design normalized tables, indexes, and access policies for a multi-workspace analytics platform.',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen bg-[#F7F8FA] dark:bg-[#0E0F12]">
      <ViewHeader
        title="Explore AI"
        subtitle="Active models and structured workflow templates"
        sidebarOpen={sidebarOpen}
        onOpenSidebar={onOpenSidebar}
      />
      <div className="flex-1 overflow-y-auto p-6 space-y-10 max-w-5xl w-full mx-auto">
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Active Models</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {models.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-5 flex flex-col gap-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold">{m.name}</h3>
                  <span className="text-xs text-[#6B7280] dark:text-[#8E96A6]">{m.tier}</span>
                </div>
                <p className="font-mono text-[11px] text-[#6D28D9] dark:text-[#22D3EE]">
                  {m.id} · {m.provider}
                </p>
                <p className="text-xs text-[#525866] dark:text-[#9CA3B4] leading-relaxed flex-1">
                  {m.description}
                </p>
                <div className="pt-2 border-t border-[#E4E7EC] dark:border-[#20242E] text-[11px] text-[#6B7280] dark:text-[#8E96A6]">
                  {m.capabilities.join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </section>

        {providers.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-lg font-semibold">Connected Providers</h2>
            <div className="divide-y divide-[#E4E7EC] dark:divide-[#1F232C] border border-[#E4E7EC] dark:border-[#23262F] rounded-xl bg-white dark:bg-[#15171C]">
              {providers.map((p) => (
                <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium">{p.name}</div>
                    <p className="text-xs text-[#525866] dark:text-[#9CA3B4] mt-0.5">{p.note}</p>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      p.configured ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#6B7280] dark:text-[#8E96A6]'
                    }`}
                  >
                    {p.configured ? 'Connected' : 'Not configured'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Workflow Templates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((t) => (
              <div
                key={t.title}
                className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-5 flex flex-col gap-3"
              >
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-sm font-semibold">{t.title}</h3>
                  <span className="text-xs text-[#6B7280] dark:text-[#8E96A6]">{t.category}</span>
                </div>
                <p className="text-xs text-[#525866] dark:text-[#9CA3B4] leading-relaxed flex-1">
                  {t.prompt}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-[11px] text-[#8E96A6]">
                    {t.model}{t.web ? ' · Web Search' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUsePrompt(t.prompt, t.model, t.web)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] dark:text-[#22D3EE] hover:underline"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Launch in chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

// ---------- Custom Assistants View ----------
export function AssistantsView({
  sidebarOpen,
  onOpenSidebar,
  assistants,
  models,
  onCreate,
  onDelete,
  onLaunch,
}: {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  assistants: CustomAssistant[];
  models: ModelSpec[];
  onCreate: (input: {
    name: string;
    description: string;
    instructions: string;
    model: ModelId;
    webSearchEnabled: boolean;
    memoryEnabled: boolean;
    knowledgeNote: string;
  }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onLaunch: (assistant: CustomAssistant) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [knowledgeNote, setKnowledgeNote] = useState('');
  const [model, setModel] = useState<ModelId>('gemini-helium');
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !instructions.trim()) return;
    setSaving(true);
    try {
      await onCreate({ name, description, instructions, model, webSearchEnabled, memoryEnabled, knowledgeNote });
      setName('');
      setDescription('');
      setInstructions('');
      setKnowledgeNote('');
      setCreating(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen bg-[#F7F8FA] dark:bg-[#0E0F12]">
      <ViewHeader
        title="Custom Assistants"
        subtitle="Configure reusable AI specialists with custom instructions and tool access"
        sidebarOpen={sidebarOpen}
        onOpenSidebar={onOpenSidebar}
        action={
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="h-8 px-3 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            {creating ? 'Close form' : 'New assistant'}
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto p-6 max-w-5xl w-full mx-auto space-y-6">
        {creating && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-[#DCE0E8] dark:border-[#262A36] bg-white dark:bg-[#15171C] p-6 space-y-4"
          >
            <h2 className="font-display text-base font-semibold">Create custom assistant</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">Name</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. TypeScript Architect"
                  className="w-full h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
                />
              </label>
              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">Default model</span>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value as ModelId)}
                  className="w-full h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block space-y-1.5 text-xs">
              <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">Short description</span>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What does this assistant specialize in?"
                className="w-full h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
              />
            </label>
            <label className="block space-y-1.5 text-xs">
              <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">System instructions</span>
              <textarea
                required
                rows={4}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Define tone, output structure, constraints, and domain expertise."
                className="w-full p-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
              />
            </label>
            <label className="block space-y-1.5 text-xs">
              <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">Knowledge note (optional)</span>
              <textarea
                rows={3}
                value={knowledgeNote}
                onChange={(e) => setKnowledgeNote(e.target.value)}
                placeholder="Paste reference docs, API conventions, or project guidelines."
                className="w-full p-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
              />
            </label>
            <div className="flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={webSearchEnabled} onChange={(e) => setWebSearchEnabled(e.target.checked)} />
                <span>Enable web search grounding</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={memoryEnabled} onChange={(e) => setMemoryEnabled(e.target.checked)} />
                <span>Include approved user memories</span>
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save assistant'}
              </button>
            </div>
          </form>
        )}

        {assistants.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D2D6E0] dark:border-[#2A2F3A] p-12 text-center space-y-3">
            <Bot className="w-7 h-7 mx-auto text-[#8E96A6]" />
            <h3 className="font-display text-base font-semibold">No custom assistants yet</h3>
            <p className="text-xs text-[#6B7280] dark:text-[#8E96A6] max-w-sm mx-auto">
              Create specialized assistants for coding reviews, research synthesis, documentation, or spreadsheet insights.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assistants.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-semibold">{a.name}</h3>
                    <p className="text-xs text-[#525866] dark:text-[#9CA3B4] mt-0.5">
                      {a.description || 'Custom specialist'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onDelete(a.id)}
                    className="p-1 text-[#6B7280] hover:text-red-500"
                    title="Delete assistant"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#6B7280] dark:text-[#8E96A6] line-clamp-3 leading-relaxed flex-1">
                  {a.instructions}
                </p>
                <div className="pt-2 border-t border-[#E4E7EC] dark:border-[#20242E] flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#8E96A6]">
                    {a.model}{a.webSearchEnabled ? ' · Search' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => onLaunch(a)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] dark:text-[#22D3EE] hover:underline"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Start chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Memory View ----------
export function MemoryView({
  sidebarOpen,
  onOpenSidebar,
  memories,
  onCreate,
  onToggle,
  onDelete,
}: {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  memories: MemoryItem[];
  onCreate: (input: { title: string; content: string; category: MemoryCategory }) => Promise<void>;
  onToggle: (id: string, enabled: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<MemoryCategory>('preference');
  const [saving, setSaving] = useState(false);
  const [testQuery, setTestQuery] = useState('');
  const [rankedIds, setRankedIds] = useState<string[] | null>(null);
  const [ranking, setRanking] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      await onCreate({ title, content, category });
      setTitle('');
      setContent('');
    } finally {
      setSaving(false);
    }
  };

  const handleSemanticTest = async () => {
    if (!testQuery.trim() || memories.length === 0) return;
    setRanking(true);
    try {
      const ids = await rankRelevantMemories(
        testQuery,
        memories.map((m) => ({ id: m.id, title: m.title, content: m.content }))
      );
      setRankedIds(ids);
    } finally {
      setRanking(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen bg-[#F7F8FA] dark:bg-[#0E0F12]">
      <ViewHeader
        title="AI Memory"
        subtitle="Manage persistent user-approved context ranked via semantic embeddings"
        sidebarOpen={sidebarOpen}
        onOpenSidebar={onOpenSidebar}
      />
      <div className="flex-1 overflow-y-auto p-6 max-w-4xl w-full mx-auto space-y-6">
        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-[#DCE0E8] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-5 space-y-3"
        >
          <h2 className="font-display text-sm font-semibold">Add memory</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g. Preferred stack)"
              className="sm:col-span-2 h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] text-xs focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MemoryCategory)}
              className="h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] text-xs focus:outline-none"
            >
              <option value="preference">Preference</option>
              <option value="fact">Fact</option>
              <option value="workflow">Workflow</option>
              <option value="context">Context</option>
            </select>
          </div>
          <textarea
            required
            rows={2}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="e.g. Prefer concise TypeScript examples with strict error handling."
            className="w-full p-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] text-xs focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save memory'}
            </button>
          </div>
        </form>

        {memories.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              placeholder="Test semantic retrieval (e.g. How should you write code?)"
              className="flex-1 h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#242833] bg-white dark:bg-[#15171C] text-xs focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void handleSemanticTest()}
              disabled={ranking}
              className="h-9 px-4 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] text-xs font-medium hover:bg-[#ECEEF3] dark:hover:bg-[#1B1E26] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#22D3EE]" />
              {ranking ? 'Ranking…' : 'Test retrieval'}
            </button>
          </div>
        )}

        {memories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D2D6E0] dark:border-[#2A2F3A] p-12 text-center space-y-2">
            <Brain className="w-7 h-7 mx-auto text-[#8E96A6]" />
            <h3 className="font-display text-base font-semibold">No saved memories</h3>
            <p className="text-xs text-[#6B7280] dark:text-[#8E96A6]">
              Only facts and preferences you explicitly add here are applied in chat.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E4E7EC] dark:divide-[#1F232C] border border-[#E4E7EC] dark:border-[#23262F] rounded-xl bg-white dark:bg-[#15171C] overflow-hidden">
            {memories.map((m) => {
              const matched = rankedIds?.includes(m.id);
              return (
                <div key={m.id} className="p-4 flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{m.title}</span>
                      <span className="text-[11px] text-[#6B7280] dark:text-[#8E96A6] capitalize">
                        · {m.category}
                      </span>
                      {matched && (
                        <span className="text-[11px] font-medium text-[#6D28D9] dark:text-[#22D3EE]">
                          · Semantic match
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#525866] dark:text-[#9CA3B4] leading-relaxed">
                      {m.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void onToggle(m.id, !m.enabled)}
                      className="text-[#6D28D9] dark:text-[#22D3EE]"
                      title={m.enabled ? 'Disable memory' : 'Enable memory'}
                    >
                      {m.enabled ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6 text-[#8E96A6]" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDelete(m.id)}
                      className="p-1 text-[#6B7280] hover:text-red-500"
                      title="Delete memory"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Data Analysis View ----------
export function DataAnalysisView({
  sidebarOpen,
  onOpenSidebar,
  onAnalyzeInChat,
}: {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  onAnalyzeInChat: (prompt: string) => void;
}) {
  const [csvText, setCsvText] = useState('');
  const [datasetName, setDatasetName] = useState('');
  const [selectedMetric, setSelectedMetric] = useState('');

  const parsed = useMemo(() => (csvText.trim() ? parseCsvText(csvText) : null), [csvText]);
  const activeMetric = selectedMetric && parsed?.numericColumns.includes(selectedMetric)
    ? selectedMetric
    : parsed?.numericColumns[0] || '';
  const labelCol = parsed?.headers.find((h) => h !== activeMetric) || parsed?.headers[0] || '';

  const chartData = useMemo(() => {
    if (!parsed || !activeMetric) return [];
    return parsed.rows.slice(0, 20).map((row, idx) => ({
      name: (row[labelCol] || `Row ${idx + 1}`).slice(0, 14),
      value: toNumericValue(row[activeMetric]),
    }));
  }, [parsed, activeMetric, labelCol]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDatasetName(file.name);
    setCsvText(await file.text());
    setSelectedMetric('');
  };

  const handleLoadSample = () => {
    setDatasetName('monthly_platform_usage.csv');
    setCsvText(
      `Month,Conversations,ActiveUsers,AvgLatencyMs,TokensK\nJan,1420,310,640,2850\nFeb,1890,420,590,3740\nMar,2340,565,540,4920\nApr,2980,710,495,6210\nMay,3650,890,460,7840\nJun,4410,1120,435,9680`
    );
    setSelectedMetric('');
  };

  const handleSendToAi = () => {
    if (!parsed) return;
    const summaryText = parsed.summary
      .map((s) =>
        s.mean !== undefined
          ? `- ${s.column}: mean=${s.mean.toFixed(2)}, min=${s.min}, max=${s.max}, missing=${s.missing}`
          : `- ${s.column}: nonEmpty=${s.nonEmpty}, missing=${s.missing}`
      )
      .join('\n');
    const previewRows = parsed.rows.slice(0, 8).map((r) => JSON.stringify(r)).join('\n');
    onAnalyzeInChat(
      `Analyze this CSV dataset (${datasetName || 'uploaded data'}, ${parsed.rows.length} rows).\n\nColumn summary:\n${summaryText}\n\nSample rows:\n${previewRows}\n\nHighlight trends, anomalies, data cleaning suggestions, and actionable insights.`
    );
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen bg-[#F7F8FA] dark:bg-[#0E0F12]">
      <ViewHeader
        title="Data Analysis"
        subtitle="Upload CSV spreadsheets for instant summaries, charts, and AI commentary"
        sidebarOpen={sidebarOpen}
        onOpenSidebar={onOpenSidebar}
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="h-8 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] text-xs font-medium hover:bg-[#ECEEF3] dark:hover:bg-[#1B1E26] whitespace-nowrap"
            >
              Load example
            </button>
            <label className="h-8 px-3 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              Upload CSV
              <input type="file" accept=".csv,text/csv" onChange={(e) => void handleFile(e)} className="hidden" />
            </label>
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto p-6 max-w-5xl w-full mx-auto space-y-6">
        {!parsed ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-dashed border-[#D2D6E0] dark:border-[#2A2F3A] p-10 text-center space-y-3">
              <BarChart3 className="w-7 h-7 mx-auto text-[#8E96A6]" />
              <h2 className="font-display text-base font-semibold">Upload or paste CSV data</h2>
              <p className="text-xs text-[#6B7280] dark:text-[#8E96A6]">
                Statistical summaries and charts render locally in your browser with zero heavy memory overhead.
              </p>
            </div>
            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Or paste raw CSV rows here…"
              className="w-full p-4 rounded-xl border border-[#DCE0E8] dark:border-[#242833] bg-white dark:bg-[#15171C] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
            />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#525866] dark:text-[#9CA3B4] font-mono tabular-nums">
                {datasetName || 'Dataset'} · {parsed.rows.length} rows · {parsed.headers.length} columns
              </div>
              <div className="flex items-center gap-2">
                {parsed.numericColumns.length > 0 && (
                  <select
                    value={activeMetric}
                    onChange={(e) => setSelectedMetric(e.target.value)}
                    className="h-8 px-2.5 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-white dark:bg-[#15171C] text-xs"
                  >
                    {parsed.numericColumns.map((col) => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={handleSendToAi}
                  className="h-8 px-3 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium whitespace-nowrap"
                >
                  Analyze with AI
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCsvText('');
                    setDatasetName('');
                  }}
                  className="h-8 px-2.5 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] text-xs"
                >
                  Clear
                </button>
              </div>
            </div>

            {chartData.length > 0 && (
              <div className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-5 space-y-3">
                <h3 className="font-display text-sm font-semibold">{activeMetric}</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(140,148,165,0.18)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8E96A6' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#8E96A6' }} />
                      <Tooltip
                        contentStyle={{
                          background: '#15171C',
                          border: '1px solid #2A2F3A',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#EDEEF2',
                        }}
                      />
                      <Bar dataKey="value" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E4E7EC] dark:border-[#23262F] text-[#6B7280] dark:text-[#8E96A6]">
                    <th className="py-3 px-4">Column</th>
                    <th className="py-3 px-4 text-right">Non-empty</th>
                    <th className="py-3 px-4 text-right">Missing</th>
                    <th className="py-3 px-4 text-right">Mean</th>
                    <th className="py-3 px-4 text-right">Min</th>
                    <th className="py-3 px-4 text-right">Max</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC] dark:divide-[#1F232C] font-mono tabular-nums">
                  {parsed.summary.map((s) => (
                    <tr key={s.column}>
                      <td className="py-2.5 px-4 font-sans font-medium">{s.column}</td>
                      <td className="py-2.5 px-4 text-right">{s.nonEmpty}</td>
                      <td className="py-2.5 px-4 text-right">{s.missing}</td>
                      <td className="py-2.5 px-4 text-right">{s.mean !== undefined ? s.mean.toFixed(2) : '—'}</td>
                      <td className="py-2.5 px-4 text-right">{s.min !== undefined ? s.min.toFixed(2) : '—'}</td>
                      <td className="py-2.5 px-4 text-right">{s.max !== undefined ? s.max.toFixed(2) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ---------- Library View ----------
export function LibraryView({
  sidebarOpen,
  onOpenSidebar,
  items,
  onDelete,
  onOpenConversation,
}: {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  items: SavedItem[];
  onDelete: (id: string) => Promise<void>;
  onOpenConversation: (conversationId: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | SavedItemType>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = items
    .filter((i) => filter === 'all' || i.itemType === filter)
    .filter((i) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return i.title.toLowerCase().includes(q) || i.content.toLowerCase().includes(q);
    });

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen bg-[#F7F8FA] dark:bg-[#0E0F12]">
      <ViewHeader
        title="Library"
        subtitle="Saved responses, research summaries, code snippets, and data reports"
        sidebarOpen={sidebarOpen}
        onOpenSidebar={onOpenSidebar}
      />
      <div className="flex-1 overflow-y-auto p-6 max-w-5xl w-full mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#8E96A6] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved items"
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-[#DCE0E8] dark:border-[#242833] bg-white dark:bg-[#15171C] text-xs focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#ECEEF3] dark:bg-[#161920] overflow-x-auto">
            {(['all', 'response', 'research', 'code', 'data'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilter(t)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize whitespace-nowrap ${
                  filter === t
                    ? 'bg-white dark:bg-[#232732] text-[#111318] dark:text-white shadow-sm'
                    : 'text-[#525866] dark:text-[#9CA3B4]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D2D6E0] dark:border-[#2A2F3A] p-12 text-center space-y-2">
            <BookMarked className="w-7 h-7 mx-auto text-[#8E96A6]" />
            <h3 className="font-display text-base font-semibold">Library is empty</h3>
            <p className="text-xs text-[#6B7280] dark:text-[#8E96A6]">
              Click the bookmark button beneath any AI response to save it here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-semibold">{item.title}</h3>
                    <span className="text-[11px] text-[#6B7280] dark:text-[#8E96A6] capitalize">
                      {item.itemType}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(item.content);
                        setCopiedId(item.id);
                        setTimeout(() => setCopiedId(null), 1600);
                      }}
                      className="p-1.5 text-[#6B7280] hover:text-[#111318] dark:hover:text-white"
                      title="Copy content"
                    >
                      {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDelete(item.id)}
                      className="p-1.5 text-[#6B7280] hover:text-red-500"
                      title="Delete saved item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#525866] dark:text-[#9CA3B4] whitespace-pre-wrap line-clamp-4 leading-relaxed">
                  {item.content}
                </p>
                {item.sourceConversationId && (
                  <button
                    type="button"
                    onClick={() => onOpenConversation(item.sourceConversationId)}
                    className="text-xs text-[#6D28D9] dark:text-[#22D3EE] hover:underline"
                  >
                    Open source conversation
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Analytics & Admin View ----------
export function AnalyticsView({
  sidebarOpen,
  onOpenSidebar,
  usageLogs,
  isAdmin,
  models,
  providers,
  conversationCount,
  memoryCount,
}: {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  usageLogs: UsageLog[];
  isAdmin: boolean;
  models: ModelSpec[];
  providers: ProviderStatus[];
  conversationCount: number;
  memoryCount: number;
}) {
  const totals = useMemo(() => {
    const input = usageLogs.reduce((acc, l) => acc + l.inputTokens, 0);
    const output = usageLogs.reduce((acc, l) => acc + l.outputTokens, 0);
    const avgLatency = usageLogs.length
      ? Math.round(usageLogs.reduce((acc, l) => acc + l.latencyMs, 0) / usageLogs.length)
      : 0;
    return { input, output, total: input + output, avgLatency };
  }, [usageLogs]);

  const byFeature = useMemo(() => {
    const map = new Map<string, number>();
    usageLogs.forEach((l) => {
      map.set(l.feature, (map.get(l.feature) || 0) + l.inputTokens + l.outputTokens);
    });
    return Array.from(map.entries()).map(([name, tokens]) => ({ name, tokens }));
  }, [usageLogs]);

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen bg-[#F7F8FA] dark:bg-[#0E0F12]">
      <ViewHeader
        title={isAdmin ? 'Admin & Usage Analytics' : 'Usage Analytics'}
        subtitle="Token consumption, feature breakdown, and latency metrics"
        sidebarOpen={sidebarOpen}
        onOpenSidebar={onOpenSidebar}
      />
      <div className="flex-1 overflow-y-auto p-6 max-w-5xl w-full mx-auto space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total requests', value: String(usageLogs.length) },
            { label: 'Estimated tokens', value: totals.total.toLocaleString() },
            { label: 'Avg latency', value: `${totals.avgLatency} ms` },
            { label: 'Saved threads / memories', value: `${conversationCount} / ${memoryCount}` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-4 space-y-1"
            >
              <div className="text-xs text-[#6B7280] dark:text-[#8E96A6]">{stat.label}</div>
              <div className="font-mono text-xl font-semibold tabular-nums">{stat.value}</div>
            </div>
          ))}
        </div>

        {byFeature.length > 0 && (
          <div className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold">Tokens by feature</h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byFeature}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(140,148,165,0.18)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8E96A6' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#8E96A6' }} />
                  <Tooltip
                    contentStyle={{
                      background: '#15171C',
                      border: '1px solid #2A2F3A',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#EDEEF2',
                    }}
                  />
                  <Bar dataKey="tokens" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-[#E4E7EC] dark:border-[#23262F]">
            <h2 className="font-display text-sm font-semibold">Model availability</h2>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E4E7EC] dark:border-[#23262F] text-[#6B7280] dark:text-[#8E96A6]">
                <th className="py-3 px-5">Model ID</th>
                <th className="py-3 px-5">Provider</th>
                <th className="py-3 px-5">Profile</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC] dark:divide-[#1F232C]">
              {models.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 px-5 font-mono">{m.id}</td>
                  <td className="py-3 px-5 text-[#525866] dark:text-[#9CA3B4]">{m.provider}</td>
                  <td className="py-3 px-5 text-[#525866] dark:text-[#9CA3B4]">{m.tier}</td>
                  <td className="py-3 px-5">{m.available ? 'Configured' : 'Unavailable'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {providers.length > 0 && (
          <div className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E7EC] dark:border-[#23262F]">
              <h2 className="font-display text-sm font-semibold">Provider connections</h2>
            </div>
            <div className="divide-y divide-[#E4E7EC] dark:divide-[#1F232C] text-xs">
              {providers.map((p) => (
                <div key={p.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm">{p.name}</div>
                    <div className="text-[#525866] dark:text-[#9CA3B4] mt-0.5">{p.note}</div>
                  </div>
                  <span className={p.configured ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-[#6B7280]'}>
                    {p.configured ? 'Connected' : 'Not configured'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Settings View ----------
export function SettingsView({
  sidebarOpen,
  onOpenSidebar,
  profile,
  models,
  theme,
  onToggleTheme,
  onSaveSettings,
  onExportData,
  onSignOut,
}: {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  profile: UserProfile | null;
  models: ModelSpec[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSaveSettings: (updates: Partial<UserProfile>) => Promise<void>;
  onExportData: () => Promise<void>;
  onSignOut: () => Promise<void>;
}) {
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [defaultModel, setDefaultModel] = useState<ModelId>(profile?.defaultModel || 'gemini-helium');
  const [defaultVoice, setDefaultVoice] = useState<VoiceId>(profile?.defaultVoice || 'Kore');
  const [language, setLanguage] = useState(profile?.language || 'en-US');
  const [personalization, setPersonalization] = useState(profile?.personalization || '');
  const [memoryEnabled, setMemoryEnabled] = useState(profile?.memoryEnabled ?? true);
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({
        displayName,
        defaultModel,
        defaultVoice,
        language,
        personalization,
        memoryEnabled,
        theme,
      });
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen bg-[#F7F8FA] dark:bg-[#0E0F12]">
      <ViewHeader
        title="Settings"
        subtitle="Account profile, personalization, voice defaults, and privacy controls"
        sidebarOpen={sidebarOpen}
        onOpenSidebar={onOpenSidebar}
      />
      <div className="flex-1 overflow-y-auto p-6 max-w-3xl w-full mx-auto space-y-6">
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">Display name</span>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">Language</span>
              <input
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">Default AI model</span>
              <select
                value={defaultModel}
                onChange={(e) => setDefaultModel(e.target.value as ModelId)}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none"
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">Voice playback</span>
              <select
                value={defaultVoice}
                onChange={(e) => setDefaultVoice(e.target.value as VoiceId)}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none"
              >
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>{v.label} — {v.tone}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5 text-xs">
            <span className="font-medium text-[#525866] dark:text-[#A3AAB8]">Personalization instructions</span>
            <textarea
              rows={3}
              value={personalization}
              onChange={(e) => setPersonalization(e.target.value)}
              placeholder="Optional instructions included in your chats (tone, role, preferred code style)."
              className="w-full p-3 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] bg-[#F7F8FA] dark:bg-[#0E0F12] focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E4E7EC] dark:border-[#20242E]">
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={memoryEnabled}
                onChange={(e) => setMemoryEnabled(e.target.checked)}
              />
              <span>Apply approved AI memories in conversations</span>
            </label>
            <button
              type="button"
              onClick={onToggleTheme}
              className="px-3 py-1.5 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] text-xs font-medium"
            >
              Theme: {theme === 'dark' ? 'Dark graphite' : 'Light neutral'}
            </button>
          </div>

          <div className="flex items-center justify-end gap-3">
            {savedFlag && <span className="text-xs text-emerald-500">Preferences saved</span>}
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save settings'}
            </button>
          </div>
        </form>

        <div className="rounded-xl border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-semibold">Data portability & session</h2>
            <p className="text-xs text-[#6B7280] dark:text-[#8E96A6] mt-0.5">
              Download all your conversations, memories, assistants, and saved library items as JSON.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void onExportData()}
              className="h-9 px-3.5 rounded-lg border border-[#DCE0E8] dark:border-[#2A2F3A] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#ECEEF3] dark:hover:bg-[#1B1E26]"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="h-9 px-3.5 rounded-lg border border-red-300 dark:border-red-900/60 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
