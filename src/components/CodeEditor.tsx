import React, { useState } from 'react';
import { Problem } from '../types';
import { 
  Code2, Play, RefreshCw, Copy, Check, Terminal, 
  BookOpen, ShieldAlert, Zap 
} from 'lucide-react';

interface CodeEditorProps {
  currentProblem: Problem | null;
  code: string;
  onChangeCode: (code: string) => void;
  onSubmitForReview: (code: string) => void;
  onResetCode: () => void;
  isLoading: boolean;
  currentStep: number;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  currentProblem,
  code,
  onChangeCode,
  onSubmitForReview,
  onResetCode,
  isLoading,
  currentStep
}) => {
  const [language, setLanguage] = useState<'python' | 'javascript' | 'typescript' | 'java' | 'cpp'>('python');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'code' | 'problem' | 'dryrun'>('code');
  const [dryRunInput, setDryRunInput] = useState('');
  const [dryRunOutput, setDryRunOutput] = useState('');

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLanguageChange = (newLang: 'python' | 'javascript' | 'typescript' | 'java' | 'cpp') => {
    setLanguage(newLang);
    if (currentProblem && currentProblem.starterCode[newLang]) {
      onChangeCode(currentProblem.starterCode[newLang]);
    }
  };

  const lines = code.split('\n');

  return (
    <div className="flex flex-col h-full bg-[#050505] border-l border-[#222] overflow-hidden font-mono">
      {/* Top Bar with Language selector & Tabs */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#0A0A0A] border-b border-[#222] text-xs gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('code')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'code'
                ? 'bg-[#0c1a0c] text-[#39FF14] border border-[#39FF14]/60'
                : 'text-[#666] hover:text-[#bbb]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>07: EDITOR</span>
          </button>

          <button
            onClick={() => setActiveTab('problem')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'problem'
                ? 'bg-[#0c1a0c] text-[#39FF14] border border-[#39FF14]/60'
                : 'text-[#666] hover:text-[#bbb]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>OBJECTIVE</span>
          </button>

          <button
            onClick={() => setActiveTab('dryrun')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'dryrun'
                ? 'bg-[#0c1a0c] text-[#39FF14] border border-[#39FF14]/60'
                : 'text-[#666] hover:text-[#bbb]'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>08: DRY-RUN</span>
          </button>
        </div>

        {activeTab === 'code' && (
          <div className="flex items-center gap-2">
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as any)}
              className="bg-[#111] text-[#39FF14] border border-[#333] focus:border-[#39FF14] rounded px-2 py-1 text-[11px] focus:outline-none cursor-pointer font-bold uppercase"
            >
              <option value="python">Python 3</option>
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>

            <button
              onClick={handleCopy}
              className="p-1 rounded text-[#888] hover:text-[#39FF14] hover:bg-[#111] transition-colors cursor-pointer"
              title="Copy Code"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#39FF14]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={onResetCode}
              className="p-1 rounded text-[#888] hover:text-[#39FF14] hover:bg-[#111] transition-colors cursor-pointer"
              title="Reset Boilerplate"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative bg-[#050505]">
        {activeTab === 'code' && (
          <div className="flex min-h-full font-mono text-xs bg-[#050505]">
            {/* Line numbers */}
            <div className="py-3 px-2 bg-[#080808] select-none text-right text-[#444] border-r border-[#222] w-10 shrink-0 font-mono text-[11px]">
              {lines.map((_, index) => (
                <div key={index} className="leading-5">
                  {index + 1}
                </div>
              ))}
            </div>

            {/* Code Textarea */}
            <textarea
              value={code}
              onChange={(e) => onChangeCode(e.target.value)}
              placeholder="// Execute Step 7 code here. Maintain clean variable names and guards..."
              spellCheck={false}
              className="flex-1 p-3 bg-transparent text-[#39FF14] resize-none focus:outline-none font-mono text-xs leading-5 border-0 focus:ring-0 selection:bg-[#39FF14]/20"
              style={{ tabSize: 4 }}
            />
          </div>
        )}

        {activeTab === 'problem' && currentProblem && (
          <div className="p-4 space-y-4 text-xs text-slate-300">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {currentProblem.number ? `#${currentProblem.number} ` : ''}{currentProblem.title}
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#0c1a0c] text-[#39FF14] border border-[#39FF14]/50">
                  {currentProblem.difficulty}
                </span>
                <span className="text-[#444]">•</span>
                <span className="text-[#888] font-bold uppercase">{currentProblem.category}</span>
              </div>
              <p className="whitespace-pre-wrap leading-relaxed text-slate-300">
                {currentProblem.description}
              </p>
            </div>

            {/* Examples */}
            {currentProblem.examples && currentProblem.examples.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="font-bold text-white font-mono uppercase tracking-widest text-[11px]">
                  // EXAMPLES
                </h4>
                {currentProblem.examples.map((ex, idx) => (
                  <div key={idx} className="p-3 rounded bg-[#0A0A0A] border border-[#222] font-mono text-[11px] space-y-1">
                    <p className="text-slate-400"><strong className="text-white">Input:</strong> {ex.input}</p>
                    <p className="text-slate-400"><strong className="text-[#39FF14]">Output:</strong> {ex.output}</p>
                    {ex.explanation && (
                      <p className="text-[#777] text-[10px]"><strong className="text-[#999]">Explanation:</strong> {ex.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Constraints */}
            {currentProblem.constraints && currentProblem.constraints.length > 0 && (
              <div>
                <h4 className="font-bold text-white font-mono uppercase tracking-widest text-[11px] mb-1.5 flex items-center gap-1.5 text-[#39FF14]">
                  <ShieldAlert className="w-3.5 h-3.5" /> // STEP 01 CONSTRAINTS
                </h4>
                <ul className="list-disc list-inside space-y-1 text-slate-400 font-mono text-[11px]">
                  {currentProblem.constraints.map((c, i) => (
                    <li key={i} className="text-[#99ff99]/90">{c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'dryrun' && (
          <div className="p-4 space-y-3 text-xs">
            <div className="p-3 rounded bg-[#0A0A0A] border border-[#222] space-y-1.5">
              <h4 className="font-bold text-[#39FF14] flex items-center gap-1.5 uppercase tracking-wider">
                <Terminal className="w-4 h-4" /> Step 8: The Final Boss Dry-Run
              </h4>
              <p className="text-slate-400 text-[11px]">
                Trace through edge cases (e.g. empty inputs, duplicate elements, negative numbers) before transmitting code to the Mastermind.
              </p>
            </div>

            <div>
              <label className="block text-[#888] font-mono mb-1 text-[11px] uppercase tracking-wider">
                Custom Testcase Input:
              </label>
              <textarea
                value={dryRunInput}
                onChange={(e) => setDryRunInput(e.target.value)}
                placeholder='e.g. nums = [-10, -5, 0, 0, 5, 10], target = 0'
                className="w-full h-20 p-2.5 bg-[#0A0A0A] border border-[#333] focus:border-[#39FF14] rounded text-[#39FF14] font-mono text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#888] font-mono mb-1 text-[11px] uppercase tracking-wider">
                Expected Output / State Trace:
              </label>
              <textarea
                value={dryRunOutput}
                onChange={(e) => setDryRunOutput(e.target.value)}
                placeholder='e.g. [[-10, 0, 10], [-5, 0, 5], [0, 0, 0]]'
                className="w-full h-20 p-2.5 bg-[#0A0A0A] border border-[#333] focus:border-[#39FF14] rounded text-[#39FF14] font-mono text-xs focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Footer */}
      <div className="p-3 bg-[#0A0A0A] border-t border-[#222] flex items-center justify-between gap-3">
        <div className="text-[10px] text-[#666] flex items-center gap-1.5 uppercase tracking-wider">
          <Zap className="w-3.5 h-3.5 text-[#39FF14]" />
          <span>PHASE 0{currentStep}: {currentStep === 7 ? 'EXECUTION' : currentStep === 8 ? 'FINAL BOSS' : 'SOCRATIC INQUIRY'}</span>
        </div>

        <button
          onClick={() => onSubmitForReview(code)}
          disabled={isLoading || !code.trim()}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-[#39FF14] hover:bg-[#32e012] text-black font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-40 shadow-[0_0_12px_rgba(57,255,20,0.3)]"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>TRANSMIT CODE (STEP 07)</span>
        </button>
      </div>
    </div>
  );
};
