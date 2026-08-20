import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { FrameworkStepper } from './components/FrameworkStepper';
import { MessageItem } from './components/MessageItem';
import { CodeEditor } from './components/CodeEditor';
import { ProblemModal } from './components/ProblemModal';
import { CheatSheetModal } from './components/CheatSheetModal';
import { CelebrationModal } from './components/CelebrationModal';
import { ChatMessage, Problem, MCQOption } from './types';
import { CURATED_PROBLEMS } from './data/problems';
import { parseMastermindResponse } from './utils/parser';
import { 
  Send, Lightbulb, Sparkles, AlertCircle, 
  HelpCircle, RefreshCw, Loader2, ArrowUpCircle, Zap 
} from 'lucide-react';

export default function App() {
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(CURATED_PROBLEMS[0]);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [userCode, setUserCode] = useState<string>(CURATED_PROBLEMS[0]?.starterCode?.python || '');
  const [isLoading, setIsLoading] = useState(false);

  // Modals
  const [isProblemModalOpen, setIsProblemModalOpen] = useState(false);
  const [isCheatSheetOpen, setIsCheatSheetOpen] = useState(false);
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Initial welcome greeting from The Socratic Mastermind
  useEffect(() => {
    if (messages.length === 0 && currentProblem) {
      initiateProblemSession(currentProblem);
    }
  }, []);

  const initiateProblemSession = async (problem: Problem) => {
    setCurrentProblem(problem);
    setCurrentStep(1);
    setUserCode(problem.starterCode?.python || '');

    const initialGreeting: ChatMessage = {
      id: 'welcome-msg',
      sender: 'mastermind',
      content: `Greetings! I am **The Socratic LeetCode Mastermind** 🧠✨. 

My solemn oath: **I will NEVER spoon-feed you direct code or give away solutions.** Instead, we conquer **${problem.title}** through the rigorous **8-Step Problem Solving Framework**.

Let us begin with **STEP 1: Understand & Constraints (The Interrogation)**!

Before writing a single line of code, answer me this:
1. What are the exact inputs, outputs, and constraints?
2. What happens with critical edge cases?

<!--MCQ:{"question":"For Two Sum, what is the most critical edge case to keep in mind regarding array elements and indices?","options":[{"key":"A","text":"Can we use the exact same element twice at the same index?"},{"key":"B","text":"Will the array ever have negative numbers or zeros?"},{"key":"C","text":"What if no solution exists in the array?"},{"key":"D","text":"Are the numbers guaranteed to be strictly sorted?"}],"correctKey":"A"}-->`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      step: 1
    };

    const parsed = parseMastermindResponse(initialGreeting.content);
    setMessages([{
      ...initialGreeting,
      content: parsed.cleanText,
      mcq: parsed.mcq,
      meme: parsed.meme,
      socraticNudge: parsed.socraticNudge
    }]);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || userInput;
    if (!query.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      step: currentStep
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setUserInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          currentStep,
          problem: currentProblem,
          userCode,
        })
      });

      const data = await response.json();
      const replyText = data.reply || "Let's reflect on that step. What does this imply about our state?";
      const parsed = parseMastermindResponse(replyText);

      if (parsed.detectedStep && parsed.detectedStep !== currentStep) {
        setCurrentStep(parsed.detectedStep);
        if (parsed.detectedStep === 8 && replyText.toLowerCase().includes('congratulations') || replyText.toLowerCase().includes('mastered') || replyText.toLowerCase().includes('final boss defeated')) {
          setIsCelebrationOpen(true);
        }
      }

      const tutorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'mastermind',
        content: parsed.cleanText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        step: parsed.detectedStep || currentStep,
        mcq: parsed.mcq,
        meme: parsed.meme,
        socraticNudge: parsed.socraticNudge,
        asciiDiagram: parsed.asciiDiagram
      };

      setMessages(prev => [...prev, tutorMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'system',
        content: 'Error communicating with the Socratic Mastermind. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger Meme Break & Socratic Nudge
  const handleRequestHint = async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const res = await fetch('/api/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: currentProblem,
          currentStep,
          userCode,
          specificStruggle: 'User explicitly requested the Meme/Hint Protocol!'
        })
      });

      const data = await res.json();
      const replyText = data.reply || "[Meme Break]\nDrake meme format: Brute force nested loops vs Hashing.\n[Socratic Nudge]\nLook at your time complexity constraints!";
      const parsed = parseMastermindResponse(replyText);

      const hintMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: 'mastermind',
        content: parsed.cleanText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        step: currentStep,
        isHint: true,
        meme: parsed.meme,
        socraticNudge: parsed.socraticNudge
      };

      setMessages(prev => [...prev, hintMessage]);
    } catch (e) {
      console.error('Hint error', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle direct click on MCQ option
  const handleSelectMCQOption = (option: MCQOption, question: string) => {
    const formattedResponse = `I select option ${option.key}: "${option.text}" for the question "${question}"`;
    handleSendMessage(formattedResponse);
  };

  // Handle Code Submission for Socratic Review
  const handleSubmitCodeForReview = (codeToReview: string) => {
    const prompt = `I have written my code solution for Step 7 (The Execution). Please review it ONLY for logic flaws and bugs without rewriting it for me:\n\n\`\`\`\n${codeToReview}\n\`\`\``;
    handleSendMessage(prompt);
  };

  const handleResetSession = () => {
    if (currentProblem) {
      setMessages([]);
      initiateProblemSession(currentProblem);
    }
  };

  const handleSelectNewProblem = (problem: Problem) => {
    setMessages([]);
    initiateProblemSession(problem);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      {/* Header */}
      <Header
        currentProblem={currentProblem}
        currentStep={currentStep}
        onOpenProblemModal={() => setIsProblemModalOpen(true)}
        onOpenCheatSheet={() => setIsCheatSheetOpen(true)}
        onRequestHint={handleRequestHint}
        onResetSession={handleResetSession}
        isLoading={isLoading}
      />

      {/* 8-Step Stepper Progress Bar */}
      <FrameworkStepper
        currentStep={currentStep}
        onSelectStep={(step) => {
          // Send step navigation query
          handleSendMessage(`Let's focus on Step ${step}. What do we need to establish?`);
        }}
      />

      {/* Split Workstation Layout */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-[#050505]">
        {/* Left Side: Socratic Dialogue Stream */}
        <div className="flex-1 flex flex-col h-full bg-[#050505] relative border-r border-[#222] min-w-0">
          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-[#181818]/60 p-2">
            {messages.map((msg) => (
              <MessageItem
                key={msg.id}
                message={msg}
                onSelectOption={handleSelectMCQOption}
                onRequestHint={handleRequestHint}
              />
            ))}

            {isLoading && (
              <div className="flex items-center gap-3 px-6 py-4 bg-[#0A0A0A] border border-[#222] rounded text-xs text-[#39FF14] font-mono m-4 shadow-lg animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin text-[#39FF14]" />
                <span className="tracking-wider uppercase">MASTERMIND_CORE: Calculating Socratic inquiry bounds...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Action Chips & Input Area */}
          <div className="bg-[#0A0A0A] border-t-2 border-[#39FF14] p-3 font-mono space-y-2">
            {/* Quick Action Chips */}
            <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1 text-xs">
              <button
                onClick={handleRequestHint}
                disabled={isLoading}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1 rounded bg-[#111] hover:bg-[#181818] text-[#39FF14] border border-[#39FF14]/50 text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 shadow-[0_0_8px_rgba(57,255,20,0.15)]"
              >
                <Zap className="w-3 h-3 text-[#39FF14] fill-current" />
                <span>MEME PROTOCOL</span>
              </button>

              <button
                onClick={() => handleSendMessage("I don't know where to start. Give me a cryptic Socratic clue.")}
                disabled={isLoading}
                className="shrink-0 flex items-center gap-1 px-3 py-1 rounded bg-[#080808] hover:bg-[#151515] border border-[#333] hover:border-[#666] text-[#888] hover:text-[#ddd] text-[11px] uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>[STUCK // DEEP_CLUE]</span>
              </button>

              <button
                onClick={() => handleSendMessage("Can we verify our Step 6 Time and Space complexity bounds against 10^5 constraints?")}
                disabled={isLoading}
                className="shrink-0 flex items-center gap-1 px-3 py-1 rounded bg-[#080808] hover:bg-[#151515] border border-[#333] hover:border-[#39FF14]/50 text-[#888] hover:text-[#39FF14] text-[11px] uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>06: CHECK COMPLEXITY</span>
              </button>

              <button
                onClick={() => handleSendMessage("Let's do Step 8: The Final Boss devious edge case dry-run!")}
                disabled={isLoading}
                className="shrink-0 flex items-center gap-1 px-3 py-1 rounded bg-[#0c1a0c] hover:bg-[#142914] border border-[#39FF14]/40 text-[#39FF14] text-[11px] uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>08: FINAL BOSS DRY-RUN</span>
              </button>
            </div>

            {/* Terminal Chat Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-3 bg-[#111] px-4 py-2.5 rounded border border-[#222] focus-within:border-[#39FF14] transition-all"
            >
              <span className="text-[#39FF14] font-black text-sm select-none">&gt;</span>

              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Enter your reasoning, hypothesis, or ask for a hint..."
                disabled={isLoading}
                className="flex-1 bg-transparent border-none outline-none text-white text-xs placeholder:text-[#555] font-mono"
              />

              <div className="hidden sm:block text-[10px] text-[#555] uppercase tracking-widest select-none">
                Enter to transmit
              </div>

              <button
                type="submit"
                disabled={isLoading || !userInput.trim()}
                className="px-3 py-1 rounded bg-[#39FF14] hover:bg-[#32e012] text-black font-black text-xs uppercase tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shrink-0 shadow-[0_0_10px_rgba(57,255,20,0.3)]"
                title="Transmit reasoning"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Code Editor & Scratchpad */}
        <div className="w-full md:w-[48%] lg:w-[45%] h-64 md:h-full shrink-0">
          <CodeEditor
            currentProblem={currentProblem}
            code={userCode}
            onChangeCode={setUserCode}
            onSubmitForReview={handleSubmitCodeForReview}
            onResetCode={() => {
              if (currentProblem) {
                setUserCode(currentProblem.starterCode?.python || '');
              }
            }}
            isLoading={isLoading}
            currentStep={currentStep}
          />
        </div>
      </div>

      {/* Problem Selection Modal */}
      <ProblemModal
        isOpen={isProblemModalOpen}
        onClose={() => setIsProblemModalOpen(false)}
        onSelectProblem={handleSelectNewProblem}
      />

      {/* Big-O Cheat Sheet Modal */}
      <CheatSheetModal
        isOpen={isCheatSheetOpen}
        onClose={() => setIsCheatSheetOpen(false)}
      />

      {/* Step 8 Celebration Modal */}
      <CelebrationModal
        isOpen={isCelebrationOpen}
        onClose={() => setIsCelebrationOpen(false)}
        problem={currentProblem}
        onNextProblem={() => {
          setIsProblemModalOpen(true);
        }}
      />
    </div>
  );
}
