import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Moon, Sun, ShieldCheck, Globe, FileText, Code2, Mic, BarChart3, Bot, Brain } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { ModelSpec, ThemeMode } from '../types/devour';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  models: ModelSpec[];
  onSignIn: () => Promise<void>;
  authBusy: boolean;
  authError: string;
  isAuthenticated: boolean;
  onOpenWorkspace: () => void;
}

const HERO_IMG = '/src/assets/images/hero_devour_workspace_1798027643280.jpg';
const PRISM_IMG = '/src/assets/images/feature_intelligence_glass_1798027644796.jpg';
const VOICE_IMG = '/src/assets/images/feature_voice_acoustics_1798027643142.jpg';
const MEMORY_IMG = '/src/assets/images/feature_memory_archive_1798027644501.jpg';

const CAPABILITY_LIST = [
  {
    num: '01.',
    icon: Globe,
    title: 'Grounded Web Research',
    detail: 'Live search synthesis with clickable URL citations extracted directly from verified sources.',
  },
  {
    num: '02.',
    icon: FileText,
    title: 'Document & Vision Intelligence',
    detail: 'Upload PDFs, images, JSON, Markdown, TXT, or CSV spreadsheets for OCR, summarization, and Q&A.',
  },
  {
    num: '03.',
    icon: Code2,
    title: 'Programming & Architecture',
    detail: 'Streaming code generation, debugging, refactoring, and clean copyable syntax blocks.',
  },
  {
    num: '04.',
    icon: BarChart3,
    title: 'CSV & Spreadsheet Analytics',
    detail: 'Instant client-side statistical summaries, missing-value detection, charts, and AI commentary.',
  },
  {
    num: '05.',
    icon: Bot,
    title: 'Custom AI Assistants',
    detail: 'Build reusable personas with tailored instructions, knowledge notes, model defaults, and tool access.',
  },
  {
    num: '06.',
    icon: ShieldCheck,
    title: 'Private by Architecture',
    detail: 'Per-user database rules, verified server tokens, server-side API credentials, and data export controls.',
  },
];

function ResilientImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#191C24] via-[#13151B] to-[#0E1016] flex items-center justify-center`}
      >
        <BrandLogo size={40} />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function LandingPage({
  theme,
  onToggleTheme,
  models,
  onSignIn,
  authBusy,
  authError,
  isAuthenticated,
  onOpenWorkspace,
}: LandingPageProps) {
  const primaryAction = isAuthenticated ? onOpenWorkspace : () => void onSignIn();

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111318] dark:bg-[#0E0F12] dark:text-[#EDEEF2] transition-colors">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E4E7EC] dark:border-[#1E2129] bg-[#F7F8FA]/85 dark:bg-[#0E0F12]/85 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0"
          >
            <BrandLogo size={26} />
            <span>DEVOUR AI</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525866] dark:text-[#A3AAB8]">
            <a href="#capabilities" className="hover:text-[#111318] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
            <a href="#architecture" className="hover:text-[#111318] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Architecture
            </a>
            <a href="#models" className="hover:text-[#111318] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Models
            </a>
            <a href="#security" className="hover:text-[#111318] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Security
            </a>
          </nav>

          <button
            type="button"
            onClick={primaryAction}
            disabled={authBusy}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {isAuthenticated ? 'Open Workspace' : authBusy ? 'Signing in…' : 'Continue with Google'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Split Section */}
        <section className="max-w-[1200px] mx-auto px-6 pt-16 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center space-y-6"
            >
              <p className="text-xs font-medium tracking-wide text-[#6D28D9] dark:text-[#22D3EE]">
                Think Beyond. Create Without Limits.
              </p>

              <h1 className="font-display text-[clamp(2.35rem,4.4vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.03em] [text-wrap:balance]">
                One quiet workspace for serious AI work.
              </h1>

              <p className="text-base leading-relaxed text-[#525866] dark:text-[#9CA3B4] max-w-[54ch]">
                Stream real-time answers, ground research in live web citations, analyze PDFs and spreadsheets, manage persistent semantic memory, speak naturally, and orchestrate custom assistants in a fast cloud workspace built to stay light on your hardware.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={primaryAction}
                  disabled={authBusy}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {isAuthenticated ? 'Enter DEVOUR AI Workspace' : authBusy ? 'Connecting account…' : 'Start with Google'}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#capabilities"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-lg border border-[#D8DCE4] dark:border-[#2A2F3A] text-[#1D222B] dark:text-[#E2E6F0] hover:bg-[#ECEEF3] dark:hover:bg-[#171A21] transition-colors whitespace-nowrap shrink-0"
                >
                  Explore capabilities
                </a>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label="Toggle color theme"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D8DCE4] dark:border-[#2A2F3A] text-[#525866] dark:text-[#A3AAB8] hover:text-[#111318] dark:hover:text-white transition-colors shrink-0"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>

              {authError && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {authError}
                </p>
              )}

              <div className="pt-4 border-t border-[#E4E7EC] dark:border-[#1E2129] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6B7280] dark:text-[#8E96A6]">
                <span>Streaming SSE responses</span>
                <span aria-hidden="true">·</span>
                <span>Server-side AI keys</span>
                <span aria-hidden="true">·</span>
                <span>Cloud Firestore persistence</span>
                <span aria-hidden="true">·</span>
                <span>Installable PWA</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="h-full rounded-xl overflow-hidden border border-[#E4E7EC] dark:border-[#23262F] bg-[#14161C]">
                <ResilientImage
                  src={HERO_IMG}
                  alt="Minimalist dark graphite desk overlooking dusk studio glass"
                  className="w-full h-[340px] sm:h-[420px] lg:h-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Asymmetric Visual Architecture Showcase */}
        <section id="architecture" className="border-t border-[#E4E7EC] dark:border-[#1E2129] py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] [text-wrap:balance]">
                Multimodal depth, engineered without clutter.
              </h2>
              <p className="text-sm sm:text-base text-[#525866] dark:text-[#9CA3B4] leading-relaxed">
                Every subsystem runs on lean cloud models and clean browser interfaces so your workspace stays responsive even on 8 GB laptops.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              <div className="md:col-span-7 rounded-xl overflow-hidden border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] flex flex-col">
                <div className="aspect-[16/9] overflow-hidden bg-[#101217]">
                  <ResilientImage
                    src={PRISM_IMG}
                    alt="Layered smoked obsidian optical glass prisms refracting violet and cyan light"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2 flex-1">
                  <h3 className="font-display text-xl font-semibold tracking-tight">
                    Multi-Model Routing & Grounded Search
                  </h3>
                  <p className="text-sm text-[#525866] dark:text-[#9CA3B4] leading-relaxed">
                    Switch cleanly between balanced, ultra-fast, and deep-reasoning models mid-conversation. Toggle live web search to pull cited, verifiable references into any thread.
                  </p>
                </div>
              </div>

              <div className="md:col-span-5 rounded-xl overflow-hidden border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] flex flex-col">
                <div className="aspect-[4/3] overflow-hidden bg-[#101217]">
                  <ResilientImage
                    src={VOICE_IMG}
                    alt="Minimalist matte-black studio microphone against fluted acoustic baffles"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#6D28D9] dark:text-[#22D3EE]">
                    <Mic className="w-3.5 h-3.5" />
                    <span>Speech-to-Text & Neural Playback</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold tracking-tight">
                    Natural Voice Conversations
                  </h3>
                  <p className="text-sm text-[#525866] dark:text-[#9CA3B4] leading-relaxed">
                    Dictate questions straight from your microphone and listen to replies synthesized with selectable voices.
                  </p>
                </div>
              </div>

              <div className="md:col-span-5 rounded-xl overflow-hidden border border-[#E4E7EC] dark:border-[#23262F] bg-white dark:bg-[#15171C] flex flex-col">
                <div className="aspect-[4/3] overflow-hidden bg-[#101217]">
                  <ResilientImage
                    src={MEMORY_IMG}
                    alt="Machined graphite indexing blocks and quartz lenses arranged on slate"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#6D28D9] dark:text-[#22D3EE]">
                    <Brain className="w-3.5 h-3.5" />
                    <span>Semantic Embedding Retrieval</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold tracking-tight">
                    User-Approved Persistent Memory
                  </h3>
                  <p className="text-sm text-[#525866] dark:text-[#9CA3B4] leading-relaxed">
                    Save preferences, technical stacks, and context once. DEVOUR AI ranks and injects only relevant memories you approve.
                  </p>
                </div>
              </div>

              <div id="capabilities" className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#E4E7EC] dark:bg-[#23262F] border border-[#E4E7EC] dark:border-[#23262F] rounded-xl overflow-hidden">
                {CAPABILITY_LIST.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="bg-white dark:bg-[#15171C] p-6 space-y-2.5 flex flex-col"
                    >
                      <div className="flex items-center justify-between text-[#6B7280] dark:text-[#8E96A6]">
                        <span className="font-mono text-xs tabular-nums">{item.num}</span>
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="font-display text-base font-semibold tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#525866] dark:text-[#9CA3B4] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Active Model Registry Section */}
        <section id="models" className="border-t border-[#E4E7EC] dark:border-[#1E2129] py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.025em]">
                  Active Model Center
                </h2>
                <p className="text-sm text-[#525866] dark:text-[#9CA3B4]">
                  Only real cloud models verified on the backend appear in the selector.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#E4E7EC] dark:border-[#23262F] rounded-xl bg-white dark:bg-[#15171C]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E7EC] dark:border-[#23262F] text-xs font-medium text-[#6B7280] dark:text-[#8E96A6]">
                    <th className="py-3.5 px-5">Model</th>
                    <th className="py-3.5 px-5">Profile</th>
                    <th className="py-3.5 px-5">Capabilities</th>
                    <th className="py-3.5 px-5">Reasoning Default</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC] dark:divide-[#1F232C] text-sm">
                  {models.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#191C23] transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-medium text-[#111318] dark:text-[#EDEEF2]">{m.name}</div>
                        <div className="font-mono text-xs text-[#6B7280] dark:text-[#8E96A6] mt-0.5">{m.id}</div>
                      </td>
                      <td className="py-4 px-5 text-[#525866] dark:text-[#A3AAB8]">{m.tier}</td>
                      <td className="py-4 px-5 text-[#525866] dark:text-[#A3AAB8]">
                        {m.capabilities.join(' · ')}
                      </td>
                      <td className="py-4 px-5 font-mono text-xs text-[#6B7280] dark:text-[#9CA3B4] capitalize">
                        {m.defaultThinkingLevel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Security & Architectural Foundation */}
        <section id="security" className="border-t border-[#E4E7EC] dark:border-[#1E2129] py-20">
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.025em] [text-wrap:balance]">
                Zero-trust boundaries from browser to model.
              </h2>
              <p className="text-sm text-[#525866] dark:text-[#9CA3B4] leading-relaxed">
                External documents, uploaded CSV files, and web search snippets are isolated as untrusted data. Credentials remain strictly server-side.
              </p>
            </div>
            <div className="lg:col-span-7 divide-y divide-[#E4E7EC] dark:divide-[#23262F] border-t border-b border-[#E4E7EC] dark:border-[#23262F]">
              {[
                {
                  title: 'Cryptographic Session Verification',
                  desc: 'Every AI endpoint verifies the caller’s Firebase ID token before invoking upstream models.',
                },
                {
                  title: 'Owner-Isolated Persistence',
                  desc: 'Conversations, memories, custom assistants, and saved library notes are enforced per user by Firestore security rules.',
                },
                {
                  title: 'Request Rate Limiting & Validation',
                  desc: 'Per-user sliding-window limits, strict schema validation, MIME allowlists, and bounded payload sizes protect uptime.',
                },
                {
                  title: 'Full User Portability',
                  desc: 'Export your complete conversation history, memories, assistants, and saved library as JSON at any time.',
                },
              ].map((row) => (
                <div key={row.title} className="py-5 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
                  <div className="sm:w-64 shrink-0 font-medium text-sm">{row.title}</div>
                  <div className="text-sm text-[#525866] dark:text-[#9CA3B4] leading-relaxed">{row.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E4E7EC] dark:border-[#1E2129] py-10">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7280] dark:text-[#8E96A6]">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={20} />
            <span className="font-display font-medium text-[#111318] dark:text-[#EDEEF2]">DEVOUR AI</span>
            <span aria-hidden="true">·</span>
            <span>Think Beyond. Create Without Limits.</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#capabilities" className="hover:text-[#111318] dark:hover:text-white transition-colors">Capabilities</a>
            <a href="#models" className="hover:text-[#111318] dark:hover:text-white transition-colors">Models</a>
            <a href="#security" className="hover:text-[#111318] dark:hover:text-white transition-colors">Security</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
