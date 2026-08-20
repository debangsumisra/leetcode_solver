import React from 'react';
import { X, Layers, Zap, Cpu } from 'lucide-react';

interface CheatSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CheatSheetModal: React.FC<CheatSheetModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm font-mono">
      <div className="bg-[#050505] border border-[#333] rounded-lg w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden ring-1 ring-[#39FF14]/20 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#222] bg-[#0A0A0A]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-[#111] text-[#39FF14] border border-[#39FF14]/40 shadow-[0_0_8px_rgba(57,255,20,0.2)]">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">
                STEP 06: BIG-O & CONSTRAINT MATRIX
              </h2>
              <p className="text-[11px] text-[#777] uppercase tracking-tight">
                BENCHMARK: ~10^8 OPERATIONS/SEC IN MODERN RUNTIMES
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded text-[#666] hover:text-white hover:bg-[#151515] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-4 text-xs custom-scrollbar">
          {/* Constraints table */}
          <div className="rounded border border-[#222] overflow-hidden">
            <table className="w-full text-left font-mono">
              <thead className="bg-[#0A0A0A] text-[#888] border-b border-[#222] text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="p-2.5 font-bold">Input Size (N)</th>
                  <th className="p-2.5 font-bold">Max Allowed Big-O</th>
                  <th className="p-2.5 font-bold">Algorithm Archetypes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818] bg-[#050505] text-[#ccc] text-[11px]">
                <tr className="hover:bg-[#0c1a0c]">
                  <td className="p-2.5 text-rose-400 font-bold">N &lt;= 10 to 12</td>
                  <td className="p-2.5 text-rose-400 font-bold">O(N!) or O(N^2 * 2^N)</td>
                  <td className="p-2.5 text-[#888]">Backtracking, Permutations, TSP</td>
                </tr>
                <tr className="hover:bg-[#0c1a0c]">
                  <td className="p-2.5 text-orange-400 font-bold">N &lt;= 20 to 25</td>
                  <td className="p-2.5 text-orange-400 font-bold">O(2^N) or O(N * 2^N)</td>
                  <td className="p-2.5 text-[#888]">Subsets, Bitmask DP, Recursion</td>
                </tr>
                <tr className="hover:bg-[#0c1a0c]">
                  <td className="p-2.5 text-yellow-400 font-bold">N &lt;= 100 to 500</td>
                  <td className="p-2.5 text-yellow-400 font-bold">O(N^3)</td>
                  <td className="p-2.5 text-[#888]">Floyd-Warshall, 3D DP, Brute 3-loops</td>
                </tr>
                <tr className="hover:bg-[#0c1a0c]">
                  <td className="p-2.5 text-amber-300 font-bold">N &lt;= 1,000 to 3,000</td>
                  <td className="p-2.5 text-amber-300 font-bold">O(N^2)</td>
                  <td className="p-2.5 text-[#888]">2D DP, Nested Loops, 3Sum with 1-loop</td>
                </tr>
                <tr className="hover:bg-[#0c1a0c]">
                  <td className="p-2.5 text-[#39FF14] font-bold">N &lt;= 10^5 to 2*10^5</td>
                  <td className="p-2.5 text-[#39FF14] font-bold">O(N log N) or O(N)</td>
                  <td className="p-2.5 text-[#888]">Sorting, Two Pointers, Sliding Window, Monotonic Stack</td>
                </tr>
                <tr className="hover:bg-[#0c1a0c]">
                  <td className="p-2.5 text-cyan-300 font-bold">N &gt;= 10^9</td>
                  <td className="p-2.5 text-cyan-300 font-bold">O(log N) or O(1)</td>
                  <td className="p-2.5 text-[#888]">Binary Search, Math, Bitwise tricks</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Mastermind Socratic Wisdom */}
          <div className="p-3.5 rounded bg-[#0c1a0c] border border-[#39FF14]/40 space-y-2">
            <h4 className="font-bold text-[#39FF14] flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider">
              <Zap className="w-4 h-4 text-[#39FF14]" /> MASTERMIND_CORE // CONSTRAINT AXIOM
            </h4>
            <p className="text-slate-300 leading-relaxed font-mono text-xs">
              When Step 1 interrogation reveals <code className="text-[#39FF14] font-bold bg-black px-1.5 py-0.5 rounded border border-[#39FF14]/30">N = 10^5</code>, any <code className="text-rose-400 font-bold bg-black px-1.5 py-0.5 rounded border border-rose-500/30">O(N^2)</code> nested loop produces <strong>10^10 operations</strong> and triggers an instant <strong>Time Limit Exceeded (TLE)</strong>. The optimal architecture MUST execute in <code className="text-[#39FF14] font-bold bg-black px-1.5 py-0.5 rounded border border-[#39FF14]/30">O(N log N)</code> or <code className="text-[#39FF14] font-bold bg-black px-1.5 py-0.5 rounded border border-[#39FF14]/30">O(N)</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
