import {
  ArrowRight,
  ArrowUpRight,
  Bug,
  Code2,
  GitBranch,
  Layers,
  Lightbulb,
  MessageSquare,
} from 'lucide-react';
import { useState } from 'react';
import { AI_MODELS } from '../config/models';
import { WORKSPACE_MODES } from '../config/navigation';
import { AIVERSE_ROADMAP } from '../config/phases';
import { PROMPT_TEMPLATES } from '../config/templates';
import type { AiverseView, PromptTemplate, WorkspaceModeId } from '../types';

const HERO_IMAGE_SRC = '/src/assets/images/aiverse_hero_surface_1798537377211.jpg';

const MODE_ICONS: Record<WorkspaceModeId, typeof MessageSquare> = {
  chat: MessageSquare,
  code: Code2,
  debug: Bug,
  brainstorm: Lightbulb,
};

interface DashboardViewProps {
  onLaunchMode: (mode: WorkspaceModeId) => void;
  onUseTemplate: (template: PromptTemplate) => void;
  onNavigate: (view: AiverseView) => void;
  sessionDraftCount: number;
}

export function DashboardView({
  onLaunchMode,
  onUseTemplate,
  onNavigate,
  sessionDraftCount,
}: DashboardViewProps) {
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const currentPhase = AIVERSE_ROADMAP[0];

  return (
    <div className="mx-auto w-full max-w-[1160px] space-y-10 px-4 py-8 lg:px-8 lg:py-10">
      {/* Hero Banner with architectural glass image & contrast scrim */}
      <section className="relative overflow-hidden rounded-xl border border-slate-800/80 bg-[#0B1220]">
        <div className="absolute inset-0">
          {!heroImageFailed ? (
            <img
              src={HERO_IMAGE_SRC}
              alt="Smoked obsidian glass fins with electric blue edge light refractions"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageFailed(true)}
              className="h-full w-full object-cover object-right opacity-75"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#0B1426] via-[#091224] to-[#060A13]" />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#060A13]/95 via-[#060A13]/82 to-[#060A13]/35"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-8 lg:min-h-[260px] lg:max-w-2xl lg:p-10">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#22D3EE]">
              LAMC NEXORA · Module workspace · Phase 1 of 5
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-[38px] sm:leading-[1.12]">
              AIVERSE AI Workspace
            </h1>
            <p className="max-w-xl text-[15px] leading-relaxed text-slate-300">
              A focused developer environment for structured reasoning, code generation,
              debugging, and architectural brainstorming—built cleanly to integrate into the
              central LAMC NEXORA repository.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onLaunchMode('chat')}
              className="flex h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#3B82F6] whitespace-nowrap cursor-pointer"
            >
              <span>Open chat workspace</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('integration')}
              className="flex h-11 items-center gap-2 rounded-lg border border-slate-700/80 bg-[#0B1220]/80 px-5 text-sm font-medium text-slate-200 transition-colors duration-150 hover:border-slate-500 hover:text-white whitespace-nowrap cursor-pointer"
            >
              <span>View phase roadmap</span>
            </button>
          </div>
        </div>
      </section>

      {/* Honest module snapshot row — flat hairline grid, tabular figures */}
      <section className="grid grid-cols-2 divide-x divide-y divide-slate-800/80 border-y border-slate-800/80 sm:grid-cols-4 sm:divide-y-0">
        <div className="py-5 pr-4 sm:pr-6">
          <p className="text-xs text-slate-400">Active phase</p>
          <p className="mt-1.5 font-display text-xl font-semibold tabular-nums text-white">
            Phase 1
          </p>
          <p className="mt-1 text-xs text-slate-500">Interface & layout</p>
        </div>
        <div className="py-5 pl-4 sm:px-6">
          <p className="text-xs text-slate-400">Model slots</p>
          <p className="mt-1.5 font-display text-xl font-semibold tabular-nums text-white">
            {AI_MODELS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Gemini & extensible</p>
        </div>
        <div className="py-5 pr-4 sm:px-6">
          <p className="text-xs text-slate-400">Session drafts</p>
          <p className="mt-1.5 font-display text-xl font-semibold tabular-nums text-white">
            {sessionDraftCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Client memory only</p>
        </div>
        <div className="py-5 pl-4 sm:pl-6">
          <p className="text-xs text-slate-400">GitHub sync</p>
          <p className="mt-1.5 font-display text-xl font-semibold text-slate-200">
            Not linked
          </p>
          <p className="mt-1 text-xs text-slate-500">Connect in settings</p>
        </div>
      </section>

      {/* Workspace Modes */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Workspace modes
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Launch the chat layout pre-configured for a specific engineering workflow.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('models')}
            className="flex items-center gap-1.5 text-xs font-medium text-[#22D3EE] transition-opacity hover:opacity-80 cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Inspect model architecture</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {WORKSPACE_MODES.map((mode) => {
            const Icon = MODE_ICONS[mode.id];
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onLaunchMode(mode.id)}
                className="group flex h-full flex-col justify-between gap-4 rounded-xl border border-slate-800/80 bg-[#0B1220] p-5 text-left transition-colors duration-150 hover:border-[#3B82F6]/50 hover:bg-[#0F172A] cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#080E1A] text-[#22D3EE]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </div>
                  <h3 className="font-display text-[15px] font-semibold text-white">
                    {mode.label}
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-slate-400">
                    {mode.description}
                  </p>
                </div>
                <p className="text-xs text-slate-500">
                  Opens in workspace · Default slot: {mode.suggestedModelId}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-column split: Starter prompts + Phase 1 scope */}
      <section className="grid grid-cols-1 gap-8 border-t border-slate-800/80 pt-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-white">
              Starter prompts
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('templates')}
              className="text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              View all templates
            </button>
          </div>
          <div className="divide-y divide-slate-800/80 border-y border-slate-800/80">
            {PROMPT_TEMPLATES.slice(0, 3).map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onUseTemplate(tpl)}
                className="group flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[#0B1220]/70 px-2 -mx-2 rounded-lg cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-medium text-slate-100 group-hover:text-white">
                    {tpl.title}
                  </p>
                  <p className="truncate text-xs text-slate-400">
                    {tpl.useCase} · {tpl.summary}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#22D3EE]" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-white">
              Current phase scope
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('integration')}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>Integration details</span>
            </button>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-800/80 bg-[#0B1220] p-5">
            <p className="text-sm font-medium text-white">
              {currentPhase.number}. {currentPhase.title}
            </p>
            <p className="text-[13px] leading-relaxed text-slate-400">
              {currentPhase.summary}
            </p>
            <ul className="space-y-2 border-t border-slate-800/80 pt-3 text-[12.5px] text-slate-300">
              {currentPhase.deliverables.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#22D3EE]" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
