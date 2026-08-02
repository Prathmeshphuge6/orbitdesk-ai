"use client";

import { Check, Copy, Database, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { memo, useState, type ReactNode } from "react";

import { copyText } from "./copy";

interface MessageToolbarProps {
  content: string;
}

interface ToolbarButtonProps {
  disabled?: boolean;
  icon: ReactNode;
  label: string;
  onClick?: () => void;
}

function ToolbarButton({ disabled = false, icon, label, onClick }: ToolbarButtonProps) {
  return (
    <button
      aria-label={label}
      className="message-toolbar__button"
      disabled={disabled}
      onClick={onClick}
      title={label}
      type="button"
    >
      {icon}
    </button>
  );
}

export const MessageToolbar = memo(function MessageToolbar({ content }: MessageToolbarProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    const copied = await copyText(content);
    setIsCopied(copied);

    if (copied) {
      window.setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <footer className="message-toolbar" aria-label="Assistant response actions">
      <ToolbarButton
        icon={isCopied ? <Check aria-hidden="true" size={15} /> : <Copy aria-hidden="true" size={15} />}
        label={isCopied ? "Copied" : "Copy"}
        onClick={handleCopy}
      />
      <ToolbarButton icon={<ThumbsUp aria-hidden="true" size={15} />} label="Helpful" />
      <ToolbarButton icon={<ThumbsDown aria-hidden="true" size={15} />} label="Not Helpful" />
      <ToolbarButton icon={<Database aria-hidden="true" size={15} />} label="View Sources" />
      <ToolbarButton disabled icon={<RotateCcw aria-hidden="true" size={15} />} label="Regenerate" />
    </footer>
  );
});
