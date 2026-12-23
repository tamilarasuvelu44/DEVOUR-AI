import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  className?: string;
  children?: React.ReactNode;
}

function CodeBlock({ className, children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const rawCode = String(children ?? '').replace(/\n$/, '');
  const match = /language-([\w+#-]+)/.exec(className || '');
  const language = match?.[1] || '';

  const isBlock = Boolean(language) || rawCode.includes('\n');

  if (!isBlock) {
    return (
      <code className="px-1.5 py-0.5 rounded bg-[#EAECEF] dark:bg-[#1E222B] text-[#5B21B6] dark:text-[#67E8F9] font-mono text-[0.86em]">
        {children}
      </code>
    );
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(rawCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-3.5 rounded-lg border border-[#E2E5EC] dark:border-[#252934] bg-[#F4F5F8] dark:bg-[#0B0C10] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#E2E5EC] dark:border-[#20242E] bg-[#ECEEF3] dark:bg-[#12141A]">
        <span className="font-mono text-xs text-[#5A6070] dark:text-[#9CA3B4]">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs text-[#5A6070] dark:text-[#9CA3B4] hover:text-[#111318] dark:hover:text-[#EDEEF2] transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="overflow-x-auto p-3.5">
        <pre className="m-0 font-mono text-[0.84rem] leading-relaxed text-[#1E2430] dark:text-[#E2E6F0]">
          <code>{rawCode}</code>
        </pre>
      </div>
    </div>
  );
}

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="devour-prose text-[#1D222B] dark:text-[#E6E8EE] break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code: ({ className, children }) => (
            <CodeBlock className={className}>{children}</CodeBlock>
          ),
          pre: ({ children }) => <>{children}</>,
          a: ({ href, children }) => {
            const safeHref =
              href && (href.startsWith('https://') || href.startsWith('http://'))
                ? href
                : undefined;
            return (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#6D28D9] dark:text-[#22D3EE] hover:opacity-85 transition-opacity"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
