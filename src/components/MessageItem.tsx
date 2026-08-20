import React from 'react';
import { ChatMessage, MCQOption } from '../types';
import { Terminal, Copy, Check, Sparkles, HelpCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface MessageItemProps {
  message: ChatMessage;
  onSelectOption?: (option: MCQOption, question: string) => void;
  onRequestHint?: () => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({ 
  message, 
  onSelectOption,
  onRequestHint 
}) => {
  const isMastermind = message.sender === 'mastermind';
  const isSystem = message.sender === 'system';
  const [copiedAscii, setCopiedAscii] = React.useState(false);

  const handleCopyAscii = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAscii(true);
    setTimeout(() => setCopiedAscii(false), 2000);
  };

  // Render Meme Protocol Card matching Artistic Flair Design
  const renderMemeBreak = (content: string) => {
    return (
      <div className="my-4 p-4 bg-[#111] border border-[#333] rounded shadow-lg font-mono">
        <div className="text-[10px] uppercase tracking-widest text-[#39FF14] mb-2 font-bold flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#39FF14] animate-ping"></span>
          MEME PROTOCOL
        </div>
        <p className="text-xs leading-relaxed text-slate-300 whitespace-pre-wrap italic">
          {content}
        </p>
      </div>
    );
  };

  // Render Socratic Nudge matching Artistic Flair Design
  const renderSocraticNudge = (nudge: string) => {
    return (
      <div className="my-4 p-4 bg-[#0c1a0c] border border-[#39FF14]/60 rounded shadow-[0_0_12px_rgba(57,255,20,0.15)] font-mono">
        <div className="text-[10px] uppercase tracking-widest text-[#39FF14] font-bold mb-1.5 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-[#39FF14]" />
          SOCRATIC NUDGE // INTEL
        </div>
        <div className="text-xs text-[#d1ffd1] leading-relaxed">
          {nudge}
        </div>
      </div>
    );
  };

  // Process text to isolate Meme Break and Socratic Nudge if present
  let displayContent = message.content;
  let memeContent: string | null = null;
  let nudgeContent: string | null = null;

  if (displayContent.includes('[Meme Break]')) {
    const parts = displayContent.split('[Meme Break]');
    displayContent = parts[0];
    const rest = parts[1] || '';

    if (rest.includes('[Socratic Nudge]')) {
      const [m, n] = rest.split('[Socratic Nudge]');
      memeContent = m.trim();
      nudgeContent = n.trim();
    } else {
      memeContent = rest.trim();
    }
  } else if (displayContent.includes('[Socratic Nudge]')) {
    const parts = displayContent.split('[Socratic Nudge]');
    displayContent = parts[0];
    nudgeContent = parts[1].trim();
  }

  return (
    <div className="px-4 py-3 font-mono">
      {isMastermind ? (
        <div className="p-5 sm:p-6 bg-[#0A0A0A] border border-[#222] rounded-lg shadow-2xl relative my-2">
          {/* Top diagnostic tag */}
          <div className="absolute -top-3 left-4 bg-[#39FF14] text-black text-[10px] font-extrabold px-2.5 py-0.5 tracking-wider uppercase shadow-md flex items-center gap-1.5">
            <span>MASTERMIND_DIAGNOSTIC</span>
            {message.step && <span>// STEP 0{message.step}</span>}
          </div>

          <div className="flex items-center justify-between text-[10px] text-[#666] mb-3 pt-1">
            <span className="uppercase tracking-widest text-[#888]">
              THE SOCRATIC MASTERMIND
            </span>
            <span>{message.timestamp}</span>
          </div>

          {/* Text Markdown */}
          {displayContent.trim() && (
            <div className="text-xs sm:text-sm text-slate-100 leading-relaxed prose prose-invert max-w-none prose-p:my-1.5 prose-code:text-[#39FF14] prose-code:bg-[#111] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:border prose-code:border-[#333]">
              <ReactMarkdown
                components={{
                  code({ node, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const isAscii = match && (match[1] === 'ascii' || match[1] === 'text');
                    const codeString = String(children).replace(/\n$/, '');

                    if (isAscii || codeString.includes('->') || codeString.includes('+-') || codeString.includes('||') || codeString.includes('___')) {
                      return (
                        <div className="relative my-3 rounded border border-[#222] bg-[#111] shadow-inner">
                          <div className="flex items-center justify-between px-3 py-1.5 bg-[#080808] border-b border-[#222] text-[10px] font-mono text-[#666]">
                            <span className="flex items-center gap-1.5 text-[#39FF14]">
                              <Terminal className="w-3 h-3" /> TRACE_VISUALIZATION
                            </span>
                            <button
                              onClick={() => handleCopyAscii(codeString)}
                              className="flex items-center gap-1 text-[#666] hover:text-[#39FF14] transition-colors cursor-pointer"
                            >
                              {copiedAscii ? <Check className="w-3 h-3 text-[#39FF14]" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedAscii ? 'COPIED' : 'COPY'}</span>
                            </button>
                          </div>
                          <pre className="p-4 text-xs sm:text-sm font-mono text-[#39FF14] overflow-x-auto bg-[#111] whitespace-pre leading-snug">
                            {children}
                          </pre>
                        </div>
                      );
                    }

                    return (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {displayContent}
              </ReactMarkdown>
            </div>
          )}

          {/* Meme Protocol Section */}
          {memeContent && renderMemeBreak(memeContent)}

          {/* Socratic Nudge Section */}
          {nudgeContent && renderSocraticNudge(nudgeContent)}

          {/* Interactive MCQ Component */}
          {message.mcq && message.mcq.options && message.mcq.options.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[#222] space-y-3">
              <div className="text-xs uppercase text-[#888] tracking-widest font-bold flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-[#39FF14]" />
                <span>CHOOSE YOUR WEAPON / HYPOTHESIS:</span>
              </div>

              {message.mcq.question && (
                <p className="text-xs text-slate-300 font-bold mb-3">
                  {message.mcq.question}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {message.mcq.options.map((option) => (
                  <button
                    key={option.key}
                    onClick={() => onSelectOption && onSelectOption(option, message.mcq?.question || '')}
                    className="p-3.5 border border-[#333] hover:border-[#39FF14] hover:bg-[#0c1a0c] cursor-pointer transition-all bg-[#080808] rounded group text-left flex flex-col justify-between"
                  >
                    <div className="text-[#39FF14] font-bold text-xs mb-1 group-hover:underline flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded bg-[#111] border border-[#39FF14]/40 flex items-center justify-center text-[10px] text-[#39FF14]">
                        {option.key}
                      </span>
                      <span>OPTION {option.key}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 group-hover:text-slate-200 leading-snug">
                      {option.text}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* User Message or System */
        <div className={`p-4 rounded border my-2 ${
          isSystem 
            ? 'bg-[#111] border-[#333] text-rose-400' 
            : 'bg-[#111] border-[#222] text-[#d1d1d1]'
        }`}>
          <div className="flex items-center justify-between text-[10px] text-[#666] mb-1.5">
            <span className="font-bold uppercase tracking-wider text-[#39FF14]/80">
              {isSystem ? 'SYSTEM_ALERT' : '> USER_QUERY'}
            </span>
            <span>{message.timestamp}</span>
          </div>
          <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </div>
        </div>
      )}
    </div>
  );
};
