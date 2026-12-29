import { Check, Copy } from 'lucide-react';
import { type ReactNode, useState } from 'react';

interface MessageRendererProps {
  content: string;
}

type Block =
  | { type: 'code'; language: string; code: string }
  | { type: 'text'; text: string };

function splitCodeBlocks(input: string): Block[] {
  const blocks: Block[] = [];
  const regex = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      const text = input.slice(lastIndex, match.index);
      if (text.trim().length > 0) {
        blocks.push({ type: 'text', text });
      }
    }
    blocks.push({
      type: 'code',
      language: match[1]?.trim() || 'text',
      code: match[2].replace(/\n$/, ''),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < input.length) {
    const remaining = input.slice(lastIndex);
    if (remaining.trim().length > 0) {
      blocks.push({ type: 'text', text: remaining });
    }
  }

  return blocks;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={key}
          className="rounded bg-[#131E33] px-1.5 py-0.5 font-mono text-[13px] text-[#22D3EE]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={key} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    return <span key={key}>{token}</span>;
  });
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-slate-800 bg-[#050811]">
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0B1220] px-3.5 py-2">
        <span className="font-mono text-[11.5px] text-slate-400">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded px-2 py-1 text-[11.5px] font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
          aria-label={`Copy ${language} code`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function TextBlock({ text, blockIndex }: { text: string; blockIndex: number }) {
  const lines = text.split('\n');
  const elements: ReactNode[] = [];
  let listItems: string[] = [];
  let orderedItems: string[] = [];

  const flushUnordered = (key: string) => {
    if (listItems.length === 0) return;
    elements.push(
      <ul key={key} className="my-2 list-disc space-y-1 pl-5 text-[14.5px] leading-relaxed text-slate-200">
        {listItems.map((item, idx) => (
          <li key={`${key}-${idx}`}>{renderInline(item, `${key}-${idx}`)}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  const flushOrdered = (key: string) => {
    if (orderedItems.length === 0) return;
    elements.push(
      <ol key={key} className="my-2 list-decimal space-y-1 pl-5 text-[14.5px] leading-relaxed text-slate-200">
        {orderedItems.map((item, idx) => (
          <li key={`${key}-${idx}`}>{renderInline(item, `${key}-${idx}`)}</li>
        ))}
      </ol>
    );
    orderedItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();
    const lineKey = `b${blockIndex}-l${idx}`;

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      flushOrdered(`${lineKey}-pre-o`);
      listItems.push(trimmed.slice(2));
      return;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      flushUnordered(`${lineKey}-pre-u`);
      orderedItems.push(orderedMatch[1]);
      return;
    }

    flushUnordered(`${lineKey}-u`);
    flushOrdered(`${lineKey}-o`);

    if (!trimmed) {
      return;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h4 key={lineKey} className="mt-3 mb-1 font-display text-[15px] font-semibold text-white">
          {renderInline(trimmed.slice(4), lineKey)}
        </h4>
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h3 key={lineKey} className="mt-3 mb-1.5 font-display text-base font-semibold text-white">
          {renderInline(trimmed.slice(3), lineKey)}
        </h3>
      );
    } else if (trimmed.startsWith('# ')) {
      elements.push(
        <h2 key={lineKey} className="mt-3 mb-1.5 font-display text-lg font-semibold text-white">
          {renderInline(trimmed.slice(2), lineKey)}
        </h2>
      );
    } else {
      elements.push(
        <p key={lineKey} className="my-1.5 text-[14.5px] leading-relaxed text-slate-200 whitespace-pre-wrap">
          {renderInline(line, lineKey)}
        </p>
      );
    }
  });

  flushUnordered(`b${blockIndex}-end-u`);
  flushOrdered(`b${blockIndex}-end-o`);

  return <div className="space-y-0.5">{elements}</div>;
}

export function MessageRenderer({ content }: MessageRendererProps) {
  const blocks = splitCodeBlocks(content);

  return (
    <div className="min-w-0 break-words">
      {blocks.map((block, index) =>
        block.type === 'code' ? (
          <CodeBlock key={`code-${index}`} language={block.language} code={block.code} />
        ) : (
          <TextBlock key={`text-${index}`} text={block.text} blockIndex={index} />
        )
      )}
    </div>
  );
}
