"use client";

import { Check, ChevronDown, ChevronUp, Copy } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { memo, useState } from "react";

import { copyText } from "./copy";

interface CodeBlockProps {
  language: string;
  value: string;
}

export const CodeBlock = memo(function CodeBlock({ language, value }: CodeBlockProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCopy = async () => {
    const copied = await copyText(value);
    setIsCopied(copied);

    if (copied) {
      window.setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const languageLabel = language === "text" ? "Plain text" : language;

  return (
    <section className={`code-block${isExpanded ? " code-block--expanded" : ""}`}>
      <header className="code-block__header">
        <span>{languageLabel}</span>
        <div className="code-block__actions">
          <button
            aria-label={isExpanded ? "Collapse code block" : "Expand code block"}
            className="code-block__button"
            onClick={() => setIsExpanded((current) => !current)}
            type="button"
          >
            {isExpanded ? <ChevronUp aria-hidden="true" size={15} /> : <ChevronDown aria-hidden="true" size={15} />}
          </button>
          <button
            aria-label={isCopied ? "Code copied" : "Copy code"}
            className="code-block__button"
            onClick={handleCopy}
            type="button"
          >
            {isCopied ? <Check aria-hidden="true" size={15} /> : <Copy aria-hidden="true" size={15} />}
          </button>
        </div>
      </header>
      <SyntaxHighlighter language={language} PreTag="div" useInlineStyles={false}>
        {value}
      </SyntaxHighlighter>
    </section>
  );
});
