import {
  BookOpen,
  GitBranch,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AIVERSE_NAV_ITEMS } from '../config/navigation';
import type { AiverseView, ConversationThread } from '../types';
import { BrandMark } from './BrandMark';

interface SidebarProps {
  activeView: AiverseView;
  onSelectView: (view: AiverseView) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  threads: ConversationThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onDeleteThread: (threadId: string) => void;
  onNewConversation: () => void;
  authReady: boolean;
  userDisplayName: string | null;
  userEmail: string | null;
  userPhotoURL: string | null;
  signingIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  loadingThreads: boolean;
}

const NAV_ICONS: Record<AiverseView, typeof MessageSquare> = {
  workspace: MessageSquare,
  dashboard: LayoutDashboard,
  models: Layers,
  templates: BookOpen,
  integration: GitBranch,
};

export function Sidebar({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  threads,
  activeThreadId,
  onSelectThread,
  onDeleteThread,
  onNewConversation,
  authReady,
  userDisplayName,
  userEmail,
  userPhotoURL,
  signingIn,
  onSignIn,
  onSignOut,
  loadingThreads,
}: SidebarProps) {
  const isSignedIn = Boolean(userEmail);
  const renderContent = (isMobileDrawer: boolean) => {
    const compact = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col bg-[#0B1220] text-[#F8FAFC] select-none">
        {/* Brand header */}
        <div
          className={`flex h-14 shrink-0 items-center border-b border-slate-800/80 ${
            compact ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onSelectView('workspace');
              if (isMobileDrawer) onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-90 min-w-0 cursor-pointer"
            aria-label="Go to AIVERSE Workspace"
          >
            <BrandMark className="w-7 h-7 shrink-0" />
            {!compact && (
              <div className="flex flex-col min-w-0 leading-tight">
                <span className="font-display text-[13px] font-semibold tracking-wide text-white truncate">
                  LAMC NEXORA
                </span>
                <span className="text-[11px] font-medium text-[#22D3EE]/90 tracking-[0.06em] truncate">
                  AIVERSE
                </span>
              </div>
            )}
          </button>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800/70 hover:text-white transition-colors cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !compact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800/70 hover:text-white transition-colors cursor-pointer"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed */}
        {compact && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800/70 hover:text-white transition-colors cursor-pointer"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Primary action */}
        <div className={compact ? 'px-2 pt-3 pb-2' : 'px-3 pt-4 pb-3'}>
          <button
            type="button"
            onClick={() => {
              onNewConversation();
              if (isMobileDrawer) onCloseMobile();
            }}
            className={`flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] text-sm font-medium text-white transition-colors duration-150 hover:bg-[#3B82F6] cursor-pointer ${
              compact ? 'h-10 px-0' : 'h-10 px-4'
            }`}
            title={compact ? 'New chat' : undefined}
          >
            <Plus className="h-4 w-4 shrink-0" />
            {!compact && <span className="whitespace-nowrap">New chat</span>}
          </button>
        </div>

        {/* Primary Navigation */}
        <nav className={`space-y-1 ${compact ? 'px-2 py-2' : 'px-3 py-1'}`} aria-label="AIVERSE Navigation">
          {AIVERSE_NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  if (isMobileDrawer) onCloseMobile();
                }}
                title={compact ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                  compact ? 'h-10 justify-center px-0' : 'h-10 px-3'
                } ${
                  isActive
                    ? 'bg-[#131E33] text-white'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#22D3EE]' : 'text-slate-400'}`}
                />
                {!compact && <span className="truncate whitespace-nowrap">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Conversation list */}
        <div className="mt-4 flex-1 overflow-y-auto border-t border-slate-800/70">
          {!compact && (
            <div className="px-4 pt-4 pb-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-slate-400">
                  {isSignedIn ? 'Saved conversations' : 'Session drafts'}
                </span>
                <span className="text-[11px] tabular-nums text-slate-500">{threads.length}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                {isSignedIn
                  ? 'Synced securely to your Firestore workspace'
                  : 'Sign in below to sync drafts to Firebase'}
              </p>

              {loadingThreads ? (
                <div className="mt-3 space-y-2" aria-label="Loading saved conversations">
                  <div className="h-8 rounded-lg bg-slate-800/50" />
                  <div className="h-8 rounded-lg bg-slate-800/40" />
                </div>
              ) : threads.length === 0 ? (
                <p className="mt-4 text-[12px] leading-relaxed text-slate-500">
                  {isSignedIn
                    ? 'No saved conversations yet. Start a draft in the workspace.'
                    : 'No drafts in this session yet. Compose a prompt to begin.'}
                </p>
              ) : (
                <ul className="mt-3 space-y-1">
                  {threads.map((thread) => {
                    const selected = activeView === 'workspace' && activeThreadId === thread.id;
                    return (
                      <li key={thread.id} className="group flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectThread(thread.id);
                            if (isMobileDrawer) onCloseMobile();
                          }}
                          className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#131E33] text-white'
                              : 'text-slate-400 hover:bg-slate-800/45 hover:text-slate-200'
                          }`}
                        >
                          <MessageSquare className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                          <span className="truncate">{thread.title}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteThread(thread.id)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 opacity-0 transition-opacity hover:bg-slate-800 hover:text-rose-400 focus-visible:opacity-100 group-hover:opacity-100 cursor-pointer"
                          aria-label={`Delete conversation ${thread.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Account section (Google Sign-In via Firebase Auth) */}
        <div className="shrink-0 border-t border-slate-800/80 p-3">
          {!authReady ? (
            <div className="h-10 rounded-lg bg-slate-800/40" />
          ) : isSignedIn ? (
            <div className={`flex items-center gap-2 ${compact ? 'justify-center' : 'justify-between'}`}>
              <div className="flex min-w-0 items-center gap-2.5">
                {userPhotoURL ? (
                  <img
                    src={userPhotoURL}
                    alt={userDisplayName ?? 'User avatar'}
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 shrink-0 rounded-full border border-slate-700/80 object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-700/80 bg-[#101A2E] text-xs font-semibold text-[#22D3EE]">
                    {(userDisplayName ?? userEmail ?? 'N').slice(0, 1).toUpperCase()}
                  </div>
                )}
                {!compact && (
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="truncate text-[12.5px] font-medium text-slate-100">
                      {userDisplayName ?? 'NEXORA User'}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{userEmail}</p>
                  </div>
                )}
              </div>
              {!compact && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              disabled={signingIn}
              onClick={onSignIn}
              className={`flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-[#101A2E] text-xs font-medium text-slate-100 transition-colors hover:border-[#3B82F6]/60 hover:bg-[#131E33] disabled:opacity-60 cursor-pointer ${
                compact ? 'h-10 px-0' : 'h-10 px-3'
              }`}
              title={compact ? 'Sign in with Google' : undefined}
            >
              <LogIn className="h-4 w-4 shrink-0 text-[#22D3EE]" />
              {!compact && (
                <span className="whitespace-nowrap">
                  {signingIn ? 'Signing in…' : 'Sign in with Google'}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 flex-col border-r border-slate-800/80 transition-[width] duration-200 ease-settle ${
          collapsed ? 'w-[72px]' : 'w-[264px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="AIVERSE Navigation Drawer"
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-slate-800 shadow-2xl">
            {renderContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
