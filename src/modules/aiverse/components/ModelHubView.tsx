import { Check, Lock, Server } from 'lucide-react';
import { AI_MODELS } from '../config/models';
import { PLANNED_API_ROUTES } from '../providers/types';

interface ModelHubViewProps {
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  onOpenWorkspace: () => void;
}

export function ModelHubView({
  selectedModelId,
  onSelectModel,
  onOpenWorkspace,
}: ModelHubViewProps) {
  return (
    <div className="mx-auto w-full max-w-[1160px] space-y-10 px-4 py-8 lg:px-8 lg:py-10">
      <header className="space-y-2 border-b border-slate-800/80 pb-6">
        <p className="text-xs font-medium text-[#22D3EE]">
          Modular AI provider architecture
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Model Hub
        </h1>
        <p className="max-w-2xl text-[14.5px] leading-relaxed text-slate-400">
          AIVERSE separates the workspace interface from AI providers using a shared
          adapter interface. No API keys or external requests execute in Phase 1; select a
          default slot below to pre-configure the workspace composer for Phase 2.
        </p>
      </header>

      {/* Model slots */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {AI_MODELS.map((model) => {
          const isSelected = model.id === selectedModelId;
          return (
            <div
              key={model.id}
              className={`flex flex-col justify-between gap-6 rounded-xl border p-5 transition-colors ${
                isSelected
                  ? 'border-[#3B82F6]/70 bg-[#0F172A]'
                  : 'border-slate-800/80 bg-[#0B1220]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-400">{model.providerName}</p>
                    <h2 className="mt-0.5 font-display text-[17px] font-semibold text-white">
                      {model.displayName}
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-[#22D3EE] shrink-0">
                    {model.plannedPhase}
                  </span>
                </div>

                <p className="text-[13.5px] leading-relaxed text-slate-400">
                  {model.summary}
                </p>

                <dl className="space-y-2 border-t border-slate-800/80 pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Slot identifier</dt>
                    <dd className="font-mono text-slate-300">{model.id}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Server key</dt>
                    <dd className="flex items-center gap-1.5 font-mono text-slate-300">
                      <Lock className="h-3 w-3 text-slate-500" />
                      <span>{model.requiresEnvKey}</span>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Capabilities</dt>
                    <dd className="text-right text-slate-300">
                      {model.capabilities.slice(0, 2).join(' · ')}
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-slate-500">{model.tierNote}</p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectModel(model.id)}
                  className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#2563EB] text-white hover:bg-[#3B82F6]'
                      : 'border border-slate-700/80 bg-[#080E1A] text-slate-200 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                  <span>{isSelected ? 'Selected default' : 'Set as default'}</span>
                </button>
                {isSelected && (
                  <button
                    type="button"
                    onClick={onOpenWorkspace}
                    className="h-10 rounded-lg border border-slate-700/80 px-3 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    Open
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Planned backend route boundary */}
      <section className="space-y-4 border-t border-slate-800/80 pt-8">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-[#22D3EE]" />
          <h2 className="font-display text-lg font-semibold text-white">
            Planned server proxy contract (Phase 2)
          </h2>
        </div>
        <p className="max-w-2xl text-sm text-slate-400">
          All provider traffic will route through Express endpoints so credentials never
          reach client bundles.
        </p>

        <div className="overflow-x-auto border-y border-slate-800/80">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                <th className="py-3 pr-4 font-medium">Method</th>
                <th className="py-3 pr-4 font-medium">Route</th>
                <th className="py-3 pr-4 font-medium">Responsibility</th>
                <th className="py-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-[13px]">
              <tr>
                <td className="py-3.5 pr-4 font-mono text-xs text-[#22D3EE]">POST</td>
                <td className="py-3.5 pr-4 font-mono text-slate-200">
                  {PLANNED_API_ROUTES.generate}
                </td>
                <td className="py-3.5 pr-4 text-slate-400">
                  Stream prompt completions from the selected provider adapter
                </td>
                <td className="py-3.5 text-right text-slate-500">Phase 2</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-mono text-xs text-[#22D3EE]">GET</td>
                <td className="py-3.5 pr-4 font-mono text-slate-200">
                  {PLANNED_API_ROUTES.models}
                </td>
                <td className="py-3.5 pr-4 text-slate-400">
                  Report enabled server-side provider slots without exposing secrets
                </td>
                <td className="py-3.5 text-right text-slate-500">Phase 2</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-mono text-xs text-[#22D3EE]">GET</td>
                <td className="py-3.5 pr-4 font-mono text-slate-200">
                  {PLANNED_API_ROUTES.health}
                </td>
                <td className="py-3.5 pr-4 text-slate-400">
                  Verify module readiness and server configuration state
                </td>
                <td className="py-3.5 text-right text-slate-500">Phase 2</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
