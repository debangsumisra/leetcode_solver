import React from 'react';
import { Terminal, RefreshCw, BookOpen, Layers, Zap } from 'lucide-react';
import { Problem } from '../types';

interface HeaderProps {
  currentProblem: Problem | null;
  currentStep: number;
  onOpenProblemModal: () => void;
  onOpenCheatSheet: () => void;
  onRequestHint: () => void;
  onResetSession: () => void;
  isLoading: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentProblem,
  currentStep,
  onOpenProblemModal,
  onOpenCheatSheet,
  onRequestHint,
  onResetSession,
  isLoading
}) => {
  const getDifficultyBadge = (diff?: string) => {
    switch (diff) {
      case 'Easy':
        return 'text-[#39FF14] bg-[#0c1a0c] border-[#39FF14]/50';
      case 'Medium':
        return 'text-amber-400 bg-amber-950/40 border-amber-500/40';
      case 'Hard':
        return 'text-rose-400 bg-rose-950/40 border-rose-500/40';
      default:
        return 'text-zinc-400 bg-[#111] border-[#333]';
    }
  };

  return (
    <header className="bg-[#050505] border-b border-[#222] px-4 py-3 sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 font-mono shadow-xl">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded bg-[#111] border border-[#39FF14]/50 flex items-center justify-center shadow-[0_0_12px_rgba(57,255,20,0.25)]">
          <Terminal className="w-4 h-4 text-[#39FF14]" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-black text-white leading-none tracking-tight">
              SOCRATIC <span className="text-[#39FF14]">MASTERMIND</span>
            </h1>
            <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-[#111] text-[#39FF14] border border-[#39FF14]/40">
              <span className="w-1.5 h-1.5 rounded-full bg-[#39FF14] animate-pulse"></span>
              8-STEP PROTOCOL
            </span>
          </div>
          <p className="text-[11px] text-[#888] font-mono tracking-tight mt-0.5">
            TEACH_HOW_TO_THINK // NO_SPOILERS // SYSTEM_ONLINE
          </p>
        </div>
      </div>

      {/* Current Problem & Controls */}
      <div className="flex items-center flex-wrap gap-2">
        {currentProblem ? (
          <button
            onClick={onOpenProblemModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-[#0A0A0A] hover:bg-[#151515] border border-[#333] hover:border-[#39FF14] text-xs text-[#d1d1d1] transition-all group cursor-pointer"
            title="Change LeetCode Problem"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#666] group-hover:text-[#39FF14] transition-colors" />
            <span className="font-bold text-white max-w-[160px] sm:max-w-[220px] truncate">
              {currentProblem.number ? `#${currentProblem.number} ` : ''}{currentProblem.title}
            </span>
            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wider ${getDifficultyBadge(currentProblem.difficulty)}`}>
              {currentProblem.difficulty}
            </span>
          </button>
        ) : (
          <button
            onClick={onOpenProblemModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0c1a0c] hover:bg-[#142914] text-[#39FF14] border border-[#39FF14] text-xs font-bold transition-all cursor-pointer shadow-[0_0_10px_rgba(57,255,20,0.2)]"
          >
            <BookOpen className="w-3.5 h-3.5" /> SELECT OBJECTIVE
          </button>
        )}

        <button
          onClick={onOpenCheatSheet}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#0A0A0A] hover:bg-[#151515] border border-[#333] hover:border-[#39FF14]/60 text-zinc-300 text-xs font-medium transition-all cursor-pointer"
          title="Big-O & Algorithm Matrix"
        >
          <Layers className="w-3.5 h-3.5 text-[#39FF14]" />
          <span className="hidden sm:inline text-[11px] uppercase tracking-wider">Big-O Matrix</span>
        </button>

        <button
          onClick={onRequestHint}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#111] hover:bg-[#1a1a1a] text-[#39FF14] border border-[#39FF14] text-xs font-bold uppercase tracking-wider transition-all shadow-[0_0_12px_rgba(57,255,20,0.15)] cursor-pointer disabled:opacity-50"
          title="Trigger Meme Protocol & Socratic Nudge"
        >
          <Zap className="w-3.5 h-3.5 text-[#39FF14] fill-current animate-pulse" />
          <span>MEME / HINT</span>
        </button>

        <button
          onClick={onResetSession}
          className="flex items-center justify-center p-2 rounded bg-[#0A0A0A] hover:bg-[#151515] border border-[#333] hover:border-[#666] text-zinc-400 hover:text-white text-xs transition-colors cursor-pointer"
          title="Reset Socratic Session"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
