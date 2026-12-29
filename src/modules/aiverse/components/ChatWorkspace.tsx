import {
  Bug,
  Code2,
  FileCode2,
  FileText,
  Image as ImageIcon,
  Info,
  Lightbulb,
  MessageSquare,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getModelById } from '../config/models';
import { getWorkspaceMode } from '../config/navigation';
import { PROMPT_TEMPLATES } from '../config/templates';
import type {
  AiverseView,
  ConversationThread,
  FileAttachment,
  PromptTemplate,
  WorkspaceModeId,
} from '../types';
import { formatBytes, formatShortTime } from '../utils/format';
import { ChatComposer } from './ChatComposer';
import { MessageRenderer } from './MessageRenderer';

const MODE_ICONS: Record<WorkspaceModeId, typeof MessageSquare> = {
  chat: MessageSquare,
  code: Code2,
  debug: Bug,
  brainstorm: Lightbulb,
};

interface ChatWorkspaceProps {
  activeThread: ConversationThread | null;
  draft: string;
  onDraftChange: (value: string) => void;
  mode: WorkspaceModeId;
  onModeChange: (mode: WorkspaceModeId) => void;
  modelId: string;
  onModelChange: (modelId: string) => void;
  attachments: FileAttachment[];
  onAddAttachments: (files: FileAttachment[]) => void;
  onRemoveAttachment: (id: string) => void;
  onSubmitDraft: () => void;
  onSelectTemplate: (template: PromptTemplate) => void;
  onNavigate: (view: AiverseView) => void;
}

