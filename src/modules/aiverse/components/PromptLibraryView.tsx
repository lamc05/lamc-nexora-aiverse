import { ArrowRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { WORKSPACE_MODES } from '../config/navigation';
import { PROMPT_TEMPLATES } from '../config/templates';
import type { PromptTemplate, WorkspaceModeId } from '../types';

interface PromptLibraryViewProps {
  onUseTemplate: (template: PromptTemplate) => void;
}

export function PromptLibraryView({ onUseTemplate }: PromptLibraryViewProps) {
  const [filterMode, setFilterMode] = useState<'all' | WorkspaceModeId>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROMPT_TEMPLATES.filter((tpl) => {
      const matchesMode = filterMode === 'all' || tpl.mode === filterMode;
      if (!matchesMode) return false;
      if (!q) return true;
      return (
        tpl.title.toLowerCase().includes(q) ||
        tpl.summary.toLowerCase().includes(q) ||
        tpl.useCase.toLowerCase().includes(q) ||
        tpl.prompt.toLowerCase().includes(q)
      );
    });
  }, [filterMode, query]);

  return (
    <div className="mx-auto w-full max-w-[1160px] space-y-8 px-4 py-8 lg:px-8 lg:py-10">
      <header className="space-y-2 border-b border-slate-800/80 pb-6">
        <p className="text-xs font-medium text-[#22D3EE]">Reusable engineering prompts</p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Prompt Library
        </h1>
        <p className="max-w-2xl text-[14.5px] leading-relaxed text-slate-400">
          Structured starter prompts with Markdown and fenced code blocks. Select any
          template to load it directly into the workspace composer.
        </p>
      </header>

      {/* Search & mode filter controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-800/80 bg-[#0B1220] p-1">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`h-8 shrink-0 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filterMode === 'all'
                ? 'bg-[#131E33] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All modes
          </button>
          {WORKSPACE_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setFilterMode(m.id)}
              className={`h-8 shrink-0 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filterMode === m.id
                  ? 'bg-[#131E33] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {m.shortLabel}
            </button>
          ))}
        </div>

        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search prompt templates</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter templates..."
            className="h-10 w-full rounded-lg border border-slate-800/90 bg-[#0B1220] pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6]/60 focus:outline-none"
          />
        </label>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800/80 bg-[#0B1220] p-8 text-center">
          <p className="text-sm font-medium text-white">No templates match your filter</p>
          <p className="mt-1 text-xs text-slate-400">
            Clear your search query or switch back to all workspace modes.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilterMode('all');
            }}
            className="mt-4 h-9 rounded-lg border border-slate-700 px-4 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((tpl) => (
            <article
              key={tpl.id}
              className="flex flex-col justify-between gap-5 rounded-xl border border-slate-800/80 bg-[#0B1220] p-5"
            >
              <div className="space-y-2.5">
                <p className="text-xs text-slate-400">
                  {tpl.useCase} · {tpl.mode} mode
                </p>
                <h2 className="font-display text-[16px] font-semibold text-white">
                  {tpl.title}
                </h2>
                <p className="text-[13.5px] leading-relaxed text-slate-400">
                  {tpl.summary}
                </p>
                <pre className="max-h-32 overflow-hidden rounded-lg border border-slate-800/80 bg-[#060A13] p-3 font-mono text-[11.5px] leading-relaxed text-slate-300">
                  {tpl.prompt}
                </pre>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="flex h-9 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap cursor-pointer"
                >
                  <span>Load in workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
