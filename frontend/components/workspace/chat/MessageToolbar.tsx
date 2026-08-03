"use client";

import { Check, Copy, RotateCcw, ThumbsDown, ThumbsUp, Bookmark } from "lucide-react";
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
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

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
        icon={isCopied ? <Check aria-hidden="true" size={14} /> : <Copy aria-hidden="true" size={14} />}
        label={isCopied ? "Copied" : "Copy"}
        onClick={handleCopy}
      />
      
      {/* Separator */}
      <div style={{ width: 1, height: 12, background: "var(--border-subtle)", margin: "0 4px" }} />
      
      <ToolbarButton 
        icon={<ThumbsUp aria-hidden="true" size={14} fill={isLiked ? "currentColor" : "none"} />} 
        label="Helpful" 
        onClick={() => { setIsLiked(!isLiked); setIsDisliked(false); }}
      />
      <ToolbarButton 
        icon={<ThumbsDown aria-hidden="true" size={14} fill={isDisliked ? "currentColor" : "none"} />} 
        label="Not Helpful" 
        onClick={() => { setIsDisliked(!isDisliked); setIsLiked(false); }}
      />
      
      <div style={{ width: 1, height: 12, background: "var(--border-subtle)", margin: "0 4px" }} />
      
      <ToolbarButton 
        icon={<Bookmark aria-hidden="true" size={14} fill={isBookmarked ? "currentColor" : "none"} />} 
        label="Bookmark" 
        onClick={() => setIsBookmarked(!isBookmarked)}
      />
      <ToolbarButton disabled icon={<RotateCcw aria-hidden="true" size={14} />} label="Regenerate" />
    </footer>
  );
});
