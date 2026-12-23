import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Home,
  MessageSquare,
  Compass,
  Bot,
  Brain,
  BarChart3,
  Folder,
  Settings,
  Archive,
  Trash2,
  Pencil,
  Check,
  X,
  LogOut,
  Moon,
  Sun,
  PanelLeftClose,
  Pin,
  ChevronDown,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import type {
  Conversation,
  ThemeMode,
  UserProfile,
  WorkspaceView,
} from '../../types/devour';

interface SidebarProps {
  open: boolean;
  onCloseMobile: () => void;
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onRenameConversation: (id: string, title: string) => Promise<void>;
  onToggleArchiveConversation: (id: string, archived: boolean) => Promise<void>;
  onTogglePinConversation: (id: string, pinned: boolean) => Promise<void>;
  onDeleteConversation: (id: string) => Promise<void>;
  theme: ThemeMode;
  onToggleTheme: () => void;
  profile: UserProfile | null;
  isAdmin: boolean;
  onSignOut: () => Promise<void>;
}

function formatRelativeTime(ts: unknown): string {
  if (!ts) return '';
  let ms = 0;
  if (typeof ts === 'number') {
    ms = ts;
  } else if (ts instanceof Date) {
    ms = ts.getTime();
  } else if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    ms = (ts as { toDate: () => Date }).toDate().getTime();
  } else if (typeof ts === 'object' && ts !== null && 'seconds' in ts && typeof (ts as { seconds: number }).seconds === 'number') {
    ms = (ts as { seconds: number }).seconds * 1000;
  } else {
    return '';
  }
  const diffMin = Math.max(0, Math.floor((Date.now() - ms) / 60_000));
  if (diffMin < 1) return 'Now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return '';
}

