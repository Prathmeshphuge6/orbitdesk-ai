import os
import json

base_dir = r"C:\Users\Prathamesh\.gemini\antigravity\scratch\local-ai-support-agent\frontend"

files = {
    "lib/mock-data.ts": """export const mockConversation = [
  {
    id: "msg-1",
    role: "user",
    content: "We're seeing replication lag on the prod-db-01 PostgreSQL cluster. Can you diagnose?",
    timestamp: "10:42 AM"
  },
  {
    id: "msg-2",
    role: "assistant",
    content: "I've analyzed the telemetry for `prod-db-01`. The replication lag is currently at **45 seconds** and increasing. \\n\\nThe primary cause appears to be a long-running transaction holding a lock on the `orders_partition_2023` table, which is blocking the WAL replay on the replica [1].\\n\\n### Recommended Actions\\n\\n1. **Identify the blocking PID:**\\n```sql\\nSELECT pid, state, query_start, query \\nFROM pg_stat_activity \\nWHERE state != 'idle' AND query ILIKE '%orders_partition%';\\n```\\n\\n2. **Terminate if necessary:**\\n```sql\\nSELECT pg_terminate_backend(pid);\\n```\\n\\nIf this doesn't resolve the lag within 2 minutes, we may need to adjust the `max_standby_streaming_delay` parameter in `postgresql.conf` [2].",
    timestamp: "10:42 AM",
    sources: [
      { id: "1", title: "Datadog Alert: Postgres Replication Lag", url: "#" },
      { id: "2", title: "Runbook: Troubleshooting PG Streaming Replication", url: "#" }
    ]
  },
  {
    id: "msg-3",
    role: "user",
    content: "I terminated PID 49218. The lag is recovering. Can you add a task to review the standby streaming delay tomorrow?",
    timestamp: "10:44 AM"
  },
  {
    id: "msg-4",
    role: "assistant",
    content: "Glad to hear the lag is recovering.\\n\\nI've created a Jira ticket to review the PostgreSQL streaming delay settings:\\n\\n- [x] Create Jira Ticket: **DBA-892**\\n- [ ] Assign to Database Engineering\\n- [ ] Schedule review for tomorrow's standup\\n\\nI'll monitor the cluster for the next hour and alert you if the lag spikes again.",
    timestamp: "10:45 AM"
  }
];
""",
    "components/workspace/chat/ConversationHeader.tsx": """import React from "react";
import { Database, Cpu, Activity } from "lucide-react";

export default function ConversationHeader() {
  return (
    <div className="flex items-center justify-between border-b border-border bg-surface px-6 py-3 text-xs text-muted flex-shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Cpu size={14} className="text-primary" />
          <span className="font-medium text-foreground">GPT-4-Turbo</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Database size={14} />
          <span>text-embedding-3-large (FAISS)</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-emerald-500">
          <Activity size={14} />
          <span>System Normal</span>
        </div>
      </div>
    </div>
  );
}
""",
    "components/workspace/chat/MessageToolbar.tsx": """import React from "react";
import { Copy, RefreshCw, ThumbsUp, ThumbsDown, BookOpen } from "lucide-react";

interface MessageToolbarProps {
  sourcesCount?: number;
}

export default function MessageToolbar({ sourcesCount = 0 }: MessageToolbarProps) {
  return (
    <div className="flex items-center gap-1 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
      <button className="p-1.5 text-muted hover:text-foreground hover:bg-hover rounded-md transition-colors" title="Copy Message">
        <Copy size={14} />
      </button>
      <button className="p-1.5 text-muted/50 cursor-not-allowed rounded-md" title="Regenerate (Disabled)">
        <RefreshCw size={14} />
      </button>
      <div className="w-px h-3 bg-border mx-1"></div>
      <button className="p-1.5 text-muted hover:text-emerald-500 hover:bg-emerald-500/10 rounded-md transition-colors" title="Helpful">
        <ThumbsUp size={14} />
      </button>
      <button className="p-1.5 text-muted hover:text-red-500 hover:bg-red-500/10 rounded-md transition-colors" title="Not Helpful">
        <ThumbsDown size={14} />
      </button>
      
      {sourcesCount > 0 && (
        <>
          <div className="w-px h-3 bg-border mx-1"></div>
          <button className="flex items-center gap-1.5 px-2 py-1 text-xs text-muted hover:text-foreground hover:bg-hover rounded-md transition-colors">
            <BookOpen size={12} />
            View {sourcesCount} Sources
          </button>
        </>
      )}
    </div>
  );
}
""",
    "components/workspace/chat/CitationBadge.tsx": """import React from "react";

interface CitationBadgeProps {
  id: string;
}

export default function CitationBadge({ id }: CitationBadgeProps) {
  return (
    <sup className="inline-flex">
      <button className="text-[10px] font-medium bg-primary/10 text-primary border border-primary/20 rounded px-1 ml-0.5 hover:bg-primary/20 transition-colors">
        {id}
      </button>
    </sup>
  );
}
""",
    "components/workspace/chat/CodeBlock.tsx": """import React from "react";
import { Check, Copy } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";

interface CodeBlockProps {
  language: string;
  value: string;
}

// Custom theme mapping to our CSS variables
const customTheme = {
  'pre[class*="language-"]': {
    background: 'transparent',
    margin: 0,
    padding: '1rem',
    overflow: 'auto',
    fontSize: '0.875rem',
    lineHeight: '1.5',
    color: 'var(--text-primary)',
  },
  'code[class*="language-"]': {
    color: 'var(--text-primary)',
  },
  'comment': { color: 'var(--text-muted)' },
  'prolog': { color: 'var(--text-muted)' },
  'doctype': { color: 'var(--text-muted)' },
  'cdata': { color: 'var(--text-muted)' },
  'punctuation': { color: 'var(--text-muted)' },
  'namespace': { opacity: .7 },
  'property': { color: 'var(--color-error)' },
  'tag': { color: 'var(--color-info)' },
  'boolean': { color: 'var(--color-warning)' },
  'number': { color: 'var(--color-warning)' },
  'constant': { color: 'var(--color-warning)' },
  'symbol': { color: 'var(--color-warning)' },
  'deleted': { color: 'var(--color-error)' },
  'selector': { color: 'var(--color-success)' },
  'attr-name': { color: 'var(--color-warning)' },
  'string': { color: 'var(--color-success)' },
  'char': { color: 'var(--color-success)' },
  'builtin': { color: 'var(--color-success)' },
  'inserted': { color: 'var(--color-success)' },
  'operator': { color: 'var(--border-subtle)' },
  'entity': { color: 'var(--color-warning)', cursor: 'help' },
  'url': { color: 'var(--color-info)' },
  'variable': { color: 'var(--text-primary)' },
  'atrule': { color: 'var(--color-info)' },
  'attr-value': { color: 'var(--color-success)' },
  'keyword': { color: 'var(--color-info)' },
  'function': { color: 'var(--color-info)' },
  'class-name': { color: 'var(--color-warning)' },
  'regex': { color: 'var(--color-warning)' },
  'important': { color: 'var(--color-warning)', fontWeight: 'bold' },
};

export default function CodeBlock({ language, value }: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 rounded-md border border-border bg-[#0A0A0A] overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#141414] border-b border-border text-xs text-muted">
        <span className="font-mono">{language}</span>
        <button 
          onClick={handleCopy}
          className="flex items-center gap-1.5 hover:text-foreground transition-colors"
        >
          {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={customTheme as any}
        PreTag="div"
        customStyle={{ margin: 0, background: 'transparent' }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
}
""",
    "components/workspace/chat/MarkdownRenderer.tsx": """import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "./CodeBlock";
import CitationBadge from "./CitationBadge";

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  
  // Custom parsing for [1] style citations to render as CitationBadge
  const renderTextWithCitations = (text: string) => {
    const parts = text.split(/(\\[\\d+\\])/g);
    return parts.map((part, i) => {
      const match = part.match(/\\[(\\d+)\\]/);
      if (match) {
        return <CitationBadge key={i} id={match[1]} />;
      }
      return part;
    });
  };

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none text-foreground">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code(props: any) {
            const { children, className, node, ...rest } = props;
            const match = /language-(\\w+)/.exec(className || "");
            return match ? (
              <CodeBlock language={match[1]} value={String(children).replace(/\\n$/, "")} />
            ) : (
              <code className="bg-surface border border-border rounded px-1.5 py-0.5 text-[0.85em] font-mono" {...rest}>
                {children}
              </code>
            );
          },
          p({ children }) {
            // Check if children is a string to parse citations, else just return children
            return (
              <p className="mb-4 leading-relaxed whitespace-pre-wrap">
                {React.Children.map(children, child => {
                  if (typeof child === 'string') {
                    return renderTextWithCitations(child);
                  }
                  return child;
                })}
              </p>
            );
          },
          ul({ children }) {
            return <ul className="list-disc pl-5 mb-4 space-y-1">{children}</ul>;
          },
          ol({ children }) {
            return <ol className="list-decimal pl-5 mb-4 space-y-1">{children}</ol>;
          },
          li({ children, className }) {
            // Handle task lists from remark-gfm
            const isTask = className?.includes('task-list-item');
            return <li className={isTask ? "list-none flex items-start gap-2" : ""}>{children}</li>;
          },
          input({ type, checked }) {
            if (type === 'checkbox') {
              return (
                <input 
                  type="checkbox" 
                  checked={checked} 
                  readOnly 
                  className="mt-1 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-surface" 
                />
              );
            }
            return <input type={type} />;
          },
          a({ href, children }) {
            return <a href={href} className="text-primary hover:underline" target="_blank" rel="noreferrer">{children}</a>;
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
""",
    "components/workspace/chat/LoadingMessage.tsx": """import React from "react";

export default function LoadingMessage() {
  return (
    <div className="flex flex-col gap-1 w-full mt-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="font-semibold text-sm">OrbitDesk AI</div>
        <div className="text-xs text-muted">Generating...</div>
      </div>
      <div className="space-y-3">
        <div className="h-4 bg-surface border border-border/50 rounded animate-pulse w-3/4"></div>
        <div className="h-4 bg-surface border border-border/50 rounded animate-pulse w-full"></div>
        <div className="h-4 bg-surface border border-border/50 rounded animate-pulse w-5/6"></div>
      </div>
    </div>
  );
}
""",
    "components/workspace/chat/ChatMessage.tsx": """import React from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import MessageToolbar from "./MessageToolbar";
import { User } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sources?: any[];
}

export default function ChatMessage({ role, content, timestamp, sources = [] }: ChatMessageProps) {
  const isUser = role === "user";

  if (isUser) {
    return (
      <div className="w-full flex justify-end mb-8 group">
        <div className="max-w-[85%]">
          <div className="bg-surface border border-border rounded-2xl rounded-tr-sm px-4 py-3 text-sm text-foreground">
            {content}
          </div>
          <div className="text-[10px] text-muted text-right mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {timestamp}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex gap-4 mb-8 group">
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1.5">
          <span className="font-semibold text-sm text-foreground">OrbitDesk AI</span>
          <span className="text-[10px] text-muted">{timestamp}</span>
        </div>
        <div className="text-sm">
          <MarkdownRenderer content={content} />
        </div>
        <MessageToolbar sourcesCount={sources?.length} />
      </div>
    </div>
  );
}
""",
    "components/workspace/chat/ChatContainer.tsx": """import React from "react";
import ChatMessage from "./ChatMessage";
import LoadingMessage from "./LoadingMessage";
import { mockConversation } from "@/lib/mock-data";

export default function ChatContainer() {
  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 pt-6 pb-32">
      <div className="max-w-[800px] mx-auto w-full flex flex-col">
        {mockConversation.map((msg) => (
          <ChatMessage 
            key={msg.id}
            role={msg.role as any}
            content={msg.content}
            timestamp={msg.timestamp}
            sources={msg.sources}
          />
        ))}
        {/* Uncomment to test loading state */}
        {/* <LoadingMessage /> */}
      </div>
    </div>
  );
}
""",
    "app/page.tsx": """import React from "react";
import ConversationHeader from "@/components/workspace/chat/ConversationHeader";
import ChatContainer from "@/components/workspace/chat/ChatContainer";
import PromptInput from "@/components/workspace/PromptInput";

export default function Home() {
  return (
    <div className="flex flex-col h-full relative w-full overflow-hidden">
      <ConversationHeader />
      <ChatContainer />
      <div className="absolute bottom-6 left-0 right-0 px-4 md:px-8 flex justify-center pointer-events-none">
        <div className="w-full max-w-[800px] pointer-events-auto shadow-2xl rounded-xl">
          <PromptInput />
        </div>
      </div>
    </div>
  );
}
""",
    "components/workspace/PromptInput.tsx": """"use client";
import React, { useRef, useEffect } from "react";
import { Paperclip, ArrowUp, Square } from "lucide-react";

export default function PromptInput() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  };

  return (
    <div className={`w-full bg-surface border border-border rounded-xl flex flex-col p-2 transition-colors focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 ${isLoading ? 'opacity-70' : ''}`}>
      <textarea 
        ref={textareaRef}
        onChange={adjustHeight}
        disabled={isLoading}
        className="w-full bg-transparent resize-none outline-none px-2 pt-2 pb-1 text-sm max-h-[200px] min-h-[44px] text-foreground placeholder:text-muted disabled:cursor-not-allowed" 
        placeholder="Reply to OrbitDesk AI..."
        rows={1}
      />
      <div className="flex items-center justify-between mt-1 pt-1">
        <button 
          disabled={isLoading}
          className="p-1.5 text-muted hover:text-foreground rounded-lg hover:bg-hover transition-colors disabled:opacity-50"
        >
          <Paperclip size={16} />
        </button>
        <button 
          disabled={isLoading}
          className="p-1.5 bg-foreground text-background rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center w-8 h-8"
        >
          {isLoading ? <Square size={14} className="fill-current" /> : <ArrowUp size={16} />}
        </button>
      </div>
    </div>
  );
}
""",
    "scripts/take-screenshot.js": """const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({ 
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  // Set viewport to desktop 1440px
  await page.setViewport({ width: 1440, height: 900 });
  
  console.log("Navigating to http://localhost:3000 ...");
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 30000 });
  
  // Wait for 2 seconds to ensure everything is rendered
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  const dest = 'C:\\\\Users\\\\Prathamesh\\\\.gemini\\\\antigravity\\\\scratch\\\\local-ai-support-agent\\\\frontend\\\\desktop_real.png';
  await page.screenshot({ path: dest });
  console.log(`Saved screenshot to ${dest}`);
  
  await browser.close();
})();
"""
}

for filepath, content in files.items():
    full_path = os.path.join(base_dir, filepath)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)
print("Sprint 2 Scaffold complete.")
