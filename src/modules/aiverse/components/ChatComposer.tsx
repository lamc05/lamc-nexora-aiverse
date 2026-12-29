import {
  ArrowUp,
  Bug,
  ChevronDown,
  Code2,
  FileCode2,
  FileText,
  Image as ImageIcon,
  Lightbulb,
  MessageSquare,
  Paperclip,
  X,
} from 'lucide-react';
import { type ChangeEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { AI_MODELS, getModelById } from '../config/models';
import { WORKSPACE_MODES, getWorkspaceMode } from '../config/navigation';
import type { FileAttachment, WorkspaceModeId } from '../types';
import { formatBytes, getFileExtension } from '../utils/format';

const MODE_ICONS: Record<WorkspaceModeId, typeof MessageSquare> = {
  chat: MessageSquare,
  code: Code2,
  debug: Bug,
  brainstorm: Lightbulb,
};

const TEXT_EXTENSIONS = new Set([
  'ts',
  'tsx',
  'js',
  'jsx',
  'json',
  'md',
  'txt',
  'css',
  'html',
  'py',
  'sql',
  'yml',
  'yaml',
  'csv',
]);

interface ChatComposerProps {
  draft: string;
  onDraftChange: (value: string) => void;
  mode: WorkspaceModeId;
  onModeChange: (mode: WorkspaceModeId) => void;
  modelId: string;
  onModelChange: (modelId: string) => void;
  attachments: FileAttachment[];
  onAddAttachments: (files: FileAttachment[]) => void;
  onRemoveAttachment: (id: string) => void;
  onSubmit: () => void;
}

export function ChatComposer({
  draft,
  onDraftChange,
  mode,
  onModeChange,
  modelId,
  onModelChange,
  attachments,
  onAddAttachments,
  onRemoveAttachment,
  onSubmit,
}: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);

  const activeMode = getWorkspaceMode(mode);
  const activeModel = getModelById(modelId);
  const canSend = draft.trim().length > 0 || attachments.length > 0;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [draft]);

  useEffect(() => {
    if (!modelMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setModelMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [modelMenuOpen]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (canSend) onSubmit();
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const added: FileAttachment[] = [];
    for (const file of Array.from(fileList).slice(0, 5)) {
      const extension = getFileExtension(file.name);
      let previewText: string | undefined;

      if (TEXT_EXTENSIONS.has(extension) && file.size <= 120 * 1024) {
        try {
          const text = await file.text();
          previewText = text.slice(0, 2000);
        } catch {
          previewText = undefined;
        }
      }

      added.push({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
        extension,
        previewText,
      });
    }

    onAddAttachments(added);
    event.target.value = '';
  };

  const getFileIcon = (attachment: FileAttachment) => {
    if (attachment.mimeType.startsWith('image/')) return ImageIcon;
    if (TEXT_EXTENSIONS.has(attachment.extension)) return FileCode2;
    return FileText;
  };

  return (
    <div className="w-full space-y-2.5">
      {/* Mode segmented selector */}
      <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
        {WORKSPACE_MODES.map((item) => {
          const Icon = MODE_ICONS[item.id];
          const selected = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onModeChange(item.id)}
              className={`flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                selected
                  ? 'bg-[#131E33] text-white border border-slate-700/80'
                  : 'text-slate-400 border border-transparent hover:bg-[#0B1220] hover:text-slate-200'
              }`}
              aria-pressed={selected}
            >
              <Icon className={`h-3.5 w-3.5 ${selected ? 'text-[#22D3EE]' : 'text-slate-500'}`} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Main composer surface */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0B1220] transition-colors focus-within:border-[#3B82F6]/60">
        {/* Attached files tray */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 border-b border-slate-800/70 px-3.5 py-2.5">
            {attachments.map((file) => {
              const Icon = getFileIcon(file);
              return (
                <div
                  key={file.id}
                  className="flex max-w-full items-center gap-2 rounded-lg border border-slate-800 bg-[#080E1A] px-2.5 py-1.5 text-xs text-slate-300"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                  <span className="truncate max-w-[160px]">{file.name}</span>
                  <span className="tabular-nums text-slate-500">{formatBytes(file.sizeBytes)}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveAttachment(file.id)}
                    className="ml-0.5 rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-white cursor-pointer"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Multiline input */}
        <textarea
          ref={textareaRef}
          rows={2}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={activeMode.placeholder}
          aria-label="Compose message"
          className="block w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[14.5px] leading-relaxed text-white placeholder:text-slate-500 focus:outline-none"
        />

        {/* Toolbar */}
        <div className="flex items-center justify-between gap-2 px-3 pb-3 pt-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileChange}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800/70 hover:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              title="Attach local files (client metadata preview only in Phase 1)"
            >
              <Paperclip className="h-4 w-4" />
              <span className="hidden sm:inline">Attach</span>
            </button>

            {/* Model slot selector */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setModelMenuOpen((prev) => !prev)}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-800/90 bg-[#080E1A] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                aria-haspopup="listbox"
                aria-expanded={modelMenuOpen}
              >
                <span className="truncate max-w-[140px] sm:max-w-[190px]">
                  {activeModel.displayName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </button>

              {modelMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Select AI model slot"
                  className="absolute bottom-full left-0 z-40 mb-2 w-72 rounded-xl border border-slate-700/80 bg-[#0F172A] p-1.5 shadow-2xl"
                >
                  <p className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium text-slate-400">
                    Model architecture slots
                  </p>
                  {AI_MODELS.map((model) => {
                    const isSelected = model.id === modelId;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onModelChange(model.id);
                          setModelMenuOpen(false);
                        }}
                        className={`flex w-full flex-col items-start rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#131E33] text-white'
                            : 'text-slate-300 hover:bg-slate-800/70'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-[13px] font-medium">{model.displayName}</span>
                          <span className="text-[11px] text-[#22D3EE]">{model.plannedPhase}</span>
                        </div>
                        <span className="mt-0.5 text-[11.5px] text-slate-400">
                          {model.providerName} · {model.contextLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSend}
            aria-label="Save draft to session"
            title={canSend ? 'Stage prompt in workspace (Enter)' : 'Enter a prompt or attach a file'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 ${
              canSend
                ? 'bg-[#2563EB] text-white hover:bg-[#3B82F6] cursor-pointer'
                : 'bg-slate-800/70 text-slate-500 cursor-not-allowed'
            }`}
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="text-center text-[11.5px] text-slate-500">
        Phase 1 preview · Prompts stay in this session only · Live Gemini responses connect in Phase 2
      </p>
    </div>
  );
}
