import { Menu, Plus } from 'lucide-react';
import { AIVERSE_NAV_ITEMS } from '../config/navigation';
import type { AiverseView } from '../types';

interface TopBarProps {
  activeView: AiverseView;
  onOpenMobileMenu: () => void;
  onNewConversation: () => void;
}

export function TopBar({ activeView, onOpenMobileMenu, onNewConversation }: TopBarProps) {
  const current = AIVERSE_NAV_ITEMS.find((item) => item.id === activeView);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#060A13]/90 px-4 backdrop-blur-md lg:px-6">
      {/* Left: mobile toggle + contextual breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white lg:hidden cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden whitespace-nowrap font-medium text-slate-500 sm:inline">
            LAMC NEXORA
          </span>
          <span className="hidden text-slate-600 sm:inline" aria-hidden="true">
            /
          </span>
          <span className="whitespace-nowrap font-display font-semibold tracking-tight text-slate-200">
            AIVERSE
          </span>
          <span className="text-slate-600" aria-hidden="true">
            /
          </span>
          <span className="truncate whitespace-nowrap text-slate-400">
            {current?.breadcrumb ?? 'Workspace'}
          </span>
        </nav>
      </div>

      {/* Right: single primary action */}
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={onNewConversation}
          className="flex h-9 items-center gap-2 rounded-lg border border-slate-700/80 bg-[#0F172A] px-3.5 text-xs font-medium text-slate-100 transition-colors duration-150 hover:border-[#3B82F6]/60 hover:bg-[#131E33] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 text-[#22D3EE]" />
          <span>New chat</span>
        </button>
      </div>
    </header>
  );
}
