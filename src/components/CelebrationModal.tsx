import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, CheckCircle2, ArrowRight, Zap } from 'lucide-react';
import { Problem } from '../types';

interface CelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  problem: Problem | null;
  onNextProblem: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  onClose,
  problem,
  onNextProblem
}) => {
  useEffect(() => {
    if (isOpen) {
      // Trigger festive neon confetti
      const end = Date.now() + 3 * 1000;
      const colors = ['#39FF14', '#00ffcc', '#ffff00', '#ffffff'];

      (function frame() {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 60,
          origin: { x: 0 },
          colors: colors
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 60,
          origin: { x: 1 },
          colors: colors
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md font-mono">
      <div className="bg-[#050505] border-2 border-[#39FF14] rounded-lg w-full max-w-md p-6 flex flex-col items-center text-center shadow-[0_0_30px_rgba(57,255,20,0.3)] animate-in fade-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded bg-[#111] border border-[#39FF14] flex items-center justify-center shadow-[0_0_15px_rgba(57,255,20,0.5)] mb-4">
          <Trophy className="w-8 h-8 text-[#39FF14]" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#0c1a0c] border border-[#39FF14]/50 text-[#39FF14] text-xs font-black uppercase tracking-wider mb-2 font-mono">
          <Zap className="w-3.5 h-3.5 fill-current" /> ALL 8 STEPS MASTERED
        </div>

        <h2 className="text-lg font-black text-white uppercase tracking-wider mb-1">
          FINAL BOSS NEUTRALIZED
        </h2>
        <p className="text-xs text-[#888] mb-5">
          Conquered <span className="text-[#39FF14] font-bold">{problem?.title || 'this challenge'}</span> through 100% Socratic reasoning with zero solution leaks.
        </p>

        {/* Certificate Card */}
        <div className="w-full p-4 rounded bg-[#0A0A0A] border border-[#222] text-left space-y-2 mb-6 text-xs font-mono">
          <div className="flex items-center justify-between text-[#888]">
            <span className="uppercase text-[10px]">OBJECTIVE:</span>
            <span className="font-bold text-white uppercase">{problem?.title}</span>
          </div>
          <div className="flex items-center justify-between text-[#888]">
            <span className="uppercase text-[10px]">DIFFICULTY:</span>
            <span className="font-bold text-[#39FF14] uppercase">{problem?.difficulty}</span>
          </div>
          <div className="flex items-center justify-between text-[#888]">
            <span className="uppercase text-[10px]">CATEGORY:</span>
            <span className="font-bold text-cyan-300 uppercase">{problem?.category}</span>
          </div>
          <div className="pt-2 border-t border-[#222] flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-[#39FF14] shrink-0" />
            <span className="text-[10px] text-[#39FF14]/90 uppercase">VERIFIED RIGOROUSLY BY THE MASTERMIND</span>
          </div>
        </div>

        <div className="flex gap-2.5 w-full">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded bg-[#111] hover:bg-[#181818] border border-[#333] hover:border-[#666] text-[#888] hover:text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            REVIEW LOGS
          </button>
          <button
            onClick={() => {
              onClose();
              onNextProblem();
            }}
            className="flex-1 py-2.5 rounded bg-[#39FF14] hover:bg-[#32e012] text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(57,255,20,0.3)] transition-all cursor-pointer"
          >
            <span>NEXT CHALLENGE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