export function ChatWorkspace({
  activeThread,
  draft,
  onDraftChange,
  mode,
  onModeChange,
  modelId,
  onModelChange,
  attachments,
  onAddAttachments,
  onRemoveAttachment,
  onSubmitDraft,
  onSelectTemplate,
  onNavigate,
}: ChatWorkspaceProps) {
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const [expandedFileId, setExpandedFileId] = useState<string | null>(null);

  const starterCards = PROMPT_TEMPLATES.slice(0, 4);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread?.messages.length]);

  const renderAttachmentIcon = (file: FileAttachment) => {
    if (file.mimeType.startsWith('image/')) return ImageIcon;
    if (file.previewText) return FileCode2;
    return FileText;
  };

  return (
    <div className="aiverse-backdrop flex h-full flex-col overflow-hidden">
      {/* Scrollable conversation area */}
      <div className="flex-1 overflow-y-auto px-4 lg:px-8">
        {!activeThread ? (
          <div className="mx-auto flex min-h-full w-full max-w-[820px] flex-col justify-center py-10">
            <div className="space-y-3 text-center">
              <p className="text-xs font-medium text-[#22D3EE]">
                LAMC NEXORA · AIVERSE Workspace
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-[40px] sm:leading-[1.12]">
                What are you building next?
              </h1>
              <p className="mx-auto max-w-lg text-[14.5px] leading-relaxed text-slate-400">
                Draft prompts with Markdown and fenced code blocks, attach local files to
                inspect metadata, and test the workspace layout before Phase 2 connects Gemini.
              </p>
            </div>

            {/* 4 quick-start workflow prompts */}
            <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {starterCards.map((tpl) => {
                const Icon = MODE_ICONS[tpl.mode];
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onSelectTemplate(tpl)}
                    className="group flex flex-col items-start gap-2 rounded-xl border border-slate-800/80 bg-[#0B1220]/85 p-4 text-left transition-colors duration-150 hover:border-[#3B82F6]/50 hover:bg-[#0F172A] cursor-pointer"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <Icon className="h-3.5 w-3.5 text-[#22D3EE]" />
                        <span>{tpl.useCase}</span>
                      </span>
                      <span className="text-[11px] text-slate-500 transition-colors group-hover:text-slate-300">
                        Load prompt
                      </span>
                    </div>
                    <p className="font-display text-[14px] font-semibold text-white">
                      {tpl.title}
                    </p>
                    <p className="line-clamp-2 text-[12.5px] leading-relaxed text-slate-400">
                      {tpl.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[820px] space-y-6 py-8">
            {/* Active conversation heading */}
            <div className="border-b border-slate-800/80 pb-4">
              <h1 className="font-display text-lg font-semibold text-white">
                {activeThread.title}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                {getWorkspaceMode(activeThread.mode).label} ·{' '}
                {getModelById(activeThread.modelId).displayName} ·{' '}
                {activeThread.storageScope === 'cloud' ? 'Saved to Firestore' : 'Session draft'}
              </p>
            </div>

            {/* Messages */}
            <div className="space-y-6">
              {activeThread.messages.map((message) => {
                if (message.role === 'system_notice') {
                  return (
                    <div
                      key={message.id}
                      className="flex items-start gap-3 rounded-xl border border-slate-800/90 bg-[#0B1220] p-4"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#22D3EE]/25 bg-[#080E1A] text-[#22D3EE]">
                        <Info className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                          <span className="font-medium text-slate-200">
                            Phase 1 workspace notice
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatShortTime(message.createdAt)}</span>
                        </div>
                        <p className="text-[13.5px] leading-relaxed text-slate-300">
                          {message.content}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate('integration')}
                          className="pt-0.5 text-xs font-medium text-[#22D3EE] transition-opacity hover:opacity-80 cursor-pointer"
                        >
                          Review Phase 2 requirements
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <article
                    key={message.id}
                    className="space-y-3 rounded-xl border border-slate-800/70 bg-[#0F172A]/85 p-4 sm:p-5"
                  >
                    <header className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="font-medium text-slate-200">Your prompt</span>
                      <span className="tabular-nums">
                        {getWorkspaceMode(message.mode).shortLabel} ·{' '}
                        {getModelById(message.modelId).displayName} ·{' '}
                        {formatShortTime(message.createdAt)}
                      </span>
                    </header>

                    {message.content && <MessageRenderer content={message.content} />}

                    {message.attachments && message.attachments.length > 0 && (
                      <div className="space-y-2 border-t border-slate-800/80 pt-3">
                        <p className="text-[11.5px] font-medium text-slate-400">
                          Attached local files ({message.attachments.length})
                        </p>
                        <div className="space-y-2">
                          {message.attachments.map((file) => {
                            const Icon = renderAttachmentIcon(file);
                            const isExpanded = expandedFileId === file.id;
                            return (
                              <div
                                key={file.id}
                                className="rounded-lg border border-slate-800 bg-[#080E1A]"
                              >
                                <div className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                                  <div className="flex min-w-0 items-center gap-2 text-slate-200">
                                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                                    <span className="truncate font-medium">{file.name}</span>
                                    <span className="shrink-0 tabular-nums text-slate-500">
                                      {formatBytes(file.sizeBytes)}
                                    </span>
                                  </div>
                                  {file.previewText && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedFileId(isExpanded ? null : file.id)
                                      }
                                      className="shrink-0 text-[11.5px] font-medium text-[#22D3EE] hover:opacity-80 cursor-pointer"
                                    >
                                      {isExpanded ? 'Hide preview' : 'Preview text'}
                                    </button>
                                  )}
                                </div>
                                {isExpanded && file.previewText && (
                                  <pre className="max-h-56 overflow-auto border-t border-slate-800 p-3 font-mono text-[12px] leading-relaxed text-slate-300">
                                    <code>{file.previewText}</code>
                                  </pre>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
            <div ref={scrollEndRef} />
          </div>
        )}
      </div>

      {/* Pinned bottom composer */}
      <div className="shrink-0 border-t border-slate-800/60 bg-[#060A13]/95 px-4 pt-3 pb-4 backdrop-blur-md lg:px-8">
        <div className="mx-auto w-full max-w-[820px]">
          <ChatComposer
            draft={draft}
            onDraftChange={onDraftChange}
            mode={mode}
            onModeChange={onModeChange}
            modelId={modelId}
            onModelChange={onModelChange}
            attachments={attachments}
            onAddAttachments={onAddAttachments}
            onRemoveAttachment={onRemoveAttachment}
            onSubmit={onSubmitDraft}
          />
        </div>
      </div>
    </div>
  );
}
