export interface StepInfo {
  step: number;
  title: string;
  codename: string;
  description: string;
  iconName: string;
  focus: string;
}

export const FRAMEWORK_STEPS: StepInfo[] = [
  {
    step: 1,
    title: "Understand & Constraints",
    codename: "The Interrogation",
    description: "Identify inputs, outputs, data types, limits, and critical edge cases via MCQ.",
    iconName: "Search",
    focus: "Constraints & Edge Cases"
  },
  {
    step: 2,
    title: "Trace by Hand",
    codename: "The Visualization",
    description: "Trace a small custom ASCII example to understand the state mutations step-by-step.",
    iconName: "Eye",
    focus: "ASCII Visual Walkthrough"
  },
  {
    step: 3,
    title: "Identify Pattern",
    codename: "The MCQ",
    description: "Choose the overarching algorithmic technique from a 4-option battle plan.",
    iconName: "Sparkles",
    focus: "Algorithm Pattern"
  },
  {
    step: 4,
    title: "Brute Force",
    codename: "The Caveman Approach",
    description: "Formulate the straightforward, naive solution and its baseline complexity in plain English.",
    iconName: "ShieldAlert",
    focus: "Naive Baseline"
  },
  {
    step: 5,
    title: "Optimize",
    codename: "The Detective Work",
    description: "Identify repeated computation, trade space for time, or sort/precompute.",
    iconName: "Cpu",
    focus: "Bottleneck Elimination"
  },
  {
    step: 6,
    title: "Verify Complexity",
    codename: "The Math",
    description: "Calculate Big-O Time & Space complexities to confirm it avoids Time Limit Exceeded (TLE).",
    iconName: "Calculator",
    focus: "Big-O vs 10^5 Bounds"
  },
  {
    step: 7,
    title: "Code",
    codename: "The Execution",
    description: "Write code handling edge cases first. Get Socratic guidance on bugs without spoilers.",
    iconName: "Code2",
    focus: "Clean Implementation"
  },
  {
    step: 8,
    title: "Test",
    codename: "The Final Boss",
    description: "Mental dry-run against devious, nasty edge cases before final victory!",
    iconName: "Trophy",
    focus: "Devious Test Cases"
  }
];

export interface MCQOption {
  key: string; // 'A' | 'B' | 'C' | 'D'
  text: string;
  explanation?: string;
}

export interface MCQData {
  question: string;
  options: MCQOption[];
  correctKey?: string;
  selectedKey?: string;
  isAnswered?: boolean;
}

export interface MemeData {
  template: string;
  topText: string;
  bottomText: string;
  description?: string;
  nudge?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'mastermind' | 'system';
  content: string;
  timestamp: string;
  step?: number;
  mcq?: MCQData;
  meme?: MemeData;
  asciiDiagram?: string;
  socraticNudge?: string;
  isHint?: boolean;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface Problem {
  id: string;
  number?: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  description: string;
  constraints: string[];
  examples: ProblemExample[];
  starterCode: {
    python: string;
    javascript: string;
    typescript: string;
    java: string;
    cpp: string;
  };
}
