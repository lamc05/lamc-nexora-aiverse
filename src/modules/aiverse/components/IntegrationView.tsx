import { GitBranch, KeyRound, ShieldCheck } from 'lucide-react';
import { AIVERSE_ROADMAP, EXTERNAL_REQUIREMENTS } from '../config/phases';

export function IntegrationView() {
  return (
    <div className="mx-auto w-full max-w-[1160px] space-y-10 px-4 py-8 lg:px-8 lg:py-10">
      <header className="space-y-2 border-b border-slate-800/80 pb-6">
        <p className="text-xs font-medium text-[#22D3EE]">
          LAMC NEXORA integration status
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Module Status & Roadmap
        </h1>
        <p className="max-w-2xl text-[14.5px] leading-relaxed text-slate-400">
          Transparent status across all five development phases, external API key
          requirements, and GitHub synchronization readiness for the central LAMC NEXORA
          repository.
        </p>
      </header>

      {/* GitHub & Security summary row */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="space-y-2 rounded-xl border border-slate-800/80 bg-[#0B1220] p-5">
          <div className="flex items-center gap-2 text-slate-200">
            <GitBranch className="h-4 w-4 text-[#22D3EE]" />
            <h2 className="font-display text-sm font-semibold">GitHub repository</h2>
          </div>
          <p className="text-sm font-medium text-white">Not connected</p>
          <p className="text-xs leading-relaxed text-slate-400">
            Connect the central LAMC NEXORA repository in AI Studio project settings when
            ready to sync completed module changes.
          </p>
        </div>

        <div className="space-y-2 rounded-xl border border-slate-800/80 bg-[#0B1220] p-5">
          <div className="flex items-center gap-2 text-slate-200">
            <KeyRound className="h-4 w-4 text-[#22D3EE]" />
            <h2 className="font-display text-sm font-semibold">API key handling</h2>
          </div>
          <p className="text-sm font-medium text-white">Server-only boundary</p>
          <p className="text-xs leading-relaxed text-slate-400">
            Phase 1 makes zero external model calls. GEMINI_API_KEY will be read strictly
            inside server-side routes starting in Phase 2.
          </p>
        </div>

        <div className="space-y-2 rounded-xl border border-slate-800/80 bg-[#0B1220] p-5">
          <div className="flex items-center gap-2 text-slate-200">
            <ShieldCheck className="h-4 w-4 text-[#22D3EE]" />
            <h2 className="font-display text-sm font-semibold">Firebase backend</h2>
          </div>
          <p className="text-sm font-medium text-white">Provisioned & active</p>
          <p className="text-xs leading-relaxed text-slate-400">
            Google Sign-In and Firestore (europe-west2) are active with owner-isolated
            security rules and atomic conversation persistence.
          </p>
        </div>
      </section>

      {/* Phased roadmap */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">
          Phased development plan
        </h2>
        <div className="divide-y divide-slate-800/80 border-y border-slate-800/80">
          {AIVERSE_ROADMAP.map((phase) => (
            <div
              key={phase.number}
              className="grid grid-cols-1 gap-4 py-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-4 space-y-1">
                <p className="text-xs tabular-nums text-slate-400">
                  Phase {phase.number} ·{' '}
                  <span
                    className={
                      phase.state === 'active'
                        ? 'font-medium text-[#22D3EE]'
                        : phase.state === 'next'
                        ? 'font-medium text-[#3B82F6]'
                        : 'text-slate-500'
                    }
                  >
                    {phase.stateLabel}
                  </span>
                </p>
                <h3 className="font-display text-[16px] font-semibold text-white">
                  {phase.title}
                </h3>
              </div>

              <div className="lg:col-span-8 space-y-3">
                <p className="text-[13.5px] leading-relaxed text-slate-400">
                  {phase.summary}
                </p>
                <ul className="grid grid-cols-1 gap-1.5 text-[12.5px] text-slate-300 sm:grid-cols-2">
                  {phase.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        className={`mt-2 h-1 w-1 shrink-0 rounded-full ${
                          phase.state === 'active' ? 'bg-[#22D3EE]' : 'bg-slate-600'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* External requirements table */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">
          External configuration requirements
        </h2>
        <div className="overflow-x-auto border-y border-slate-800/80">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                <th className="py-3 pr-4 font-medium">Requirement</th>
                <th className="py-3 pr-4 font-medium">Scope</th>
                <th className="py-3 pr-4 font-medium">Target phase</th>
                <th className="py-3 font-medium">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-[13px]">
              {EXTERNAL_REQUIREMENTS.map((req) => (
                <tr key={req.item}>
                  <td className="py-3.5 pr-4 font-medium text-white whitespace-nowrap">
                    {req.item}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-400 whitespace-nowrap">
                    {req.scope}
                  </td>
                  <td className="py-3.5 pr-4 tabular-nums text-[#22D3EE] whitespace-nowrap">
                    {req.neededIn}
                  </td>
                  <td className="py-3.5 text-slate-400">{req.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
