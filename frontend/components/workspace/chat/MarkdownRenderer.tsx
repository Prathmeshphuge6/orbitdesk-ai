import { memo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { CodeBlock } from "./CodeBlock";

interface MarkdownRendererProps {
  content: string;
}

const markdownComponents: Components = {
  a: ({ children, href }) => (
    <a href={href} rel="noreferrer" target="_blank">
      {children}
    </a>
  ),
  blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  code: ({ children, className, node, ...properties }) => {
    const languageMatch = /language-([\w-]+)/.exec(className ?? "");
    const value = String(children).replace(/\n$/, "");

    if (node && languageMatch) {
      return <CodeBlock language={languageMatch[1]} value={value} />;
    }

    return (
      <code className="markdown-inline-code" {...properties}>
        {children}
      </code>
    );
  },
  h1: ({ children }) => <h1>{children}</h1>,
  h2: ({ children }) => <h2>{children}</h2>,
  h3: ({ children }) => <h3>{children}</h3>,
  table: ({ children }) => (
    <div className="markdown-table-wrapper">
      <table>{children}</table>
    </div>
  ),
};

export const MarkdownRenderer = memo(function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="markdown-content">
      <ReactMarkdown components={markdownComponents} remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  );
});
