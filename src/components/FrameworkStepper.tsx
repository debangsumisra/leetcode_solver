import React from 'react';
import { FRAMEWORK_STEPS } from '../types';
import { ChevronRight } from 'lucide-react';

interface StepperProps {
  currentStep: number;
  onSelectStep?: (step: number) => void;
}

export const FrameworkStepper: React.FC<StepperProps> = ({ currentStep, onSelectStep }) => {
  return (
    <div className="bg-[#050505] border-b border-[#222] px-4 py-2.5 overflow-x-auto custom-scrollbar font-mono">
      <div className="flex items-center min-w-max gap-2">
        {FRAMEWORK_STEPS.map((stepInfo, idx) => {
          const isCurrent = stepInfo.step === currentStep;
          const isCompleted = stepInfo.step < currentStep;

          return (
            <React.Fragment key={stepInfo.step}>
              <button
                onClick={() => onSelectStep && onSelectStep(stepInfo.step)}
                className={`group flex items-center gap-2.5 px-3 py-1.5 rounded border text-left transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[#0c1a0c] border-[#39FF14] text-[#39FF14] shadow-[0_0_12px_rgba(57,255,20,0.2)] font-bold'
                    : isCompleted
                    ? 'bg-[#0A0A0A] border-[#333] text-[#39FF14]/70 hover:border-[#39FF14]/50'
                    : 'bg-[#080808] border-[#222] text-[#666] hover:text-[#aaa] hover:border-[#444]'
                }`}
              >
                {/* Dot status */}
                <div
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isCurrent
                      ? 'bg-[#39FF14] animate-pulse shadow-[0_0_8px_#39FF14]'
                      : isCompleted
                      ? 'bg-[#39FF14]'
                      : 'bg-white/20'
                  }`}
                />

                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                    <span className="font-bold">
                      0{stepInfo.step}: {stepInfo.codename.toUpperCase().replace('THE ', '')}
                    </span>
                  </div>
                  <span className={`text-[9px] uppercase tracking-tight ${
                    isCurrent ? 'text-[#39FF14]/80' : 'text-[#555]'
                  }`}>
                    {stepInfo.title}
                  </span>
                </div>
              </button>

              {idx < FRAMEWORK_STEPS.length - 1 && (
                <ChevronRight className={`w-3 h-3 shrink-0 ${
                  isCompleted ? 'text-[#39FF14]/50' : 'text-[#333]'
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
