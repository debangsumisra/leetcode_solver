import React, { useState } from 'react';
import { Problem } from '../types';
import { CURATED_PROBLEMS } from '../data/problems';
import { 
  X, Search, Sparkles, BookOpen, PlusCircle, 
  ArrowRight, Loader2, Zap 
} from 'lucide-react';

interface ProblemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProblem: (problem: Problem) => void;
}

export const ProblemModal: React.FC<ProblemModalProps> = ({
  isOpen,
  onClose,
  onSelectProblem
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [customProblemText, setCustomProblemText] = useState('');
  const [isParsingCustom, setIsParsingCustom] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [tab, setTab] = useState<'catalog' | 'custom'>('catalog');

  if (!isOpen) return null;

  const filteredProblems = CURATED_PROBLEMS.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (p.number && p.number.toString().includes(searchTerm));
    const matchesDiff = selectedDifficulty === 'all' || p.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();
    return matchesSearch && matchesDiff;
  });

  const handleParseCustom = async () => {
    if (!customProblemText.trim()) return;
    setIsParsingCustom(true);
    setParseError(null);
    try {
      const res = await fetch('/api/parse-problem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemText: customProblemText })
      });
      const data = await res.json();
      if (data.problem) {
        onSelectProblem(data.problem);
        onClose();
      } else {
        setParseError(data.error || 'Failed to parse problem.');
      }
    } catch (e: any) {
      console.error("Failed to parse custom problem", e);
      setParseError(e?.message || 'Connection error while formulating problem.');
    } finally {
      setIsParsingCustom(false);
    }
  };

  const getDifficultyBadge = (diff: string) => {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm font-mono">
      <div className="bg-[#050505] border border-[#333] rounded-lg w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden ring-1 ring-[#39FF14]/20 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#222] bg-[#0A0A0A]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-[#111] text-[#39FF14] border border-[#39FF14]/40 shadow-[0_0_8px_rgba(57,255,20,0.2)]">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">
                SELECT OBJECTIVE / CHALLENGE
              </h2>
              <p className="text-[11px] text-[#777] uppercase tracking-tight">
                CHOOSE BLIND 75 / TOP 150 PATTERN OR PARSE CUSTOM CHALLENGE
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

        {/* Tabs */}
        <div className="flex border-b border-[#222] px-4 bg-[#080808]">
          <button
            onClick={() => setTab('catalog')}
            className={`py-2.5 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
              tab === 'catalog'
                ? 'border-[#39FF14] text-[#39FF14]'
                : 'border-transparent text-[#666] hover:text-[#bbb]'
            }`}
          >
            Curated Catalog ({CURATED_PROBLEMS.length})
          </button>
          <button
            onClick={() => setTab('custom')}
            className={`py-2.5 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              tab === 'custom'
                ? 'border-[#39FF14] text-[#39FF14]'
                : 'border-transparent text-[#666] hover:text-[#bbb]'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Custom Objective</span>
          </button>
        </div>

        {/* Tab Content */}
        {tab === 'catalog' ? (
          <div className="flex-1 flex flex-col overflow-hidden p-4 space-y-3">
            {/* Search & Filters */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#555]" />
                <input
                  type="text"
                  placeholder="SEARCH_PATTERN (e.g. Sliding Window, Two Pointers, DP)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-[#0A0A0A] border border-[#222] focus:border-[#39FF14] rounded text-xs text-white placeholder:text-[#555] font-mono outline-none"
                />
              </div>

              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="bg-[#0A0A0A] border border-[#222] focus:border-[#39FF14] rounded px-3 py-2 text-xs text-[#39FF14] font-bold uppercase cursor-pointer outline-none"
              >
                <option value="all">ALL TIERS</option>
                <option value="easy">EASY</option>
                <option value="medium">MEDIUM</option>
                <option value="hard">HARD</option>
              </select>
            </div>

            {/* Problem List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {filteredProblems.map((problem) => (
                <div
                  key={problem.id}
                  onClick={() => {
                    onSelectProblem(problem);
                    onClose();
                  }}
                  className="p-3 rounded bg-[#0A0A0A] hover:bg-[#0e1f0e] border border-[#222] hover:border-[#39FF14] transition-all cursor-pointer group flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#39FF14]">
                        {problem.number ? `#${problem.number}` : ''}
                      </span>
                      <h4 className="text-xs font-bold text-white group-hover:text-[#39FF14] transition-colors uppercase">
                        {problem.title}
                      </h4>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase ${getDifficultyBadge(problem.difficulty)}`}>
                        {problem.difficulty}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#666] font-mono uppercase tracking-wider">
                      CATEGORY: <span className="text-slate-300">{problem.category}</span>
                    </p>
                  </div>

                  <button className="opacity-0 group-hover:opacity-100 p-1.5 rounded bg-[#111] text-[#39FF14] border border-[#39FF14]/40 transition-all">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {filteredProblems.length === 0 && (
                <div className="text-center py-8 text-[#555] text-xs uppercase">
                  NO OBJECTIVES MATCHED QUERY.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 p-4 space-y-3 overflow-y-auto custom-scrollbar">
            <div className="p-3 rounded bg-[#0c1a0c] border border-[#39FF14]/40 text-xs text-[#39FF14] space-y-1">
              <p className="font-bold flex items-center gap-1.5 uppercase">
                <Zap className="w-3.5 h-3.5 text-[#39FF14]" /> AI Problem Parser Protocol
              </p>
              <p className="text-slate-300 text-[11px]">
                Paste any problem statement, constraints, or custom scenario. The Mastermind will automatically formulate testcases and launch Step 1.
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#888] mb-1.5 uppercase tracking-wider">
                Raw Problem Text / Constraints:
              </label>
              <textarea
                value={customProblemText}
                onChange={(e) => {
                  setCustomProblemText(e.target.value);
                  if (parseError) setParseError(null);
                }}
                placeholder="Paste problem statement, constraints, and sample inputs..."
                className="w-full h-40 p-3 bg-[#0A0A0A] border border-[#222] focus:border-[#39FF14] rounded text-xs text-[#39FF14] font-mono focus:outline-none resize-none placeholder:text-[#444]"
              />
            </div>

            {parseError && (
              <div className="p-2.5 rounded bg-rose-950/40 border border-rose-500/40 text-rose-300 text-[11px] font-mono">
                {parseError}
              </div>
            )}

            <button
              onClick={handleParseCustom}
              disabled={isParsingCustom || !customProblemText.trim()}
              className="w-full py-2.5 rounded bg-[#39FF14] hover:bg-[#32e012] text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(57,255,20,0.3)] cursor-pointer disabled:opacity-40 transition-all"
            >
              {isParsingCustom ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>ANALYZING & COMPILING OBJECTIVE...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>LAUNCH SOCRATIC PROTOCOL WITH CUSTOM OBJECTIVE</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
