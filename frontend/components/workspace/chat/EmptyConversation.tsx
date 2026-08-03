import { memo } from "react";
import { Sparkles, ArrowRight, FileText, Bot, Shield, Database } from "lucide-react";
import { useConversation } from "../../../hooks/useConversation";
import { useChatStore } from "../../../store/chatStore";

export const EmptyConversation = memo(function EmptyConversation() {
  const { promptExamples } = useConversation();
  const sendMessage = useChatStore((s) => s.sendMessage);
  
  // Define premium icons per category
  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case "knowledge": return <Database size={16} />;
      case "documents": return <FileText size={16} />;
      case "admin": return <Shield size={16} />;
      default: return <Bot size={16} />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full max-w-4xl mx-auto px-6 py-12 animate-in fade-in duration-500">
      <div className="w-12 h-12 rounded-2xl bg-[var(--accent-subtle)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent)] mb-6 shadow-sm">
        <Sparkles size={24} strokeWidth={1.5} />
      </div>
      
      <p className="text-[11px] font-semibold tracking-widest uppercase text-[var(--text-muted)] mb-2">OrbitDesk AI</p>
      <h2 className="text-[28px] font-bold text-[var(--text-primary)] mb-3 tracking-tight">How can I help you today?</h2>
      <p className="text-[15px] text-[var(--text-secondary)] max-w-lg text-center mb-12 leading-relaxed">
        I can search the knowledge base, analyze documents, and answer complex questions about OrbitDesk operations.
      </p>
      
      {promptExamples?.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-3xl" aria-label="Suggested questions">
          {promptExamples.slice(0, 4).map((example) => (
            <button 
              key={example.id}
              onClick={() => sendMessage(example.title)}
              className="group text-left p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:shadow-md transition-all duration-200 flex flex-col gap-3 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--text-muted)] tracking-wide uppercase">
                  {getCategoryIcon(example.category || "knowledge")}
                  {example.category || "General"}
                </div>
                <div className="w-6 h-6 rounded-full flex items-center justify-center bg-[var(--bg-elevated)] text-[var(--text-muted)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors duration-200">
                  <ArrowRight size={14} />
                </div>
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-1 leading-tight group-hover:text-[var(--accent)] transition-colors">
                  {example.title}
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  {example.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
});