export function Sidebar({
  open,
  onCloseMobile,
  activeView,
  onSelectView,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onToggleArchiveConversation,
  onTogglePinConversation,
  onDeleteConversation,
  theme,
  onToggleTheme,
  profile,
  isAdmin,
  onSignOut,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const filteredConversations = conversations
    .filter((c) => (showArchived ? c.archived : !c.archived))
    .filter((c) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return c.title.toLowerCase().includes(q) || c.preview.toLowerCase().includes(q);
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const navItems: Array<{
    id: WorkspaceView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    action?: () => void;
  }> = [
    {
      id: 'chat',
      label: 'Home',
      icon: Home,
      action: () => onNewChat(),
    },
    { id: 'explore', label: 'Explore AI', icon: Compass },
    { id: 'assistants', label: 'Custom Assistants', icon: Bot },
    { id: 'library', label: 'Library', icon: Folder },
    { id: 'memory', label: 'Memory', icon: Brain },
    { id: 'data', label: 'Data Analysis', icon: BarChart3 },
    { id: 'analytics', label: isAdmin ? 'Admin & Usage' : 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleCommitRename = async (id: string) => {
    if (editTitle.trim()) {
      await onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-[262px] shrink-0 flex flex-col border-r border-[#E2E6F0] dark:border-[#1B1F3A] bg-[#F2F4FA] dark:bg-[#0B0D18] transition-transform duration-200 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full lg:hidden'
        }`}
      >
        {/* Top brand lockup */}
        <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            <BrandLogo size={38} glow className="shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-[17px] font-bold tracking-tight leading-tight text-[#11131C] dark:text-white whitespace-nowrap">
                DEVOUR{' '}
                <span className="bg-gradient-to-r from-[#A855F7] to-[#22D3EE] bg-clip-text text-transparent">
                  AI
                </span>
              </div>
              <div className="text-[9.5px] text-[#64708A] dark:text-[#8E96B8] truncate">
                Think Beyond. Create Without Limits.
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Collapse sidebar"
            className="p-1.5 rounded-lg text-[#64708A] dark:text-[#7E86AA] hover:text-[#11131C] dark:hover:text-white hover:bg-[#E4E7F2] dark:hover:bg-[#171A2F] transition-colors lg:hidden"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* New chat & Search */}
        <div className="px-3.5 pb-3 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="w-full h-10 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#3B82F6] hover:brightness-110 active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md shadow-[#6366F1]/25 transition-all whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            New Chat
          </button>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64708A] dark:text-[#7A82A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#DCE0EE] dark:border-[#222748] bg-white dark:bg-[#121528] text-xs text-[#11131C] dark:text-[#E8ECFB] placeholder:text-[#7A82A0] dark:placeholder:text-[#6E769A] focus:outline-none focus:border-[#7C3AED]/70 focus:ring-2 focus:ring-[#7C3AED]/20 transition-colors"
            />
          </div>
        </div>

        {/* Workspace Modules */}
        <nav className="px-2.5 pb-2 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.id === 'chat'
                ? activeView === 'chat' && !activeConversationId
                : activeView === item.id;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  if (item.action) {
                    item.action();
                  } else {
                    onSelectView(item.id);
                  }
                  onCloseMobile();
                }}
                className={`w-full h-9 px-3 rounded-xl flex items-center gap-3 text-[13px] transition-all whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-[#7C3AED]/18 to-[#4F46E5]/10 dark:from-[#6D28D9]/45 dark:to-[#1E1B4B]/55 border border-[#7C3AED]/25 dark:border-[#7C3AED]/35 text-[#4C1D95] dark:text-white font-semibold shadow-sm'
                    : 'border border-transparent text-[#4B5568] dark:text-[#9CA4C8] hover:bg-[#E7E9F4] dark:hover:bg-[#14172C] hover:text-[#11131C] dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#7C3AED] dark:text-[#C4B5FD]' : ''
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mx-3.5 my-2 border-t border-[#E2E6F0] dark:border-[#1B1F3A]" />

        {/* Recent Chats */}
        <div className="flex-1 overflow-y-auto px-2.5 py-1 space-y-1 min-h-0">
          <div className="px-2 pb-1 flex items-center justify-between text-[11px] font-medium text-[#64708A] dark:text-[#8E96B8]">
            <span>{showArchived ? 'Archived Chats' : 'Recent Chats'}</span>
            <button
              type="button"
              onClick={() => setShowArchived((v) => !v)}
              className="hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] transition-colors whitespace-nowrap"
            >
              {showArchived ? 'Active' : 'Archive'}
            </button>
          </div>

          {filteredConversations.length === 0 ? (
            <p className="px-2 py-3 text-xs text-[#64708A] dark:text-[#727A9E]">
              {searchQuery
                ? 'No matching conversations.'
                : showArchived
                ? 'No archived chats.'
                : 'Your saved chats will appear here.'}
            </p>
          ) : (
            filteredConversations.map((conv) => {
              const selected = activeView === 'chat' && activeConversationId === conv.id;
              const isEditing = editingId === conv.id;
              const relTime = formatRelativeTime(conv.updatedAt || conv.createdAt);

              return (
                <div
                  key={conv.id}
                  className={`group rounded-lg transition-colors ${
                    selected
                      ? 'bg-[#E5E8F5] dark:bg-[#191D38]'
                      : 'hover:bg-[#E9ECF6] dark:hover:bg-[#13162B]'
                  }`}
                >
                  {isEditing ? (
                    <div className="flex items-center gap-1 px-2 py-1.5">
                      <input
                        autoFocus
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void handleCommitRename(conv.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="flex-1 min-w-0 h-7 px-2 rounded-md bg-white dark:bg-[#0B0D18] border border-[#7C3AED] text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCommitRename(conv.id)}
                        className="p-1 text-emerald-500 hover:bg-black/10 rounded"
                        aria-label="Save title"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-1 text-[#64708A] hover:bg-black/10 rounded"
                        aria-label="Cancel rename"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 px-2 py-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConversation(conv.id);
                          onSelectView('chat');
                          onCloseMobile();
                        }}
                        className="flex-1 min-w-0 flex items-center gap-2 text-left"
                      >
                        {conv.pinned ? (
                          <Pin className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#22D3EE] shrink-0" />
                        ) : (
                          <MessageSquare className="w-3.5 h-3.5 text-[#64708A] dark:text-[#7A82A6] shrink-0" />
                        )}
                        <span className="text-xs truncate text-[#1E2433] dark:text-[#D9DFFA]">
                          {conv.title}
                        </span>
                      </button>

                      <div className="flex items-center shrink-0">
                        {relTime && (
                          <span className="text-[10.5px] text-[#7A82A0] dark:text-[#6E769A] font-mono tabular-nums group-hover:hidden">
                            {relTime}
                          </span>
                        )}
                        <div className="hidden group-hover:flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => void onTogglePinConversation(conv.id, !conv.pinned)}
                            title={conv.pinned ? 'Unpin' : 'Pin'}
                            className="p-1 rounded text-[#64708A] hover:text-[#11131C] dark:hover:text-white"
                          >
                            <Pin className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(conv.id);
                              setEditTitle(conv.title);
                            }}
                            title="Rename"
                            className="p-1 rounded text-[#64708A] hover:text-[#11131C] dark:hover:text-white"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onToggleArchiveConversation(conv.id, !conv.archived)}
                            title={conv.archived ? 'Restore' : 'Archive'}
                            className="p-1 rounded text-[#64708A] hover:text-[#11131C] dark:hover:text-white"
                          >
                            <Archive className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteConversation(conv.id)}
                            title="Delete"
                            className="p-1 rounded text-[#64708A] hover:text-red-500"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Bottom user profile card with menu */}
        <div className="p-3 relative">
          {profileMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setProfileMenuOpen(false)}
              />
              <div className="absolute left-3 right-3 bottom-[74px] z-30 rounded-xl border border-[#DCE0EE] dark:border-[#252B50] bg-white dark:bg-[#111427] shadow-xl p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onToggleTheme();
                    setProfileMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-xs text-left flex items-center gap-2.5 text-[#1E2433] dark:text-[#D9DFFA] hover:bg-[#F2F4FA] dark:hover:bg-[#1A1F3A] transition-colors"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  {theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectView('settings');
                    setProfileMenuOpen(false);
                    onCloseMobile();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-xs text-left flex items-center gap-2.5 text-[#1E2433] dark:text-[#D9DFFA] hover:bg-[#F2F4FA] dark:hover:bg-[#1A1F3A] transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Account Settings
                </button>
                <div className="my-1 border-t border-[#E2E6F0] dark:border-[#1E2340]" />
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    void onSignOut();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-xs text-left flex items-center gap-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => setProfileMenuOpen((v) => !v)}
            className="w-full p-2.5 rounded-xl border border-[#DCE0EE] dark:border-[#222748] bg-white dark:bg-[#111427] hover:border-[#7C3AED]/45 transition-colors flex items-center gap-2.5 text-left"
          >
            {profile?.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#7C3AED]/40"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#2563EB] text-white text-sm font-semibold flex items-center justify-center shrink-0 ring-2 ring-[#7C3AED]/25">
                {(profile?.displayName || 'D').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate text-[#11131C] dark:text-white">
                {profile?.displayName || 'DEVOUR User'}
              </div>
              <div className="text-[11px] truncate text-[#64708A] dark:text-[#8E96B8]">
                {isAdmin ? 'Admin · Workspace' : 'Workspace Plan'}
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-[#64708A] dark:text-[#7E86AA] shrink-0" />
          </button>
        </div>
      </aside>
    </>
  );
}
